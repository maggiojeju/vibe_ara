// 친구 집 = 웹페이지 한 장. 저장된 코드를 sandbox iframe에서 실행합니다.
import { auth, anon, getDoc, setDoc, deleteDoc, onSnapshot, serverTimestamp, subRef, likeRef, likeCol } from "./fb.js";
import { CLS_RE, classInfo } from "./config.js";
import { $, el, codeFrame } from "./ui.js";

const q = new URLSearchParams(location.search), cls = (q.get("c") || "").toUpperCase(), no = q.get("n") || "";
$("#back").href = `village.html?c=${encodeURIComponent(cls)}`;
$("#u").textContent = location.pathname.split("/").pop() + location.search;

async function main() {
  if (!CLS_RE.test(cls) || !/^\d{1,2}$/.test(no)) { $("#slot").textContent = "주소가 올바르지 않아요."; return; }
  const user = await anon();
  const s = await getDoc(subRef(cls, no));
  if (!s.exists()) { $("#t").textContent = `${classInfo(cls).name} ${no}번 집`; $("#slot").textContent = "🚧 아직 공사 중인 집이에요."; return; }
  const d = s.data();
  document.title = `${d.icon || "🏠"} ${d.title}`;
  $("#t").textContent = `${d.icon || "🏠"} ${d.title}`;
  $("#d").textContent = `${classInfo(cls).name} ${no}번 · ${d.desc || ""}`;
  const f = codeFrame(d.code, "", true);
  $("#slot").replaceWith(f);
  f.focus();
  let liked = false;
  onSnapshot(likeCol(cls, no), (qs) => {
    liked = qs.docs.some((x) => x.id === user.uid);
    $("#like").textContent = `${liked ? "❤️" : "🤍"} 좋아요 ${qs.size}`;
    $("#like").classList.toggle("on", liked);
  }, () => {});
  $("#like").onclick = async () => {
    try { liked ? await deleteDoc(likeRef(cls, no, user.uid)) : await setDoc(likeRef(cls, no, user.uid), { at: serverTimestamp() }); } catch (e) { console.warn(e); }
  };
}
main().catch((e) => { $("#slot").textContent = "불러오지 못했어요: " + (e.code || e.message); });
