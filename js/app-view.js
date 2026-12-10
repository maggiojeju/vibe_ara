// 친구 집 = 웹페이지 한 장. 저장된 코드를 sandbox iframe에서 실행합니다.
import { auth, anon, getDoc, setDoc, deleteDoc, onSnapshot, serverTimestamp, subRef, likeRef, likeCol, memberRef, reviewRef, reviewCol } from "./fb.js";
import { CLS_RE, classInfo } from "./config.js";
import { $, el, esc, toast, codeFrame } from "./ui.js";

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
  reviews(user);
}

// ── 작품 리뷰 ──
async function reviews(user) {
  const box = $("#rv");
  $("#rvF").onsubmit = (e) => { e.preventDefault(); toast("잠시 후 다시 눌러 주세요"); };
  $("#rvBtn").onclick = () => box.classList.toggle("open");
  $("#rvX").onclick = () => box.classList.remove("open");
  let star = 0;
  const stars = $("#stars");
  const paint = () => [...stars.children].forEach((s, i) => s.classList.toggle("on", i < star));
  for (let i = 1; i <= 5; i++) { const s = el("span", {}, "★"); s.onclick = () => { star = star === i ? 0 : i; paint(); }; stars.append(s); }
  let by = "";
  try { const m = await getDoc(memberRef(user.uid)); if (m.exists() && m.data().cls === cls) by = String(m.data().no || ""); } catch (e) {}
  const mine = by === no;
  if (mine) { $("#rvF").innerHTML = `<span class="note" style="font-size:14px">🏠 내 작품이에요! 친구들이 남긴 리뷰를 보고 Gemini에서 고쳐 보세요.</span>`; $("#rvF").onsubmit = (e) => e.preventDefault(); }
  onSnapshot(reviewCol(cls, no), (qs) => {
    const arr = qs.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.at?.seconds || 0) - (a.at?.seconds || 0));
    $("#rvBtn").textContent = `💬 리뷰 ${arr.length}`;
    const me = arr.find((r) => r.id === user.uid);
    if (me && !mine && !$("#rvF").dataset.loaded && !$("#good").value && !$("#bad").value) { $("#rvF").dataset.loaded = 1; star = me.star || 0; paint(); $("#good").value = me.good || ""; $("#bad").value = me.bad || ""; }
    $("#list").innerHTML = arr.length ? arr.map((r) => `<div class="card"><div class="h">${r.by ? esc(r.by) + "번 친구" : "친구"} <span class="s">${"★".repeat(r.star || 0)}</span>${r.id === user.uid ? " (내 리뷰)" : ""}</div>${r.good ? `<div>😀 ${esc(r.good)}</div>` : ""}${r.bad ? `<div>🤔 ${esc(r.bad)}</div>` : ""}</div>`).join("")
      : `<div class="note">아직 리뷰가 없어요. 첫 리뷰를 남겨 주세요!</div>`;
  }, (e) => { $("#list").innerHTML = `<div class="note">리뷰를 불러오지 못했어요 (${esc(e.code || "")}). 선생님께 알려 주세요.</div>`; });
  if (!mine) $("#rvF").onsubmit = async (ev) => {
    ev.preventDefault();
    const good = $("#good").value.trim().slice(0, 200), bad = $("#bad").value.trim().slice(0, 200);
    if (!good && !bad && !star) { toast("별점이나 한 줄이라도 남겨 주세요"); return; }
    try { await setDoc(reviewRef(cls, no, user.uid), { by, star, good, bad, at: serverTimestamp() }); toast("💬 리뷰를 저장했어요!"); }
    catch (e) { toast(e.code === "permission-denied" ? "저장 권한이 없어요. 선생님께 알려 주세요(규칙 업데이트 필요)." : "저장 실패: " + (e.code || e.message)); }
  };
  if (new URLSearchParams(location.search).has("rv")) box.classList.add("open");
}
main().catch((e) => { $("#slot").textContent = "불러오지 못했어요: " + (e.code || e.message); });
