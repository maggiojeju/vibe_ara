// 학생 화면 오른쪽 활동 패널. 슬라이드의 act.type 에 따라 다른 활동을 그립니다.
import { el, $, toast, copyText, errMsg, codeFrame, prepCode, cleanCode, debounce, confetti, isReact } from "./ui.js";
import { CLICKER, RUNNER } from "./labs.js";
import { classInfo } from "./config.js";
import { db, auth, getDoc, setDoc, onSnapshot, serverTimestamp, quizRef, subRef, subCol } from "./fb.js";

const LABS = {
  clicker: { code: CLICKER, missions: ["① 제목·버튼 글자를 바꿨다", "② 배경·제목·버튼 색을 바꿨다", "③ 그림(gift)을 다른 그림으로 바꿨다", "④ PLUS를 바꿔 한 번에 여러 개씩 오르게 했다", "⑤ 보너스: GOAL과 축하 메시지를 바꿨다"] },
  runner: { code: RUNNER, missions: ["① 배경색·게임판 테두리 색을 바꿨다", "② 안내 글자와 게임 오버 메시지를 바꿨다", "③ 주인공·장애물 이모지를 바꿨다", "④ POINT를 바꿔 점프 1번에 100점!", "⑤ SPEED를 바꿔 난이도 조절"] },
};

export const ICONS = ["🎄", "⛄", "🎁", "🦌", "🎅", "🍪", "🔔", "⭐", "🧦", "🛷", "🎮", "🐧"];

// ctx: { cls, no, draft, sess(), slide, teacher }
export function renderPanel(box, slide, ctx) {
  box.innerHTML = "";
  const t = slide.act?.type;
  const fn = { quiz, lab, plan, prompt: plan, build, village, demo, review }[t];
  if (!fn) return () => {};
  return fn(box, slide, ctx) || (() => {});
}

// ---------- 퀴즈 ----------
function quiz(box, slide, ctx) {
  const qs = slide.act.qs;
  const revealed = !!(ctx.sess().reveal || {})[slide.id];
  let answers = {};
  const list = el("div", { class: "space-y-3" });
  box.append(el("h3", { class: "ph" }, revealed ? "✅ 정답 공개!" : "🧠 답을 골라요"), el("p", { class: "muted" }, revealed ? "틀린 문제는 해설을 읽어 봐요." : "선생님이 정답을 공개하기 전까지 답을 바꿀 수 있어요."), list);
  const draw = () => {
    list.innerHTML = "";
    let right = 0;
    qs.forEach((q, i) => {
      const mine = answers[q.id];
      if (revealed && mine === q.a) right++;
      const card = el("div", { class: "qcard" }, el("div", { class: "qq" }, `Q${i + 1}. ${q.q}`));
      const opts = el("div", { class: "qopts" });
      q.c.forEach((c, j) => {
        let cls = `qbtn k${j}`;
        if (mine === j) cls += " picked";
        if (revealed) cls += j === q.a ? " right" : mine === j ? " wrong" : " dim";
        opts.append(el("button", { class: cls, disabled: revealed, onclick: () => pick(q.id, j) }, ["▲", "◆", "●", "■"][j] + " " + c));
      });
      card.append(opts);
      if (revealed) card.append(el("div", { class: mine === q.a ? "why ok" : "why" }, (mine === q.a ? "⭕ 정답! " : mine == null ? "❔ 안 풀었어요. " : "❌ 아쉬워요. ") + q.why));
      list.append(card);
    });
    if (revealed) { list.prepend(el("div", { class: "score-pill" }, `${qs.length}문제 중 ${right}개 정답 🎉`)); if (right === qs.length && !ctx.teacher) confetti(); }
  };
  async function pick(id, j) {
    if (revealed) return;
    answers[id] = j; draw();
    if (ctx.teacher) return;
    try { await setDoc(quizRef(ctx.cls, ctx.no), { no: String(ctx.no), at: serverTimestamp(), a: { [id]: j } }, { merge: true }); }
    catch (e) { toast(errMsg(e)); }
  }
  draw();
  if (!ctx.teacher) getDoc(quizRef(ctx.cls, ctx.no)).then((s) => { if (s.exists()) { answers = { ...(s.data().a || {}), ...answers }; draw(); } }).catch(() => {});
}

// ---------- 코드 실습 ----------
function lab(box, slide, ctx) {
  const L = LABS[slide.act.lab], key = "lab_" + slide.act.lab;
  const ta = el("textarea", { class: "code", spellcheck: false, wrap: "off" });
  ta.value = ctx.draft.get(key, L.code);
  const prev = el("div", { class: "lab-prev" });
  const run = () => { prev.innerHTML = ""; prev.append(codeFrame(ta.value, "run-frame"), fsButton(prev, () => ta.value)); };
  const autorun = debounce(run, 600);
  ta.addEventListener("input", () => { ctx.draft.set(key, ta.value); autorun(); });
  ta.addEventListener("keydown", (e) => { if (e.key === "Tab") { e.preventDefault(); document.execCommand("insertText", false, "  "); } });
  const done = ctx.draft.get(key + "_done", {});
  const checks = el("div", { class: "missions" }, L.missions.map((m, i) => el("label", {}, el("input", { type: "checkbox", checked: !!done[i], onchange: (e) => { done[i] = e.target.checked; ctx.draft.set(key + "_done", { ...done }); if (Object.values(done).filter(Boolean).length === L.missions.length) confetti(); } }), " " + m)));
  box.append(
    el("div", { class: "row" }, el("h3", { class: "ph" }, slide.act.lab === "clicker" ? "🎁 선물 공장 코드" : "🦌 루돌프 점프 코드"),
      el("button", { class: "btn ghost sm", onclick: () => { if (confirm("처음 코드로 되돌릴까요? 고친 내용은 사라져요.")) { ta.value = L.code; ctx.draft.set(key, L.code); run(); } } }, "↺ 처음 코드로"),
      el("a", { class: "btn ghost sm", href: "https://wepplication.github.io/tools/colorPicker/", target: "_blank", rel: "noopener" }, "🎨 색상표"),
      el("button", { class: "btn ghost sm", onclick: () => openBig(ta.value) }, "⤢ 크게")),
    checks,
    el("div", { class: "lab-grid" }, ta, prev),
    el("p", { class: "muted tip" }, "🎮 게임을 하려면 오른쪽 화면을 한 번 클릭해요. 코드를 고치려면 다시 왼쪽 코드를 클릭!"),
  );
  run();
}

// 미리보기 상자 오른쪽 위에 항상 보이는 '전체 화면' 버튼
function fsButton(box, getCode) {
  box.classList.add("has-fs");
  return el("button", { class: "fs-btn", title: "전체 화면으로 보기 (Esc로 나가기)", onclick: async (e) => {
    e.stopPropagation();
    if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); return; }
    try { await box.requestFullscreen(); box.querySelector("iframe")?.focus(); } catch { openBig(getCode()); }
  } }, "⛶ 전체 화면");
}

export function openBig(code, title = "미리보기") {
  // 바깥 껍데기는 스크립트 없는 페이지, 코드는 그 안의 sandbox iframe에서만 실행됩니다.
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  const html = `<!doctype html><meta charset="utf-8"><title>${title}</title><base href="${location.href}"><style>html,body{margin:0;height:100%}iframe{border:0;width:100%;height:100%}</style><iframe sandbox="allow-scripts allow-forms allow-modals allow-pointer-lock allow-downloads" srcdoc="${esc(prepCode(code))}"></iframe>`;
  const w = open("", "_blank");
  if (!w) { toast("팝업이 막혔어요. 주소창 오른쪽에서 팝업을 허용해 주세요"); return; }
  w.document.open(); w.document.write(html); w.document.close();
}

// ---------- 기획 / 내 프롬프트 ----------
const PLAN = [
  ["plan_name", "1. 웹앱 이름", "루돌프 굴뚝 점프", "마니또 선물 추천기"],
  ["plan_hero", "2. 주인공·플레이어", "빨간 코 루돌프", "선물이 고민인 중학생", "2. 누가 쓰나요 (사용자)"],
  ["plan_ctrl", "3. 조작 → 결과", "스페이스바로 점프해서 굴뚝을 피하기", "예산과 취향을 고르면 선물 3개를 추천", "3. 입력·선택 → 결과"],
  ["plan_score", "4. 점수·끝나는 조건", "피할 때마다 10점, 부딪히면 게임 끝", "추천마다 이유 한 줄, [다른 추천] 버튼", "4. 결과 화면·추가 기능"],
  ["plan_look", "5. 분위기·색", "밤하늘, 내리는 눈, 반짝이는 조명", "빨강·초록, 리본과 반짝이"],
];
const EXAMPLES = [
  ["game", "썰매 선물 받기", "산타 썰매", "방향키로 썰매를 좌우로 움직여 떨어지는 선물 받기", "선물 +10점, 폭탄에 닿으면 하트 -1, 하트 3개 다 잃으면 끝", "밤하늘, 눈, 빨강·초록"],
  ["game", "눈싸움 대작전", "눈덩이를 던지는 나", "창문에서 튀어나오는 엘프를 클릭해서 맞히기", "맞히면 +5점, 30초가 지나면 끝", "눈 덮인 마을, 하늘색·흰색"],
  ["game", "캐롤 리듬 게임", "엘프 밴드", "위에서 떨어지는 노트가 선에 닿을 때 D F J K 키 누르기", "정확하면 +100점, 5번 놓치면 끝", "반짝이는 무대 조명, 금색"],
  ["game", "산타 퀴즈 배틀", "두 명의 플레이어", "크리스마스 퀴즈가 나오면 Q키와 P키로 먼저 누른 사람이 답하기", "맞히면 +1점, 먼저 5점 얻으면 승리", "트리 장식, 빨강·금색"],
  ["app", "마니또 선물 추천기", "선물이 고민인 중학생", "예산(5천원·1만원·2만원)과 친구 취향(귀여움·실용·간식·웃김)을 고르면 선물 3개를 이모지 카드로 추천해줘", "카드마다 추천 이유 한 줄과 [다른 추천] 버튼을 넣어줘", "빨강·초록, 리본과 반짝이"],
  ["app", "연말 버킷리스트", "방학을 앞둔 나", "하고 싶은 일을 적어 [추가]하고, 다 한 일은 눌러서 체크하게 해줘", "체크한 만큼 진행률 막대가 차오르고 100%가 되면 축하 폭죽이 터지게 해줘", "눈 내리는 밤, 금색 별"],
  ["app", "올해 감사 상자", "1년을 돌아보는 우리 반 친구들", "감사한 일과 사람을 적고 [넣기]를 누르면 선물 상자에 카드가 쌓이게 해줘", "[열어 보기]를 누르면 카드가 하나씩 뒤집히며 나오고, 모은 개수도 보여줘", "따뜻한 벽난로, 주황·크림색"],
  ["app", "크리스마스 폴라로이드", "사진을 꾸미고 싶은 친구", "사진 파일을 고르면 폴라로이드 틀 안에 보여 주고, 산타 모자·눈·트리 스티커를 눌러 붙일 수 있게 해줘", "사진 아래에 문구를 적고 [이미지로 저장] 버튼으로 내려받을 수 있게 해줘", "하얀 눈, 빨간 리본"],
];
const isApp = (get) => get("plan_kind", "game") === "app";
export function buildPrompt(get) {
  const v = (k, d) => (get(k, "").trim() || d);
  if (isApp(get)) return `크리스마스 웹앱을 HTML 파일 하나로 만들어줘. 웹앱 이름은 '${v("plan_name", "[이름]")}', 사용자는 ${v("plan_hero", "[사용자]")}. ${v("plan_ctrl", "[입력·선택 → 결과]")}. ${v("plan_score", "[결과 화면·추가 기능]")}. 버튼은 크고 누르기 쉽게, 그림 파일 없이 이모지와 도형으로 꾸미고, 디자인은 ${v("plan_look", "[분위기·색]")} 느낌으로 해줘.`;
  return `크리스마스 게임을 HTML 파일 하나로 만들어줘. 게임 이름은 '${v("plan_name", "[이름]")}', 주인공은 ${v("plan_hero", "[주인공]")}. ${v("plan_ctrl", "[조작 → 결과]")}. ${v("plan_score", "[점수·끝나는 조건]")}. 끝나면 점수와 [다시하기] 버튼을 보여줘. 그림 파일 없이 이모지와 도형으로 그리고, 디자인은 ${v("plan_look", "[분위기·색]")} 느낌으로 꾸며줘.`;
}
function plan(box, slide, ctx) {
  const out = el("div", { class: "prompt-out" });
  const upd = () => { out.textContent = buildPrompt(ctx.draft.get); };
  const fields = PLAN.map(([k, label, exG, exA, labelA]) => {
    const i = el("input", { class: "inp", value: ctx.draft.get(k), maxlength: 160, oninput: (e) => { ctx.draft.set(k, e.target.value); upd(); } });
    const span = el("span", {});
    return { k, i, set: (app) => { span.textContent = app && labelA ? labelA : label; i.placeholder = "예: " + (app ? exA : exG); }, node: el("label", { class: "fld" }, span, i) };
  });
  const kinds = el("div", { class: "kinds" });
  const setKind = (kind, save = true) => {
    if (save) ctx.draft.set("plan_kind", kind);
    [...kinds.children].forEach((b) => b.classList.toggle("on", b.dataset.k === kind));
    fields.forEach((f) => f.set(kind === "app"));
    upd();
  };
  kinds.append(
    el("button", { class: "kind", "data-k": "game", onclick: () => setKind("game") }, "🎮 게임"),
    el("button", { class: "kind", "data-k": "app", onclick: () => setKind("app") }, "🎁 생활·기록 웹앱"));
  const fill = () => {
    const kind = ctx.draft.get("plan_kind", "game");
    const pool = EXAMPLES.filter((e) => e[0] === kind);
    const ex = pool[Math.floor(Math.random() * pool.length)];
    fields.forEach((f, i) => { ctx.draft.set(f.k, ex[i + 1]); f.i.value = ex[i + 1]; });
    upd();
  };
  box.append(
    el("h3", { class: "ph" }, slide.act.type === "prompt" ? "✨ 내 프롬프트" : "📝 3분 기획서"),
    el("p", { class: "muted" }, slide.act.type === "prompt" ? "기획서를 고치면 프롬프트도 바뀌어요. 복사해서 제미나이에 붙여 넣어요." : "종류를 고르고 칸을 채우면 아래 프롬프트가 자동으로 완성돼요. 생각이 안 나면 [예시로 채우기]!"),
    kinds,
    ...fields.map((f) => f.node),
    el("div", { class: "row" }, el("b", {}, "🪄 완성된 프롬프트"), el("button", { class: "btn ghost sm", onclick: fill }, "🎲 예시로 채우기")),
    out,
    el("button", { class: "btn primary big w100", onclick: () => copyText(out.textContent) }, "📋 프롬프트 복사하기"),
  );
  setKind(ctx.draft.get("plan_kind", "game"), false);
}

// ---------- 제출 ----------
function build(box, slide, ctx) {
  const closed = () => !!ctx.sess().closed;
  const ta = el("textarea", { class: "code tall", spellcheck: false, wrap: "off", placeholder: "제미나이 Canvas의 [코드]를 전부 복사해서 여기에 붙여 넣어요 (Ctrl+V)" });
  ta.value = ctx.draft.get("code");
  const prev = el("div", { class: "build-prev" }, el("div", { class: "empty" }, "코드를 붙이면 여기에 웹앱이 나와요"));
  const run = () => {
    const code = cleanCode(ta.value);
    if (code !== ta.value) { ta.value = code; ctx.draft.set("code", code); }
    prev.innerHTML = "";
    prev.append(code ? codeFrame(code, "run-frame", true) : el("div", { class: "empty" }, "코드를 붙이면 여기에 웹앱이 나와요"));
    if (code) prev.append(fsButton(prev, () => cleanCode(ta.value)));
    hint.innerHTML = "";
    const FIX = "React 말고, CSS와 JavaScript를 모두 넣은 HTML 파일 하나의 전체 코드로 다시 만들어줘.";
    if (code && isReact(code)) hint.append(el("div", { class: "hint" }, "⚠️ 이 코드는 HTML이 아니라 React 코드예요. 오른쪽에 화면이 안 나오면 제미나이에 이렇게 보내고 새 코드를 붙여요: ", el("b", {}, FIX), " ", el("button", { class: "btn xs", onclick: () => copyText(FIX) }, "📋 복사")));
    else if (code && !/<\/html>|<\/body>|<\/script>/i.test(code) && code.length > 200) hint.append(el("div", { class: "hint" }, "⚠️ 코드 끝부분이 잘린 것 같아요. 제미나이 코드 창에서 Ctrl+A → Ctrl+C로 전체를 다시 복사해 붙여 보세요."));
  };
  const hint = el("div", {});
  ta.addEventListener("input", () => ctx.draft.set("code", ta.value));
  ta.addEventListener("paste", () => setTimeout(() => { ctx.draft.set("code", ta.value); run(); }, 50));
  const title = el("input", { class: "inp", maxlength: 30, placeholder: "웹앱 이름", value: ctx.draft.get("sub_title") || ctx.draft.get("plan_name"), oninput: (e) => ctx.draft.set("sub_title", e.target.value) });
  const desc = el("input", { class: "inp", maxlength: 60, placeholder: "한 줄 소개 (예: 스페이스바로 점프! 굴뚝을 피해요)", value: ctx.draft.get("sub_desc"), oninput: (e) => ctx.draft.set("sub_desc", e.target.value) });
  let icon = ctx.draft.get("sub_icon", ICONS[0]);
  const icons = el("div", { class: "icons" }, ICONS.map((i) => el("button", { class: "ico" + (i === icon ? " on" : ""), onclick: (e) => { icon = i; ctx.draft.set("sub_icon", i); [...icons.children].forEach((b) => b.classList.toggle("on", b === e.currentTarget)); } }, i)));
  const status = el("div", { class: "sub-status" });
  const btn = el("button", { class: "btn primary big w100", onclick: submit }, "🏠 마을에 집 짓기 (제출)");
  const myLink = `app.html?c=${encodeURIComponent(ctx.cls)}&n=${ctx.no}`;
  async function submit() {
    if (ctx.teacher) { toast("시연 화면에서는 제출되지 않아요"); return; }
    if (closed()) { toast("제출이 마감됐어요"); return; }
    const code = cleanCode(ta.value);
    if (!/<\w/.test(code)) { toast("코드를 먼저 붙여 넣어 주세요"); return; }
    if (code.length > 600000) { toast("코드가 너무 길어요. 제미나이에게 더 짧게 만들어 달라고 해 보세요"); return; }
    if (!title.value.trim()) { title.focus(); toast("웹앱 이름을 적어 주세요"); return; }
    btn.disabled = true; btn.textContent = "집 짓는 중…";
    try {
      await setDoc(subRef(ctx.cls, ctx.no), { no: String(ctx.no), title: title.value.trim().slice(0, 30), desc: desc.value.trim().slice(0, 60), icon, code, at: serverTimestamp() });
      confetti(); toast("🏠 마을에 내 집이 생겼어요!");
    } catch (e) { toast(errMsg(e)); }
    btn.disabled = false; btn.textContent = "🏠 다시 제출하기 (덮어쓰기)";
  }
  box.append(
    el("div", { class: "row" }, el("h3", { class: "ph" }, "🏗️ 내 웹앱 제출"), el("button", { class: "btn ghost sm", onclick: run }, "▶ 미리보기"), el("button", { class: "btn ghost sm", onclick: () => openBig(cleanCode(ta.value)) }, "⤢ 크게")),
    el("div", { class: "build-grid" }, ta, prev),
    el("p", { class: "muted tip" }, "🎮 키보드로 하는 게임은 오른쪽 화면을 한 번 클릭한 뒤 조작해요. 작게 보이면 [⤢ 크게]!"),
    hint,
    el("label", { class: "fld" }, el("span", {}, "웹앱 이름"), title),
    el("label", { class: "fld" }, el("span", {}, "한 줄 소개"), desc),
    el("div", { class: "fld" }, el("span", {}, "우리 집 간판"), icons),
    btn, status,
  );
  if (ta.value) run();
  if (ctx.teacher) return;
  const off = onSnapshot(subRef(ctx.cls, ctx.no), (s) => {
    status.innerHTML = "";
    if (s.exists()) {
      btn.textContent = "🏠 다시 제출하기 (덮어쓰기)";
      const d = s.data(), at = d.at?.toDate?.();
      status.append(el("span", {}, `✅ 제출 완료${at ? " · " + at.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }) : ""} `), el("a", { href: myLink, target: "_blank" }, "내 집 보러 가기 ↗"));
    }
    if (closed()) { btn.disabled = true; status.append(el("div", { class: "warn" }, "⛔ 선생님이 제출을 마감했어요")); }
  }, () => {});
  return off;
}

// ---------- 마을 ----------
function village(box, slide, ctx) {
  const url = `village.html?c=${encodeURIComponent(ctx.cls)}`;
  const list = el("div", { class: "vlist" });
  box.append(
    el("h3", { class: "ph" }, `🏘️ ${classInfo(ctx.cls).name} 산타 마을`),
    el("a", { class: "btn primary big w100", href: url, target: "_blank" }, "🗺️ 마을 지도 크게 열기 ↗"),
    el("p", { class: "muted" }, "집을 누르면 친구의 웹페이지가 새 탭에서 열려요. 3곳 이상 방문하고 ❤️를 눌러 주세요!"),
    list,
  );
  return onSnapshot(subCol(ctx.cls), (qs) => {
    const items = qs.docs.map((d) => d.data()).sort((a, b) => +a.no - +b.no);
    list.innerHTML = "";
    if (!items.length) list.append(el("div", { class: "empty" }, "아직 지어진 집이 없어요 🚧"));
    for (const it of items) list.append(el("a", { class: "vitem" + (String(it.no) === String(ctx.no) ? " mine" : ""), href: `app.html?c=${encodeURIComponent(ctx.cls)}&n=${it.no}`, target: "_blank" }, el("span", { class: "vi" }, it.icon || "🏠"), el("span", {}, el("b", {}, it.title || "제목 없음"), el("small", {}, `${it.no}번 · ${it.desc || ""}`))));
  }, () => {});
}

// ---------- 예시 게임 ----------
function demo(box) {
  box.append(
    el("h3", { class: "ph" }, "🎅 예시 게임 해 보기"),
    el("p", { class: "muted" }, "← → 키나 마우스로 썰매를 움직여요. 몇 점까지 갈 수 있나요?"),
    el("div", { class: "demo-frame" }, el("iframe", { src: "examples/gift-catch.html?v=4", allow: "autoplay", title: "예시 게임" })),
    el("a", { class: "btn ghost w100", href: "examples/gift-catch.html?v=4", target: "_blank" }, "새 탭에서 크게 열기 ↗"),
  );
}

// ---------- 수업 리뷰 (퀴즈 답 문서의 a.rv_* 칸에 함께 저장) ----------
function review(box, slide, ctx) {
  let star = 0;
  const stars = el("div", { class: "stars" });
  const drawStars = () => { stars.innerHTML = ""; for (let i = 1; i <= 5; i++) stars.append(el("button", { class: "star" + (i <= star ? " on" : ""), onclick: () => { star = i; drawStars(); } }, "★")); };
  const good = el("textarea", { class: "inp rv", maxlength: 300, placeholder: "예: 내가 말한 대로 게임이 만들어져서 신기했어요" });
  const bad = el("textarea", { class: "inp rv", maxlength: 300, placeholder: "예: 시간이 부족해서 더 고치지 못했어요" });
  const msg = el("div", { class: "sub-status" });
  const btn = el("button", { class: "btn primary big w100", onclick: async () => {
    if (ctx.teacher) { toast("시연 화면에서는 저장되지 않아요"); return; }
    if (!star && !good.value.trim() && !bad.value.trim()) { toast("별점이나 한 줄이라도 적어 주세요"); return; }
    btn.disabled = true;
    try {
      await setDoc(quizRef(ctx.cls, ctx.no), { no: String(ctx.no), at: serverTimestamp(), a: { rv_star: star, rv_good: good.value.trim().slice(0, 300), rv_bad: bad.value.trim().slice(0, 300) } }, { merge: true });
      msg.textContent = "✅ 고마워요! 리뷰가 선생님께 전달됐어요. 고쳐서 다시 보내도 돼요."; confetti();
    } catch (e) { toast(errMsg(e)); }
    btn.disabled = false;
  } }, "💌 리뷰 보내기");
  box.append(
    el("h3", { class: "ph" }, "💌 오늘 수업 한 줄 리뷰"),
    el("p", { class: "muted" }, "솔직하게 써 주세요. 이름 없이 반·번호만 선생님께 보여요."),
    el("div", { class: "fld" }, el("span", {}, "오늘 수업 별점"), stars),
    el("label", { class: "fld" }, el("span", {}, "😀 좋았던 점"), good),
    el("label", { class: "fld" }, el("span", {}, "🤔 아쉬웠던 점 · 바라는 점"), bad),
    btn, msg,
  );
  drawStars();
  if (!ctx.teacher) getDoc(quizRef(ctx.cls, ctx.no)).then((s) => {
    const a = s.exists() ? s.data().a || {} : {};
    if (a.rv_star) { star = a.rv_star; drawStars(); }
    if (a.rv_good) good.value = a.rv_good;
    if (a.rv_bad) bad.value = a.rv_bad;
    if (a.rv_star || a.rv_good || a.rv_bad) msg.textContent = "✅ 이미 보낸 리뷰예요. 고쳐서 다시 보내도 돼요.";
  }).catch(() => {});
}
