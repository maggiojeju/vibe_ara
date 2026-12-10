// 학생 화면: 선생님이 연 슬라이드까지만 볼 수 있고, 지난 슬라이드로는 돌아갈 수 있어요.
import { auth, anon, getDoc, setDoc, onSnapshot, serverTimestamp, sessRef, memberRef } from "./fb.js";
import { CLASSES, CLS_RE, classInfo } from "./config.js";
import { SLIDES } from "./deck.js?v=12";
import { $, el, toast, errMsg, makeStage, renderSlide, snow } from "./ui.js";
import { makeDraft } from "./draft.js";
import { renderPanel } from "./panel.js?v=12";

snow($("#snow"));
const S = { cls: null, no: null, sess: { current: 0, max: 0 }, view: 0, follow: true, key: "", cleanup: () => {}, draft: null };

// 단축링크 주소 끝의 ?c=3-A 로 반이 정해집니다.
const urlCls = (new URLSearchParams(location.search).get("c") || "").toUpperCase();
const URL_CLS = CLS_RE.test(urlCls) ? urlCls : "";

async function main() {
  const user = await anon();
  let m = null;
  try { const s = await getDoc(memberRef(user.uid)); if (s.exists()) m = s.data(); } catch (e) { console.warn(e); }
  // 다른 반 주소로 들어왔으면(같은 컴퓨터를 다른 반이 쓰는 경우) 번호를 다시 묻습니다.
  if (m?.cls && m?.no && (!URL_CLS || m.cls === URL_CLS)) start(m.cls, m.no); else ask(user);
}

function ask(user, cur) {
  $("#gate").hidden = false; $("#app").hidden = true;
  const sel = $("#jcls");
  const list = URL_CLS && !CLASSES.some((c) => c.id === URL_CLS) ? [...CLASSES, classInfo(URL_CLS)] : CLASSES;
  sel.innerHTML = "";
  list.forEach((c) => sel.append(el("option", { value: c.id }, c.name)));
  sel.value = cur?.cls || URL_CLS || CLASSES[0].id;
  sel.disabled = !!URL_CLS && !cur;
  if (cur) $("#jno").value = cur.no;
  $("#jno").focus();
  $("#join").onsubmit = async (e) => {
    e.preventDefault();
    const cls = sel.value, n = parseInt($("#jno").value, 10);
    if (!CLS_RE.test(cls) || !(n >= 1 && n <= 60)) { $("#gmsg").textContent = "번호를 숫자로 적어 주세요."; return; }
    const no = String(n);
    $("#gmsg").textContent = "입장 중…";
    try { await setDoc(memberRef(user.uid), { cls, no, at: serverTimestamp() }); if (cur) location.reload(); else start(cls, no); }
    catch (err) { console.error(err); $("#gmsg").textContent = errMsg(err); }
  };
}

const SAVE = { typing: "✏️ 쓰는 중…", saving: "💾 저장 중…", saved: "✅ 자동 저장됨", local: "⚠️ 이 컴퓨터에만 저장됨 (인터넷 확인)" };

async function start(cls, no) {
  if (S.started) return;
  S.started = true;
  S.cls = cls; S.no = no;
  $("#gate").hidden = true; $("#app").hidden = false;
  $("#me").textContent = `${classInfo(cls).name} ${no}번`;
  $("#me").onclick = () => ask(auth.currentUser, { cls, no });
  S.draft = await makeDraft(cls, no, (st) => { $("#save").textContent = SAVE[st] || ""; });
  S.stage = makeStage($("#stage"));
  onSnapshot(sessRef(cls), (s) => {
    const prevCur = S.sess.current;
    S.sess = s.exists() ? { current: 0, max: 0, ...s.data() } : { current: 0, max: 0 };
    S.sess.max = Math.max(S.sess.max || 0, S.sess.current || 0);
    if (S.follow || S.sess.current !== prevCur && S.view === prevCur) S.view = S.sess.current;
    if (S.view > S.sess.max) S.view = S.sess.max;
    S.follow = S.view === S.sess.current;
    render();
  }, (e) => { console.error(e); toast("연결이 끊겼어요. 새로고침해 주세요"); });
  $("#prev").onclick = () => go(S.view - 1);
  $("#next").onclick = () => go(S.view + 1);
  $("#now").onclick = () => go(S.sess.current);
  document.addEventListener("keydown", (e) => {
    if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return;
    if (e.key === "ArrowLeft") go(S.view - 1);
    if (e.key === "ArrowRight") go(S.view + 1);
  });
}

function go(i) {
  if (i < 0) return;
  if (i > S.sess.max) { toast("🔒 선생님이 아직 열지 않은 화면이에요"); return; }
  S.view = i; S.follow = i === S.sess.current;
  render();
}

function render() {
  const slide = SLIDES[Math.min(S.view, SLIDES.length - 1)];
  $("#prev").disabled = S.view <= 0;
  $("#next").disabled = S.view >= S.sess.max;
  $("#now").hidden = S.view === S.sess.current;
  $("#behind").hidden = S.view === S.sess.current;
  $("#pos").textContent = `${S.view + 1} / ${SLIDES.length}`;
  const rev = !!(S.sess.reveal || {})[slide.id];
  const key = `${slide.id}|${rev}|${!!S.sess.closed}`;
  if (key === S.key) return;
  const sameSlide = S.key.split("|")[0] === slide.id;
  S.key = key;
  if (!sameSlide) renderSlide(S.stage, slide, { student: true, cls: S.cls });
  const t = slide.act?.type;
  $("#main").className = "smain" + (t ? " has-act" : "") + (t === "lab" || t === "build" ? " wide" : "");
  $("#panel").hidden = !t;
  // 같은 슬라이드에서 제출 마감만 바뀐 경우에도 패널을 다시 그립니다. 쓰던 내용은 자동 저장본에서 다시 불러와요.
  S.cleanup();
  S.cleanup = renderPanel($("#panel"), slide, { cls: S.cls, no: S.no, draft: S.draft, sess: () => S.sess, slide });
}

main().catch((e) => { console.error(e); $("#gate").hidden = false; $("#gmsg").textContent = "불러오지 못했어요. 새로고침해 주세요. (" + (e.code || e.message) + ")"; });
