// Firebase 콘솔 → 프로젝트 설정 → 내 앱(웹)에서 복사한 값입니다.
// 이 값은 공개되어도 괜찮은 식별자입니다. 실제 접근 제어는 firestore.rules가 맡습니다.
export const firebaseConfig = {
  apiKey: "AIzaSyC9VZXKZ5UncEjJakCZhXZsZmri6R7CSnk",
  authDomain: "vibe-ara.firebaseapp.com",
  projectId: "vibe-ara",
  storageBucket: "vibe-ara.firebasestorage.app",
  messagingSenderId: "34886020614",
  appId: "1:34886020614:web:19133684631c427686dd87"
};

// 수업하는 반. 학생 주소 끝에 ?c=3-A 처럼 반 ID를 붙이면 학생은 번호만 적고 들어옵니다.
// 반을 더 늘리려면 아래에 한 줄 추가하고, 단축링크가 https://maggiojeju.github.io/vibe_ara/?c=반ID 를 가리키게 하면 됩니다.
// (반 ID 규칙: 숫자-영문/숫자 1~2자, 예: 3-A, 3-B, 3-1)
export const CLASSES = [
  { id: "3-A", name: "3학년 A반", short: "숏.한국/인공지능/아라중A" },
  { id: "3-B", name: "3학년 B반", short: "숏.한국/인공지능/아라중B" },
];
export const classInfo = (id) => CLASSES.find((c) => c.id === id) || { id, name: id, short: "" };
export const CLS_RE = /^[1-6]-[A-Z0-9]{1,2}$/;
// 마을에 미리 그려 둘 집(번호) 개수. 이보다 큰 번호가 제출하면 자동으로 늘어납니다.
export const HOUSES = 28;

// 강사 계정은 저장소에 적지 않습니다.
// Firestore 콘솔에서 admins 컬렉션에 문서 ID = 강사 Google 이메일 로 문서를 하나 만들면 됩니다.
