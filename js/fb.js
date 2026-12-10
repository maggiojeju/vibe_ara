import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInAnonymously, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithCredential, signOut, connectAuthEmulator } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, connectFirestoreEmulator, doc, getDoc, getDocs, setDoc, deleteDoc, onSnapshot, collection, query, where, serverTimestamp, getCountFromServer } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig } from "./config.js";

// 로컬 테스트: http://localhost:.../?emu 로 열면 Firebase 에뮬레이터에 연결합니다.
export const EMU = ["localhost", "127.0.0.1"].includes(location.hostname) && new URLSearchParams(location.search).has("emu");
const cfg = EMU ? { apiKey: "demo-key", authDomain: "localhost", projectId: "demo-vibe", appId: "demo" } : firebaseConfig;
export const app = initializeApp(cfg);
export const auth = getAuth(app);
export const db = getFirestore(app);
if (EMU) { connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true }); connectFirestoreEmulator(db, "127.0.0.1", 8080); }
export { doc, getDoc, getDocs, setDoc, deleteDoc, onSnapshot, collection, query, where, serverTimestamp, getCountFromServer, signOut, onAuthStateChanged };

// ---- 데이터 위치 (반 ID 예: "3-A") ----
export const sessRef = (cls) => doc(db, "sessions", cls);            // 강사가 연 슬라이드
export const memberRef = (uid) => doc(db, "members", uid);           // 이 기기의 반·번호
export const draftRef = (cls, no) => doc(db, "drafts", cls, "u", String(no));   // 자동 저장 (본인·강사만)
export const quizRef = (cls, no) => doc(db, "quiz", cls, "u", String(no));      // 퀴즈 답 (본인·강사만)
export const subRef = (cls, no) => doc(db, "subs", cls, "u", String(no));       // 제출 작품 (같은 반 누구나)
export const subCol = (cls) => collection(db, "subs", cls, "u");
export const quizCol = (cls) => collection(db, "quiz", cls, "u");
export const likeRef = (cls, no, uid) => doc(db, "subs", cls, "u", String(no), "likes", uid);
export const reviewRef = (cls, no, uid) => doc(db, "subs", cls, "u", String(no), "reviews", uid);
export const reviewCol = (cls, no) => collection(db, "subs", cls, "u", String(no), "reviews");
export const likeCol = (cls, no) => collection(db, "subs", cls, "u", String(no), "likes");

export function anon() {
  return new Promise((res, rej) => {
    const off = onAuthStateChanged(auth, (u) => { if (u) { off(); res(u); } });
    if (!auth.currentUser) signInAnonymously(auth).catch(rej);
  });
}

export async function googleLogin() {
  if (EMU) {
    const email = prompt("에뮬레이터 강사 이메일", "teacher@example.com") || "teacher@example.com";
    return (await signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({ sub: email, email, email_verified: true })))).user;
  }
  const p = new GoogleAuthProvider();
  p.setCustomParameters({ prompt: "select_account" });
  return (await signInWithPopup(auth, p)).user;
}
