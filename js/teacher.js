// 강사 화면: 슬라이드를 넘기면 그 반 학생 화면이 따라옵니다.
import { auth, db, googleLogin, onAuthStateChanged, signOut, doc, getDoc, setDoc, deleteDoc, onSnapshot, subRef, collection, query, where, serverTimestamp, sessRef, subCol, quizCol, draftRef } from "./fb.js";
import { CLASSES, CLS_RE, classInfo } from "./config.js";
import { SLIDES } from "./deck.js?v=12";
import { $, $$, el, toast, errMsg, makeStage, renderSlide, snow, codeFrame } from "./ui.js";
import { renderPanel, openBig, buildPrompt } from "./panel.js?v=12";
import { memDraft } from "./draft.js";

snow($("#snow"));
const T = { cls: "", sess: { current: 0, max: 0 }, members: [], subs: [], quiz: [], offs: [], cur: 0, key: "" };
const P2 = SLIDES.findIndex((s) => s.part === 2);

onAuthStateChanged(auth, async (u) => {
  if (!u || u.isAnonymous) { showLogin(); return; }
  try {
    const ok = await getDoc(doc(db, "admins", u.email));
    if (!ok.exists()) { showLogin(`${u.email} 계정은 강사로 등록되지 않았어요. Firestore의 admins 컬렉션에 이 이메일을 문서 ID로 추가해 주세요.`); return; }
  } catch (e) { showLogin(`${u.email} 계정은 강사로 등록되지 않았어요. (${e.code || e.message})`); return; }
  startApp();
});

function showLogin(msg = "") {
  $("#login").hidden = false; $("#tapp").hidden = true;
  $("#lmsg").textContent = msg;
  $("#login-btn").onclick = async () => { try { if (auth.currentUser) await signOut(auth); await googleLogin(); } catch (e) { $("#lmsg").textContent = errMsg(e); } };
}

let started = false;
function startApp() {
  $("#login").hidden = true; $("#tapp").hidden = false;
  // 로그인 상태 알림이 다시 와도(재연결 등) 화면을 두 번 만들지 않습니다. 두 번 만들면 슬라이드가 겹쳐 보였어요.
  if (started) return;
  started = true;
  T.stage = makeStage($("#stage"));
  CLASSES.forEach((c) => $("#cls").append(el("option", { value: c.id }, c.name)));
  let saved = localStorage.getItem("vibe-teacher-cls") || CLASSES[0].id;
  if (!CLASSES.some((c) => c.id === saved)) saved = CLASSES[0].id;
  $("#cls").value = saved;
  $("#cls").onchange = () => { setClass($("#cls").value); $("#cls").blur(); };
  setClass(saved);
  $("#prev").onclick = () => push(T.cur - 1);
  $("#next").onclick = () => push(T.cur + 1);
  $("[data-go]").onclick = () => push(0);
  $("#go2").onclick = () => push(P2);
  $("#sideBtn").onclick = toggleSide;
  $("#fsBtn").onclick = fs;
  $("#mclose").onclick = closeModal;
  document.addEventListener("keydown", (e) => {
    if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName) || !$("#modal").hidden) { if (e.key === "Escape") closeModal(); return; }
    if (e.key === "ArrowLeft") push(T.cur - 1);
    if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); push(T.cur + 1); }
    if (e.key === "f" || e.key === "F") fs();
    if (e.key === "p" || e.key === "P") toggleSide();
  });
}

const fs = () => (!document.fullscreenElement ? document.documentElement.requestFullscreen() : document.exitFullscreen()).catch(() => {});
function toggleSide() { document.body.classList.toggle("side-off"); }

function setClass(id) {
  if (!CLS_RE.test(id)) { toast("반을 확인해 주세요"); return; }
  T.cls = id;
  localStorage.setItem("vibe-teacher-cls", id);
  $("#vlink").href = `village.html?c=${encodeURIComponent(T.cls)}`;
  T.offs.forEach((f) => f()); T.offs = [];
  T.key = "";
  T.offs.push(onSnapshot(sessRef(T.cls), (s) => {
    T.sess = s.exists() ? { current: 0, max: 0, ...s.data() } : { current: 0, max: 0 };
    if (!T.preview) T.cur = T.sess.current || 0;
    render();
  }, (e) => toast(errMsg(e))));
  T.offs.push(onSnapshot(query(collection(db, "members"), where("cls", "==", T.cls)), (qs) => {
    T.members = [...new Set(qs.docs.map((d) => String(d.data().no)))].sort((a, b) => a - b);
    $("#joined").textContent = `👥 ${T.members.length}명 입장`;
    side();
  }, (e) => console.warn(e)));
  T.offs.push(onSnapshot(subCol(T.cls), (qs) => { T.subs = qs.docs.map((d) => d.data()); side(); }, (e) => console.warn(e)));
  T.offs.push(onSnapshot(quizCol(T.cls), (qs) => { T.quiz = qs.docs.map((d) => d.data()); side(); quizOverlay(); }, (e) => console.warn(e)));
}

async function push(i, extra = {}) {
  if (i < 0 || i >= SLIDES.length) return;
  T.cur = i; render();
  if (T.preview) return; // 미리보기: 학생 화면에는 보내지 않음
  try { await setDoc(sessRef(T.cls), { current: i, max: Math.max(T.sess.max || 0, i), at: serverTimestamp(), ...extra }, { merge: true }); }
  catch (e) { toast(errMsg(e)); }
}
const setSess = (data) => setDoc(sessRef(T.cls), { ...data, at: serverTimestamp() }, { merge: true }).catch((e) => toast(errMsg(e)));

function render() {
  const s = SLIDES[T.cur];
  $("#pos").textContent = `${T.preview ? "👀 미리보기 · " : ""}${T.cur + 1} / ${SLIDES.length} · ${s.part}교시 · ${classInfo(T.cls).name}`;
  $("#prev").disabled = T.cur <= 0;
  $("#next").disabled = T.cur >= SLIDES.length - 1;
  if (T.key !== s.id) { T.key = s.id; renderSlide(T.stage, s, { teacher: true, cls: T.cls }); }
  quizOverlay();
  side();
}

// 퀴즈: 정답을 공개하면 카드에 답한 학생 수와 정답이 표시됩니다.
function quizOverlay() {
  const s = SLIDES[T.cur];
  if (s.act?.type !== "quiz") return;
  const rev = !!(T.sess.reveal || {})[s.id];
  for (const q of s.act.qs) {
    const cnt = [0, 0, 0, 0];
    T.quiz.forEach((r) => { const v = (r.a || {})[q.id]; if (v != null) cnt[v]++; });
    $$(`[data-q="${q.id}"] .qopt`, T.stage).forEach((o) => {
      const j = +o.dataset.j;
      o.querySelector(".qcount").textContent = rev ? `${cnt[j]}명` : "";
      o.classList.toggle("opacity-30", rev && j !== q.a);
      o.classList.toggle("ring-4", rev && j === q.a);
      o.classList.toggle("ring-amber-300", rev && j === q.a);
    });
  }
}

function side() {
  const box = $("#side"); if (!box || !T.cls) return;
  const s = SLIDES[T.cur], t = s.act?.type;
  box.innerHTML = "";
  // 1) 현재 슬라이드 도구
  const tool = el("div", { class: "sbox" }, el("div", { class: "sh" }, `지금: ${s.title}`));
  if (t === "quiz") {
    const rev = !!(T.sess.reveal || {})[s.id];
    const answered = T.quiz.filter((r) => s.act.qs.some((q) => (r.a || {})[q.id] != null)).length;
    tool.append(el("p", {}, `✋ 답한 학생 ${answered}명 / 입장 ${T.members.length}명`),
      el("button", { class: "btn primary w100", onclick: () => setSess({ reveal: { [s.id]: !rev } }) }, rev ? "🙈 정답 다시 숨기기" : "✅ 정답 공개하기"));
  }
  if (t && t !== "quiz" && t !== "review") tool.append(el("button", { class: "btn ghost w100", onclick: () => demo(s) }, "▶ 학생 활동 화면 시연하기"));
  if (t === "build" || t === "village") {
    const closed = !!T.sess.closed;
    tool.append(el("button", { class: "btn w100 " + (closed ? "gold" : "ghost"), onclick: () => setSess({ closed: !closed }) }, closed ? "🔓 제출 다시 열기" : "⛔ 제출 마감하기"));
  }
  if (t === "review") {
    const rv = T.quiz.filter((r) => r.a && (r.a.rv_star || r.a.rv_good || r.a.rv_bad)).sort((x, y) => x.no - y.no);
    const st = rv.filter((r) => r.a.rv_star);
    const avg = st.length ? (st.reduce((n, r) => n + r.a.rv_star, 0) / st.length).toFixed(1) : "-";
    tool.append(el("p", {}, `💌 리뷰 ${rv.length}명 · 평균 별점 ${avg}`),
      el("button", { class: "btn ghost w100", onclick: () => {
        openModal(`${classInfo(T.cls).name} 수업 리뷰 (${rv.length}명, 평균 ${avg}점)`);
        const body = $("#mbody");
        if (!rv.length) body.append(el("p", { class: "muted" }, "아직 리뷰가 없어요."));
        rv.forEach((r) => body.append(el("div", { class: "rv-item" }, el("b", {}, `${r.no}번 ${"★".repeat(r.a.rv_star || 0)}`), r.a.rv_good ? el("div", {}, "😀 " + r.a.rv_good) : null, r.a.rv_bad ? el("div", {}, "🤔 " + r.a.rv_bad) : null)));
        const csv = "번호,별점,좋았던 점,아쉬운 점\n" + rv.map((r) => [r.no, r.a.rv_star || "", r.a.rv_good || "", r.a.rv_bad || ""].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
        body.prepend(el("a", { class: "btn ghost sm", download: `리뷰_${T.cls}.csv`, href: URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" })) }, "⬇️ CSV로 내려받기"));
      } }, "📋 리뷰 모아 보기"));
  }
  if (!t) tool.append(el("p", { class: "muted" }, "이 슬라이드에는 학생 활동이 없어요."));
  box.append(tool);

  // 2) 학생 현황
  const subBy = Object.fromEntries(T.subs.map((d) => [String(d.no), d]));
  const nums = [...new Set([...T.members, ...Object.keys(subBy)])].sort((a, b) => a - b);
  const tbl = el("div", { class: "sbox" }, el("div", { class: "sh" }, `학생 현황 · 제출 ${T.subs.length}명`));
  const grid = el("div", { class: "stu-grid" });
  for (const no of nums) {
    const d = subBy[no];
    const q = T.quiz.find((r) => String(r.no) === no);
    const quizRight = q ? SLIDES.filter((x) => x.act?.type === "quiz").flatMap((x) => x.act.qs).filter((qq) => (q.a || {})[qq.id] === qq.a).length : 0;
    grid.append(el("div", { class: "stu" + (d ? " done" : "") },
      el("b", {}, `${no}번`), el("span", { class: "st-t" }, d ? `${d.icon || "🏠"} ${d.title}` : "🚧 제작 중"), el("small", {}, `퀴즈 ${quizRight}`),
      el("span", { class: "st-b" },
        d ? el("button", { class: "btn xs", onclick: () => showCode(`${no}번 제출작: ${d.title}`, d.code, no) }, "작품") : null,
        el("button", { class: "btn xs ghost", onclick: () => showDraft(no) }, "초안"))));
  }
  if (!nums.length) grid.append(el("p", { class: "muted" }, "아직 입장한 학생이 없어요. 학생 주소: " + location.href.replace(/teacher\.html.*/, "") + "?c=" + T.cls));
  tbl.append(grid);
  box.append(tbl);

  // 3) 슬라이드 목록
  const list = el("div", { class: "sbox" }, el("div", { class: "sh" }, "슬라이드 바로 가기"));
  SLIDES.forEach((x, i) => list.append(el("button", { class: "sl" + (i === T.cur ? " on" : "") + (i > (T.sess.max || 0) ? " locked" : ""), onclick: () => push(i) }, `${i + 1}. ${x.part === 2 && i === P2 ? "【2교시】 " : ""}${x.title}${x.act ? " ✏️" : ""}`)));
  box.append(list);

  // 4) 도구
  box.append(el("div", { class: "sbox" }, el("div", { class: "sh" }, "도구"),
    el("button", { class: "btn w100 " + (T.preview ? "gold" : "ghost"), onclick: () => {
      T.preview = !T.preview;
      if (!T.preview) { T.cur = T.sess.current || 0; T.key = ""; }
      document.body.classList.toggle("previewing", !!T.preview); render();
    } }, T.preview ? "👀 미리보기 끝내기 (학생 화면 위치로 돌아가기)" : "👀 미리보기 모드 (학생에게 안 보내고 넘겨 보기)"),
    el("p", { class: "muted" }, `학생에게 열린 슬라이드: ${(T.sess.max || 0) + 1}장까지 · 현재 ${(T.sess.current || 0) + 1}장`),
    el("button", { class: "btn ghost w100", onclick: () => setSess({ max: T.sess.current || 0 }) }, "🔒 학생이 보고 있는 화면 뒤는 다시 잠그기"),
    el("button", { class: "btn ghost w100", onclick: () => { if (confirm(`${classInfo(T.cls).name} 진도를 처음으로 되돌릴까요? (학생 작품·저장 내용은 지워지지 않아요)`)) setDoc(sessRef(T.cls), { current: 0, max: 0, reveal: {}, closed: false, at: serverTimestamp() }).catch((e) => toast(errMsg(e))); } }, "↺ 이 반 진도 처음으로"),
    el("button", { class: "btn ghost w100", onclick: () => signOut(auth) }, "로그아웃")));
}

// 시연: 학생 패널을 저장하지 않는 상태로 띄웁니다.
function demo(s) {
  openModal(`시연: ${s.title}`);
  const body = $("#mbody");
  T.modalOff = renderPanel(body, s, { cls: T.cls, no: "0", draft: memDraft(), sess: () => T.sess, slide: s, teacher: true });
}
function showCode(title, code, no) {
  openModal(title);
  const del = no ? el("button", { class: "btn ghost sm", onclick: async () => {
    if (!confirm(`${no}번 제출작을 마을에서 내릴까요? (학생의 자동 저장본은 남아 있어 다시 제출할 수 있어요)`)) return;
    try { await deleteDoc(subRef(T.cls, no)); closeModal(); toast("제출작을 내렸어요"); } catch (e) { toast(errMsg(e)); }
  } }, "🗑️ 마을에서 내리기") : null;
  $("#mbody").append(el("div", { class: "row" }, el("button", { class: "btn ghost sm", onclick: () => openBig(code, title) }, "⤢ 새 창에서 크게"), del), el("div", { class: "modal-run" }, codeFrame(code, "run-frame")));
}
async function showDraft(no) {
  openModal(`${no}번 자동 저장본`);
  const body = $("#mbody");
  try {
    const s = await getDoc(draftRef(T.cls, no));
    const f = s.exists() ? s.data().f || {} : {};
    body.append(el("p", {}, el("b", {}, "기획 프롬프트: "), buildPrompt((k, d = "") => f[k] ?? d)));
    if (f.code) body.append(el("div", { class: "row" }, el("b", {}, "붙여 넣은 코드 (제출 전 포함)"), el("button", { class: "btn ghost sm", onclick: () => openBig(f.code) }, "⤢ 크게")), el("div", { class: "modal-run" }, codeFrame(f.code, "run-frame")));
    else body.append(el("p", { class: "muted" }, "아직 붙여 넣은 코드가 없어요."));
  } catch (e) { body.append(el("p", {}, errMsg(e))); }
}
function openModal(title) { closeModal(); $("#mtitle").textContent = title; $("#mbody").innerHTML = ""; $("#modal").hidden = false; }
function closeModal() { T.modalOff?.(); T.modalOff = null; $("#modal").hidden = true; $("#mbody").innerHTML = ""; }
