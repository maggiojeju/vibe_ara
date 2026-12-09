# 🎄 크리스마스 AI 바이브 코딩 수업 웹앱 (아라중 3학년)

45분 × 2교시 일회성 수업용 웹앱입니다. 강사가 슬라이드를 넘기면 학생 화면이 따라오고, 학생은 슬라이드의 프롬프트를 복사하고, 코드 실습을 하고, 제미나이 Canvas에서 만든 HTML 코드를 붙여 제출합니다. 제출작은 반별 '산타 마을'에 집으로 나타납니다.

| 화면 | 주소 | 누가 |
| --- | --- | --- |
| 학생 (A반) | https://maggiojeju.github.io/vibe_ara/?c=3-A ← 숏.한국/인공지능/아라중A | 번호만 적고 입장 |
| 학생 (B반) | https://maggiojeju.github.io/vibe_ara/?c=3-B ← 숏.한국/인공지능/아라중B | 번호만 적고 입장 |
| 강사 | https://maggiojeju.github.io/vibe_ara/teacher.html | Google 로그인, 위에서 반 선택 |
| 반 마을 | https://maggiojeju.github.io/vibe_ara/village.html?c=3-A | 누구나 (집을 누르면 `app.html?c=3-A&n=7` 이 열림) |

## 처음 설정 (한 번만)
1. Firebase 콘솔 → **Firestore Database** → 데이터베이스 만들기 (위치 `asia-northeast3` 서울, 프로덕션 모드). 이미 있으면 건너뜁니다.
2. **Firestore → 규칙** 탭에 `firestore.rules` 내용을 통째로 붙여 넣고 **게시**합니다.
3. **Firestore → 데이터**에서 컬렉션 `admins`를 만들고, 문서 ID를 강사 Google 이메일로 한 문서를 추가합니다 (필드는 아무거나, 예: `on` = `true`). 강사 이메일은 저장소에 적지 않습니다.
4. (이미 되어 있음) Authentication에서 `Google`, `익명` 로그인 켜기, 승인된 도메인에 `maggiojeju.github.io` 추가.

## 수업 중
- 강사 화면 위쪽에서 **반(3학년 A반/B반)** 을 고르면 그 반만 따로 진행됩니다. 진도·퀴즈·제출·마을이 반별로 나뉩니다.
- ← → (또는 스페이스) 로 넘기기, `F` 전체 화면, `P` 관리 패널 숨기기/보이기.
- 학생은 강사가 연 슬라이드까지만 볼 수 있고, 지난 슬라이드로는 돌아갈 수 있습니다. '현재 화면으로' 버튼으로 복귀.
- 학생이 쓰는 내용(기획, 실습 코드, 붙여 넣은 코드)은 자동 저장됩니다. 강사가 앞뒤로 넘겨도, 새로고침해도, 다른 컴퓨터에서 같은 반·번호로 들어와도 이어집니다.
- 퀴즈 슬라이드: 관리 패널의 **정답 공개하기** → 학생 화면에 정답·해설, 강사 화면에 보기별 인원 수.
- 활동 슬라이드: **학생 활동 화면 시연하기** 로 학생 패널을 저장 없이 띄워 시연합니다.
- 제출 슬라이드: **제출 마감하기 / 다시 열기**. 학생 현황에서 **작품**(제출작 실행, 내리기)과 **초안**(제출 전 자동 저장본)을 볼 수 있어, 제출을 못 한 학생도 구할 수 있습니다.
- 학생이 번호를 잘못 적었으면 화면 위 'A반 7번'을 눌러 다시 입력합니다.

## 보안
- 서버에는 이름을 저장하지 않습니다. 반·번호와 작품만 저장됩니다.
- 학생 코드는 항상 `sandbox` iframe(스크립트만 허용, 다른 출처)에서 실행되어 이 사이트의 로그인·데이터에 접근하지 못합니다.
- 규칙: 슬라이드 진행은 강사만, 자동 저장·퀴즈 답은 본인과 강사만 읽기, 제출은 본인 번호로·마감 전에만, 제출작 삭제는 강사만.
- 한계: 익명 로그인이라 다른 학생이 같은 번호를 적고 들어오면 그 번호로 저장할 수 있습니다. 문제가 생기면 강사가 작품을 내리고 다시 제출시키면 됩니다.

## 수업 후 잠그기 (선택)
수업이 모두 끝나 마을도 더 공개하지 않으려면 Firestore 규칙을 아래로 바꿔 게시합니다.
```
rules_version = '2';
service cloud.firestore { match /databases/{database}/documents { match /{d=**} { allow read, write: if false; } } }
```

## 고치기
- 슬라이드 글·순서·퀴즈: `js/deck.js` (복사 버튼은 `data-copy` 속성이 있는 칸에 자동으로 붙습니다)
- 반 추가: `js/config.js`의 `CLASSES`
- 실습 시작 코드: `js/labs.js`, 예시 게임: `examples/gift-catch.html`
- 슬라이드 디자인 클래스(Tailwind)를 새로 썼다면 `npx tailwindcss@3 -o css/tw.css --minify` 로 `css/tw.css`를 다시 만듭니다.

## 로컬 테스트
Firebase 에뮬레이터(`firebase emulators:start --only auth,firestore --project demo-vibe`)를 띄우고 정적 서버로 연 뒤 주소 끝에 `&emu`(또는 `?emu`)를 붙입니다.

## 그림 출처
`img/*.svg` 는 Twemoji (CC-BY 4.0, © Twitter, Inc. and other contributors) 입니다.
