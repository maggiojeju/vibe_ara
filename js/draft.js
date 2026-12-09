// 학생이 쓴 내용 자동 저장: 기기(localStorage)에 바로, 서버(Firestore)에는 1.5초 뒤 모아서 저장합니다.
// 선생님이 슬라이드를 앞뒤로 옮겨도, 새로고침해도, 다른 컴퓨터에서 같은 반·번호로 들어와도 이어서 쓸 수 있어요.
import { getDoc, setDoc, serverTimestamp, draftRef } from "./fb.js";

export async function makeDraft(cls, no, onStatus = () => {}) {
  const key = `vibe-draft-${cls}-${no}`;
  let local = { f: {}, t: 0 };
  try { local = JSON.parse(localStorage.getItem(key)) || local; } catch {}
  let f = { ...local.f }, t = local.t || 0;
  try {
    const s = await getDoc(draftRef(cls, no));
    if (s.exists()) {
      const r = s.data();
      // 서버 것이 더 최신이면 서버 것을, 아니면 기기 것을 기준으로 합칩니다.
      f = (r.t || 0) > t ? { ...f, ...r.f } : { ...r.f, ...f };
    }
  } catch (e) { console.warn("draft load", e); }

  let pending = {}, timer = null;
  const saveLocal = () => { t = Date.now(); try { localStorage.setItem(key, JSON.stringify({ f, t })); } catch {} };
  async function flush() {
    timer = null;
    const p = pending; pending = {};
    if (!Object.keys(p).length) return;
    onStatus("saving");
    try { await setDoc(draftRef(cls, no), { no: String(no), t: Date.now(), at: serverTimestamp(), f: p }, { merge: true }); onStatus("saved"); }
    catch (e) { console.warn("draft save", e); pending = { ...p, ...pending }; onStatus("local"); }
  }
  addEventListener("beforeunload", () => { if (timer) flush(); });
  return {
    get: (k, d = "") => (k in f ? f[k] : d),
    set(k, v) { f[k] = v; pending[k] = v; saveLocal(); onStatus("typing"); clearTimeout(timer); timer = setTimeout(flush, 1500); },
    flush,
  };
}

// 강사 시연용: 저장하지 않는 임시 메모장
export function memDraft() {
  const f = {};
  return { get: (k, d = "") => (k in f ? f[k] : d), set: (k, v) => { f[k] = v; }, flush: async () => {} };
}
