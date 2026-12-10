// 수업 슬라이드 전체. 슬라이드 순서를 바꾸거나 글을 고치려면 이 파일만 고치면 됩니다.
// act: 학생 화면 오른쪽에 붙는 활동 (quiz 퀴즈 · lab 코드 실습 · plan 기획 · prompt 내 프롬프트 · build 제출 · village 마을 · demo 예시 게임)
// data-copy 가 붙은 칸에는 '📋 복사' 버튼이 자동으로 생깁니다.

import { classInfo } from "./config.js";

const TONE = {
  green: "bg-emerald-100 text-emerald-900", amber: "bg-amber-100 text-amber-900", rose: "bg-rose-100 text-rose-900",
  blue: "bg-blue-100 text-blue-900", purple: "bg-purple-100 text-purple-900",
};
const head = (title, badge, tone = "green") =>
  `<div class="border-b-2 border-amber-200 pb-2 flex justify-between items-center"><h2 class="text-[26px] font-black text-[#0f2b1d]">${title}</h2><span class="text-sm ${TONE[tone]} px-3 py-1 rounded-full font-bold whitespace-nowrap">${badge}</span></div>`;
const foot = (text, cls = "bg-[#143d28] text-amber-200") => `<div class="p-3 ${cls} rounded-xl text-[15px] text-center font-bold">${text}</div>`;
const box = (t, body, c = "bg-white border-gray-200") => `<div class="p-4 rounded-2xl border ${c}"><div class="font-black text-[17px] mb-1">${t}</div><div class="text-[15px] text-gray-700 leading-relaxed">${body}</div></div>`;
const S = (id, part, title, html, extra = {}) => ({ id, part, title, html: `<div class="h-full flex flex-col justify-between gap-3 p-8">${html}</div>`, ...extra });

// 퀴즈 카드(강사 화면용). 학생은 오른쪽 패널에서 답을 고릅니다.
const KC = ["bg-rose-600", "bg-blue-600", "bg-amber-500", "bg-emerald-600"];
const KS = ["▲", "◆", "●", "■"];
const quizCard = (qs) => `<div class="grid ${qs.length > 2 ? "grid-cols-2" : "grid-cols-1"} gap-3 my-auto">${qs.map((q, i) => `
  <div class="p-3 bg-white rounded-2xl border-2 border-amber-300 shadow-sm" data-q="${q.id}">
    <div class="font-black text-[16px] text-[#0f2b1d] mb-2">Q${i + 1}. ${q.q}</div>
    <div class="grid grid-cols-2 gap-1.5">${q.c.map((c, j) => `<div class="qopt px-2 py-1.5 rounded-lg ${KC[j]} text-white text-[14px] font-bold" data-j="${j}">${KS[j]} ${c}<span class="qcount float-right"></span></div>`).join("")}</div>
  </div>`).join("")}</div>`;

const quizSlide = (id, part, title, badge, qs) => S(id, part, title, `${head(title, badge, "purple")}${quizCard(qs)}${foot("오른쪽 패널에서 답을 고르세요! 선생님이 정답을 공개하면 해설이 나와요.", "bg-purple-900 text-purple-100")}`, { act: { type: "quiz", qs } });

export const SLIDES = [
  // ===================== 1교시 =====================
  { id: "cover", part: 1, title: "표지", html: `
  <div class="h-full flex flex-col justify-between p-10 text-center">
    <div class="inline-flex mx-auto items-center gap-1.5 px-5 py-1.5 rounded-full bg-[#143d28] text-[#d4af37] text-sm font-bold">아라중학교 3학년 AI·SW 창의 수업 (총 2교시)</div>
    <div class="my-auto space-y-4">
      <h1 class="text-[54px] leading-tight font-black text-[#0f2b1d]">말로 만드는<br><span class="text-rose-700">우리 반 크리스마스 게임 마을 🎄</span></h1>
      <p class="text-xl text-[#5a4d41]">생성형 AI 제미나이(Gemini Canvas)와 함께하는 바이브 코딩</p>
      <div class="grid grid-cols-3 gap-4 max-w-4xl mx-auto pt-3 text-left">
        <div class="p-4 bg-white rounded-xl border border-emerald-200 shadow-sm"><span class="font-black text-emerald-800 text-lg">1교시 ① 개념</span><p class="text-sm text-gray-600 mt-1">웹·앱·웹앱, AI와 바이브 코딩</p></div>
        <div class="p-4 bg-white rounded-xl border border-amber-200 shadow-sm"><span class="font-black text-amber-800 text-lg">1교시 ② 코드 맛보기</span><p class="text-sm text-gray-600 mt-1">HTML·CSS·JS 직접 바꿔 보기 + 3분 기획</p></div>
        <div class="p-4 bg-white rounded-xl border border-rose-200 shadow-sm"><span class="font-black text-rose-800 text-lg">2교시 바이브 코딩</span><p class="text-sm text-gray-600 mt-1">말로 만들고 고치고, 마을에 집 짓기</p></div>
      </div>
    </div>
    <div class="text-sm text-[#5a4d41]">선생님이 화면을 넘기면 여러분 화면도 함께 넘어가요 ✨</div>
  </div>` },

  { id: "join", part: 1, title: "입장 안내 (단축링크)", html: `
  <div class="h-full flex flex-col justify-between p-10 text-center">
    <div class="inline-flex mx-auto items-center gap-1.5 px-5 py-1.5 rounded-full bg-[#143d28] text-[#d4af37] text-sm font-bold">📱 노트북·크롬북으로 지금 들어와요</div>
    <div class="my-auto space-y-6">
      <div class="text-2xl font-black text-[#5a4d41]" data-join-name>우리 반</div>
      <div class="inline-block px-10 py-6 rounded-3xl bg-[#0f2b1d] border-4 border-[#d4af37] shadow-xl">
        <div class="text-amber-300 font-bold text-lg mb-1">주소창에 이렇게 입력하세요</div>
        <div class="text-[64px] leading-tight font-black text-white tracking-tight" data-join-link>숏.한국/인공지능/아라중A</div>
      </div>
      <div class="grid grid-cols-3 gap-4 max-w-3xl mx-auto text-left text-[16px]">
        <div class="p-4 bg-white rounded-xl border border-emerald-200"><b class="text-emerald-800">1.</b> 크롬을 열고 주소창에 입력</div>
        <div class="p-4 bg-white rounded-xl border border-amber-200"><b class="text-amber-800">2.</b> 내 <b>번호</b>만 적고 입장 (이름 X)</div>
        <div class="p-4 bg-white rounded-xl border border-rose-200"><b class="text-rose-800">3.</b> 선생님 화면이 내 화면에도 나와요</div>
      </div>
    </div>
    <div class="text-sm text-[#5a4d41]" data-join-other></div>
  </div>`, mount: (root, ctx) => {
    const c = classInfo(ctx.cls || ""), q = (s) => root.querySelector(s);
    if (c.short) q("[data-join-link]").textContent = c.short;
    q("[data-join-name]").textContent = `${c.name} 입장 주소`;
    if (!ctx.teacher) q("[data-join-other]").textContent = "✅ 이미 들어왔어요! 선생님이 넘길 때까지 기다려 주세요.";
  } },

  S("goal", 1, "오늘의 목표: 우리 반 산타 마을", `
    ${head("오늘의 목표: 우리 반 '산타 마을' 만들기", "⏱️ 2분", "amber")}
    <div class="grid grid-cols-2 gap-5 my-auto">
      <div class="space-y-3">
        <div class="rounded-2xl overflow-hidden border-2 border-gray-300 bg-white shadow">
          <div class="flex items-center gap-2 px-3 py-2 bg-gray-100 text-[13px] text-gray-500"><span>← → ⟳</span><span class="flex-1 bg-white rounded-full px-3 py-1 font-mono text-gray-800">santatracker.google.com/intl/ko/<b class="text-rose-600">gumball.html</b></span></div>
          <div class="p-4 grid grid-cols-4 gap-2 text-center text-[13px] bg-gradient-to-b from-sky-200 to-white">
            ${["🍬<br>검볼", "💡<br>불빛 맞추기", "🛷<br>썰매 경주", "🎁<br>선물 포장", "❄️<br>눈싸움", "🎶<br>엘프 밴드", "🧩<br>퍼즐", "🦌<br>루돌프"].map((t) => `<div class="p-2 bg-white rounded-xl shadow-sm font-bold">${t}</div>`).join("")}
          </div>
        </div>
        <p class="text-[15px] text-gray-700">구글 <b>산타 추적기</b>는 작은 게임들이 모인 마을이에요. 게임 하나를 누르면 <b class="text-rose-700">gumball.html</b>처럼 <b>각각의 HTML 문서</b>가 열려요.</p>
      </div>
      <div class="flex flex-col gap-3">
        <div class="p-4 rounded-2xl bg-[#0f2b1d] text-white">
          <div class="text-amber-300 font-black text-lg mb-2">🏘️ 우리 반 마을 (오늘 2교시 끝)</div>
          <div class="grid grid-cols-6 gap-2 text-center text-2xl">${Array.from({ length: 12 }, (_, i) => `<div class="py-1 rounded-lg ${i < 5 ? "bg-rose-700" : "bg-white/10"}">${i < 5 ? ["🏠", "🎄", "⛄", "🎁", "🦌"][i] : "🚧"}<div class="text-[11px] font-bold">${i + 1}번</div></div>`).join("")}</div>
        </div>
        ${box("🎯 오늘의 미션", "<b>나만의 크리스마스 게임(웹앱) 1개</b>를 AI와 대화로 만들어서, 우리 반 마을에 <b>내 집 한 채</b>를 짓기!")}
      </div>
    </div>
    ${foot("우리 반 친구들의 웹페이지가 모이면 → 하나의 웹사이트(마을)가 됩니다!")}
  `),

  S("demo", 1, "AI 마법 체험: 게임 한 판", `
    ${head("AI 마법 체험: 말 한마디로 게임이 될까?", "⏱️ 3분", "rose")}
    <div class="grid grid-cols-5 gap-4 my-auto items-stretch">
      <div class="col-span-3 rounded-2xl overflow-hidden border-4 border-[#0f2b1d] bg-[#0b1d3a] h-[400px]"><iframe src="examples/gift-catch.html?v=4" allow="autoplay" class="w-full h-full" title="예시 게임"></iframe></div>
      <div class="col-span-2 flex flex-col gap-3">
        <div class="p-4 bg-[#0b2416] text-white rounded-2xl border-2 border-[#d4af37]">
          <div class="text-amber-300 font-black mb-1">💬 이런 프롬프트 한 번이면…</div>
          <div data-copy class="p-3 bg-[#143d28] rounded-lg font-mono text-[14px] text-emerald-100 leading-relaxed">"방향키로 산타 썰매를 움직여 하늘에서 떨어지는 선물을 받는 게임을 HTML 파일 하나로 만들어줘. 선물은 +10점, 별은 +30점, 폭탄에 닿으면 하트가 하나 줄고 하트 3개를 다 잃으면 게임 끝. 선물을 받으면 경쾌한 소리, 폭탄은 꽝, 선물을 놓치면 아쉬운 소리가 나게 해줘. 밤하늘에 눈이 내리게 해줘."</div>
        </div>
        ${box("👀 직접 해 보세요", "왼쪽 게임을 눌러 플레이! 학생 화면에서는 오른쪽에서 크게 열 수 있어요.", "bg-amber-50 border-amber-300")}
      </div>
    </div>
    ${foot("코딩 문법을 몰라도, 머릿속 게임을 <u>말로 설명</u>할 수 있으면 만들 수 있어요.")}
  `, { act: { type: "demo" } }),

  S("internet", 1, "인터넷 vs 웹", `
    ${head("인터넷과 웹은 같은 말일까?", "개념 ① · 2분", "blue")}
    <div class="grid grid-cols-2 gap-5 my-auto">
      <div class="p-5 rounded-2xl bg-blue-50 border-2 border-blue-300">
        <div class="text-4xl mb-1">🛣️</div>
        <div class="text-2xl font-black text-blue-900">인터넷 = 도로망</div>
        <p class="text-[16px] text-gray-700 mt-2 leading-relaxed">전 세계 컴퓨터·휴대폰을 <b>선, 와이파이, 해저 케이블</b>로 이어 놓은 거대한 <b>통신망</b>이에요.</p>
        <p class="text-[14px] text-gray-500 mt-2">인터넷 위에서는 카톡 메시지, 온라인 게임, 이메일 등 여러 서비스가 달려요.</p>
      </div>
      <div class="p-5 rounded-2xl bg-emerald-50 border-2 border-emerald-400">
        <div class="text-4xl mb-1">📦</div>
        <div class="text-2xl font-black text-emerald-900">웹(WWW) = 문서 배달 서비스</div>
        <p class="text-[16px] text-gray-700 mt-2 leading-relaxed">인터넷 도로 위로 <b>문서(웹페이지)</b>를 주고받는 서비스예요. 문서끼리 <b>링크</b>로 거미줄(Web)처럼 연결돼요.</p>
        <p class="text-[14px] text-gray-500 mt-2">1989년 팀 버너스리가 "문서를 링크로 잇자"고 제안하면서 시작됐어요.</p>
      </div>
    </div>
    ${foot("인터넷(도로) 위를 달리는 여러 서비스 중 하나가 웹(문서 배달)이에요!")}
  `),

  S("browser", 1, "브라우저·웹페이지·웹사이트", `
    ${head("브라우저 · 웹페이지 · 웹사이트 · 주소(URL)", "개념 ② · 2분", "blue")}
    <div class="my-auto space-y-4">
      <div class="rounded-2xl border-2 border-gray-300 bg-white overflow-hidden">
        <div class="flex items-center gap-2 px-4 py-3 bg-gray-100 text-xl font-mono">
          <span class="text-gray-400">🔒</span>
          <span class="px-2 py-1 rounded bg-blue-100 text-blue-900 font-bold">santatracker.google.com</span><span class="text-gray-400">/intl/ko/</span><span class="px-2 py-1 rounded bg-rose-100 text-rose-800 font-bold">gumball.html</span>
        </div>
        <div class="grid grid-cols-2 text-center text-[15px] font-bold">
          <div class="py-2 text-blue-900 bg-blue-50">⬆ 웹사이트 = 문서를 묶은 <u>책</u> (산타 마을 전체)</div>
          <div class="py-2 text-rose-800 bg-rose-50">⬆ 웹페이지 = 책의 <u>한 장</u> (HTML 문서 1개)</div>
        </div>
      </div>
      <div class="grid grid-cols-3 gap-3">
        ${box("🧭 브라우저", "HTML 문서를 받아서 <b>화면으로 그려 주는 프로그램</b>. 크롬, 엣지, 웨일, 사파리", "bg-amber-50 border-amber-300")}
        ${box("📍 주소(URL)", "웹페이지가 어디 있는지 알려 주는 <b>문서의 주소</b>. 주소창에 적어요.", "bg-white border-gray-200")}
        ${box("🏠 우리 반 마을도!", "<span class='font-mono text-[13px]'>…/vibe_ara/<b>app.html?c=3-A&n=7</b></span><br>= 3학년 A반 7번의 웹페이지", "bg-emerald-50 border-emerald-300")}
      </div>
    </div>
    ${foot("웹은 '문서를 열어 주는 것' → 브라우저는 그 문서를 읽어서 화면으로 보여 줘요.")}
  `),

  S("webapp", 1, "앱 vs 웹페이지 vs 웹앱", `
    ${head("앱 · 웹페이지 · 웹앱, 뭐가 다를까?", "개념 ③ · 2분", "blue")}
    <div class="grid grid-cols-3 gap-4 my-auto">
      <div class="p-5 rounded-2xl bg-white border-2 border-gray-300 text-center"><div class="text-5xl">📱</div><div class="text-xl font-black mt-2">앱 (애플리케이션)</div><p class="text-[15px] text-gray-700 mt-2">어떤 일을 하도록 만든 <b>프로그램</b>. 앱스토어에서 <b>설치</b>해서 써요.</p><p class="text-[13px] text-gray-500 mt-2">예: 카카오톡, 모바일 게임</p></div>
      <div class="p-5 rounded-2xl bg-white border-2 border-blue-300 text-center"><div class="text-5xl">📄</div><div class="text-xl font-black mt-2 text-blue-900">웹페이지</div><p class="text-[15px] text-gray-700 mt-2">브라우저로 여는 <b>문서</b>. 주로 <b>읽고 보는</b> 용도예요.</p><p class="text-[13px] text-gray-500 mt-2">예: 뉴스 기사, 학교 공지</p></div>
      <div class="p-5 rounded-2xl bg-rose-50 border-4 border-rose-400 text-center"><div class="text-5xl">🎮</div><div class="text-xl font-black mt-2 text-rose-800">웹앱</div><p class="text-[15px] text-gray-700 mt-2">브라우저에서 열리지만 <b>앱처럼 누르고 반응하는</b> 웹페이지. <b>설치 없이 링크만</b> 있으면 OK!</p><p class="text-[13px] text-gray-500 mt-2">예: 유튜브 웹, 구글 문서, 산타 추적기 게임</p></div>
    </div>
    ${foot("오늘 우리가 만들 것 = 버튼을 누르면 반응하는 <u>크리스마스 웹앱(게임)</u> 🎄")}
  `),

  quizSlide("quiz1", 1, "확인 퀴즈 ①: 웹과 웹앱", "⏱️ 2분", [
    { id: "q1a", q: "전 세계 컴퓨터를 이어 놓은 거대한 통신망은?", c: ["웹", "인터넷", "브라우저", "앱스토어"], a: 1, why: "인터넷은 도로망, 웹은 그 위를 달리는 문서 배달 서비스예요." },
    { id: "q1b", q: "santatracker.google.com/intl/ko/gumball.html 에서 gumball.html 은?", c: ["웹사이트 전체", "브라우저 이름", "웹페이지 한 장", "인터넷 회사"], a: 2, why: "~.html 은 HTML 문서 한 장, 즉 웹페이지예요." },
    { id: "q1c", q: "크롬, 엣지, 웨일, 사파리의 공통점은?", c: ["검색 사이트", "브라우저", "운영체제", "웹앱"], a: 1, why: "모두 HTML 문서를 화면으로 그려 주는 브라우저예요." },
    { id: "q1d", q: "설치 없이 링크만 있으면 브라우저에서 바로 쓰는 프로그램은?", c: ["웹앱", "앱스토어 앱", "와이파이", "하드디스크"], a: 0, why: "웹앱은 설치 없이 주소만 있으면 어디서나 열려요." },
  ]),

  S("langs", 1, "웹앱을 만드는 세 가지 언어", `
    ${head("웹앱은 세 가지 언어로 만들어져요", "⏱️ 2분", "green")}
    <div class="grid grid-cols-3 gap-4 my-auto">
      <div class="p-5 rounded-2xl bg-orange-50 border-2 border-orange-300"><div class="text-2xl font-black text-orange-700">HTML</div><div class="font-bold text-gray-800">뼈대 · 내용</div><p class="text-[15px] text-gray-700 mt-2">제목, 글자, 버튼, 그림을 <b>무엇이 있는지</b> 적어요.</p><pre class="mt-3 p-2 bg-white rounded text-[13px] font-mono">&lt;h1&gt;산타의 선물 공장&lt;/h1&gt;\n&lt;button&gt;포장하기&lt;/button&gt;</pre></div>
      <div class="p-5 rounded-2xl bg-sky-50 border-2 border-sky-300"><div class="text-2xl font-black text-sky-700">CSS</div><div class="font-bold text-gray-800">꾸미기 · 디자인</div><p class="text-[15px] text-gray-700 mt-2">색, 크기, 위치처럼 <b>어떻게 보일지</b> 정해요.</p><pre class="mt-3 p-2 bg-white rounded text-[13px] font-mono">h1 { color: gold; }\nbutton { background: red; }</pre></div>
      <div class="p-5 rounded-2xl bg-yellow-50 border-2 border-yellow-400"><div class="text-2xl font-black text-yellow-700">JavaScript</div><div class="font-bold text-gray-800">움직임 · 규칙</div><p class="text-[15px] text-gray-700 mt-2">누르면 점수가 오르는 것처럼 <b>어떻게 동작할지</b> 정해요.</p><pre class="mt-3 p-2 bg-white rounded text-[13px] font-mono">count = count + 1;</pre></div>
    </div>
    ${foot("⛄ 눈사람으로 치면: HTML = 눈덩이 몸통, CSS = 모자와 목도리, JS = 손 흔들기! 제미나이가 만드는 것도 이 세 언어가 담긴 HTML 파일 한 개예요.")}
  `),

  S("lab1", 1, "실습 ①: 선물 공장 클리커", `
    ${head("[코드 맛보기 ①] 산타의 선물 공장 클리커", "⏱️ 7분", "amber")}
    <div class="grid grid-cols-3 gap-3 my-auto">
      ${box("미션 1 · 글자와 색 <span class='text-orange-600'>HTML·CSS</span>", "① <code>산타의 선물 공장</code>을 내 게임 이름으로<br>② <code>darkgreen</code>, <code>gold</code>, <code>crimson</code>을 다른 색으로<br><span class='text-[13px] text-gray-500'>색 예: red, pink, navy, skyblue, #ff69b4 · 🎨 색상표: 오른쪽 위 [색상표] 버튼</span>", "bg-orange-50 border-orange-300")}
      ${box("미션 2 · 그림 바꾸기 <span class='text-orange-600'>HTML</span>", "③ <code>img/gift.svg</code>의 <b>gift</b>를 바꿔요<br><div class='flex gap-2 mt-2 text-[13px] text-center'>" + ["santa", "tree", "snowman", "rudolph", "cookie", "bell", "star", "socks", "bear"].map((n) => `<div><img src="img/${n}.svg" class="w-8 h-8 mx-auto">${n}</div>`).join("") + "</div>", "bg-white border-gray-200")}
      ${box("미션 3 · 숫자 규칙 <span class='text-yellow-600'>JavaScript</span>", "④ <code>const PLUS = 1;</code>의 1을 10으로 → 한 번에 10개씩!<br>⑤ 보너스: <code>GOAL</code>과 축하 메시지도 바꿔 보기", "bg-yellow-50 border-yellow-400")}
    </div>
    ${foot("오른쪽 편집기에서 코드를 고치면 아래 미리보기가 바로 바뀌어요. 망가져도 [처음 코드로]를 누르면 돼요!")}
  `, { act: { type: "lab", lab: "clicker" } }),

  S("lab2", 1, "실습 ②: 루돌프 점프 게임", `
    ${head("[코드 맛보기 ②] 루돌프 점프 게임 (다이노 게임처럼!)", "⏱️ 5분", "amber")}
    <div class="grid grid-cols-5 gap-4 my-auto">
      <pre class="col-span-3 p-4 bg-[#0b2416] text-emerald-100 rounded-2xl text-[14px] leading-relaxed font-mono border-2 border-[#d4af37]">// 🎛️ 여기만 바꿔도 게임이 달라져요
const PLAYER = "🦌";   // ③ 주인공
const BLOCK  = "🎁";   // ③ 장애물
const POINT  = 1;      // ④ 점프 성공 점수
const SPEED  = 6;      // ⑤ 장애물 속도
const OVER   = "앗! 부딪혔어요…"; // ② 메시지

// ===== 여기부터는 게임 엔진 (몰라도 OK) =====</pre>
      <div class="col-span-2 space-y-2 text-[15px]">
        <div class="p-3 bg-white rounded-xl border">① CSS: 배경색·게임판 테두리 색 바꾸기</div>
        <div class="p-3 bg-white rounded-xl border">② HTML/JS: 안내 글자, 게임 오버 메시지 바꾸기</div>
        <div class="p-3 bg-white rounded-xl border">③ 주인공과 장애물 이모지 바꾸기 (🎅 ⛄ 🐧 🌲)</div>
        <div class="p-3 bg-amber-50 rounded-xl border border-amber-300 font-bold">④ 점프 성공 점수를 100점으로! ⑤ 속도를 10으로!</div>
      </div>
    </div>
    ${foot("실제 개발자도 '설정값'만 바꿔서 게임 난이도를 조절해요. 엔진 부분은 2교시에 AI가 대신 써 줄 거예요.")}
  `, { act: { type: "lab", lab: "runner" } }),

  S("ai", 1, "AI vs 생성형 AI", `
    ${head("인공지능(AI)과 생성형 AI는 어떻게 다를까?", "개념 ④ · 2분", "purple")}
    <div class="grid grid-cols-2 gap-5 my-auto">
      <div class="p-5 rounded-2xl bg-white border-2 border-gray-300">
        <div class="text-2xl font-black text-gray-800">🔍 (판별·예측하는) AI</div>
        <p class="text-[16px] text-gray-700 mt-2">많은 데이터에서 패턴을 배워 <b>고르고, 맞히고, 예측</b>해요.</p>
        <div class="mt-3 p-3 bg-gray-50 rounded-xl text-[15px]">📷 "이 사진은 고양이일까?" → <b>예 / 아니오</b></div>
        <p class="text-[14px] text-gray-500 mt-2">예: 스팸 메일 거르기, 얼굴 인식 잠금, 유튜브 추천</p>
      </div>
      <div class="p-5 rounded-2xl bg-purple-50 border-2 border-purple-400">
        <div class="text-2xl font-black text-purple-900">✨ 생성형 AI</div>
        <p class="text-[16px] text-gray-700 mt-2">엄청난 양의 글·그림·코드를 배워 <b>새로운 결과물을 만들어</b> 내요.</p>
        <div class="mt-3 p-3 bg-white rounded-xl text-[15px]">🖌️ "고양이 그려 줘" → <b>세상에 없던 새 그림</b></div>
        <p class="text-[14px] text-gray-500 mt-2">예: 제미나이, 챗GPT, 그림 생성 AI</p>
      </div>
    </div>
    <div class="p-3 bg-[#0f2b1d] text-white rounded-xl text-[15px] flex items-center gap-4">
      <b class="text-amber-300 whitespace-nowrap">원리 한 줄</b>
      <span>"메리 크리스마스 앤 해피 ___" → <b class="text-amber-200">뉴 이어</b>(가장 그럴듯함) · 홀리데이 · 산타 … 다음에 올 말을 <b>예측해서 하나씩 이어 붙이기</b>를 반복하면 글도, 코드도 만들어져요.</span>
    </div>
  `),

  S("history", 1, "생성형 AI → 바이브 코딩", `
    ${head("챗GPT는 2022년에 나왔는데, 바이브 코딩은 왜 이제야?", "개념 ⑤ · 3분", "purple")}
    <div class="my-auto space-y-4">
      <div class="grid grid-cols-4 gap-2 text-[14px]">
        <div class="p-3 rounded-xl bg-white border"><b class="text-purple-800">2022.11</b><br>챗GPT 등장. 코드 조각은 쓰지만 자주 틀리고, 사람이 복사해서 직접 실행·수정</div>
        <div class="p-3 rounded-xl bg-white border"><b class="text-purple-800">2023~2024</b><br>코딩 실력이 쑥쑥. 한 번에 다룰 수 있는 글(코드) 길이도 크게 늘어남</div>
        <div class="p-3 rounded-xl bg-white border"><b class="text-purple-800">2024~2025</b><br>만든 코드를 <b>옆 화면에서 바로 실행</b>해 보여 주는 기능 (제미나이 Canvas 등)</div>
        <div class="p-3 rounded-xl bg-amber-50 border-2 border-amber-400"><b class="text-rose-700">2025</b><br>2월, AI 연구자 카파시가 '바이브 코딩'이라 이름 붙임 → 11월 콜린스 사전 '올해의 단어'</div>
      </div>
      <div class="grid grid-cols-2 gap-4">
        ${box("🤖 생성형 AI", "질문하면 <b>글·그림·코드 같은 결과물</b>을 만들어 줘요.", "bg-white border-gray-200")}
        ${box("🎬 바이브 코딩", "생성형 AI로 <b>실제로 작동하는 프로그램</b>을 만들고, 실행 결과를 보며 <b>대화로 고쳐 가는</b> 개발 방식. 나는 감독·기획자·테스터!", "bg-rose-50 border-rose-300")}
      </div>
    </div>
    ${foot("① 틀리지 않는 코드 ② 긴 코드 기억 ③ 바로 보는 미리보기 ④ 오류 스스로 고치기 — 이 조건이 갖춰지는 데 몇 년이 걸렸어요.")}
  `),

  S("prompt", 1, "프롬프트: 질문 vs 설계도", `
    ${head("프롬프트 작성법: 그냥 질문 vs 바이브 코딩", "비교 · 2분", "purple")}
    <div class="grid grid-cols-2 gap-4 my-auto text-[15px]">
      <div class="p-4 bg-white rounded-2xl border-2 border-gray-300">
        <div class="font-black text-gray-800 text-lg mb-1">💬 생성형 AI에게 질문할 때</div>
        <p class="text-gray-600">역할 · 주제 · 형식 · 분량을 알려 주면 좋아요.</p>
        <div class="mt-2 p-2 bg-gray-50 rounded font-mono">"중학생 눈높이로 크리스마스의 유래를 3줄로 설명해 줘."</div>
        <p class="mt-2 text-gray-500 text-[14px]">결과: 글 한 편 (읽고 끝)</p>
      </div>
      <div class="p-4 bg-emerald-50 rounded-2xl border-2 border-emerald-400">
        <div class="font-black text-emerald-900 text-lg mb-1">🛠️ 바이브 코딩할 때 = 설계도</div>
        <p class="text-gray-600">화면 · 조작 · 규칙(점수) · 끝나는 조건 · 디자인</p>
        <div data-copy class="mt-2 p-2 bg-white rounded font-mono text-[14px]">"스페이스바로 점프해서 굴뚝을 피하는 루돌프 게임을 HTML 파일 하나로 만들어줘. 피할 때마다 10점, 부딪히면 게임 끝과 다시하기 버튼. 밤하늘 배경에 눈이 내리게."</div>
        <p class="mt-2 text-gray-500 text-[14px]">결과: 작동하는 프로그램 → 써 보고 다시 대화</p>
      </div>
    </div>
    <div class="grid grid-cols-3 gap-2 text-[14px] font-bold text-center">
      <div class="p-2 bg-amber-100 rounded-lg text-amber-900">① "HTML 파일 하나로" 꼭 말하기</div>
      <div class="p-2 bg-amber-100 rounded-lg text-amber-900">② 고칠 때는 한 번에 하나씩</div>
      <div class="p-2 bg-amber-100 rounded-lg text-amber-900">③ 어디가 어떻게 이상한지 콕 집기</div>
    </div>
  `),

  quizSlide("quiz2", 1, "확인 퀴즈 ②: 코드와 AI", "⏱️ 2분", [
    { id: "q2a", q: "버튼 색을 빨간색으로 바꾸려면 어느 언어를 고칠까?", c: ["HTML", "CSS", "JavaScript", "URL"], a: 1, why: "색·크기 같은 디자인은 CSS가 맡아요." },
    { id: "q2b", q: "클리커에서 const PLUS = 1 을 10으로 바꾸면?", c: ["버튼 색이 바뀐다", "제목이 바뀐다", "한 번에 10씩 오른다", "그림이 바뀐다"], a: 2, why: "PLUS는 JavaScript의 규칙(한 번에 올라가는 수)이에요." },
    { id: "q2c", q: "생성형 AI가 글이나 코드를 만드는 원리에 가장 가까운 것은?", c: ["검색 결과를 그대로 복사", "다음에 올 말을 예측해 이어 붙이기", "미리 써 둔 정답 중 고르기", "사람이 몰래 대신 쓰기"], a: 1, why: "다음에 올 가장 그럴듯한 말을 예측하는 일을 반복해요." },
    { id: "q2d", q: "바이브 코딩용 프롬프트로 가장 좋은 것은?", c: ["게임 만들어줘", "재밌는 거", "점프로 장애물 피하고 10점씩 얻는 게임을 HTML 하나로", "코드 짜줘"], a: 2, why: "조작·규칙·형식을 구체적으로 말할수록 원하는 결과가 나와요." },
  ]),

  S("ideas", 1, "어떤 웹앱을 만들까? 아이디어 12선", `
    ${head("어떤 웹앱을 만들까? 크리스마스 아이디어 12선", "⏱️ 1분", "amber")}
    <div class="my-auto space-y-2">
      <div class="text-[14px] font-black text-rose-800">🎮 게임 웹앱</div>
      <div class="grid grid-cols-4 gap-2 text-[13px]">
      ${[
        ["🦌", "루돌프 러너", "점프로 굴뚝·눈사람 피하기, 갈수록 빨라짐"],
        ["🛷", "썰매 선물 받기", "좌우로 움직여 선물 받기, 폭탄 피하기"],
        ["⛄", "눈싸움 슈팅", "튀어나오는 엘프를 클릭해 눈덩이 명중"],
        ["🏎️", "썰매 레이싱", "좌우 키로 장애물 피하며 최고 기록 도전"],
        ["⚡", "산타 퀴즈 배틀", "두 명이 Q·P 키로 먼저 누르기 대결"],
        ["🎶", "캐롤 리듬 게임", "떨어지는 노트에 맞춰 키 누르기"],
        ["🍪", "진저브레드 방탈출", "방 안의 단서를 클릭해 비밀번호 찾기"],
        ["🤫", "마니또 추첨기", "본인 제외 랜덤 매칭, 3초 가림막"],
      ].map(([e, t, d]) => `<div class="px-3 py-2 bg-white rounded-xl border border-gray-200 shadow-sm"><span class="text-2xl">${e}</span> <b class="text-[15px] text-[#0f2b1d]">${t}</b><p class="text-gray-600">${d}</p></div>`).join("")}
      </div>
      <div class="text-[14px] font-black text-emerald-800 pt-1">🎁 생활·기록 웹앱</div>
      <div class="grid grid-cols-4 gap-2 text-[13px]">
      ${[
        ["🎁", "마니또 선물 추천기", "예산·취향을 고르면 선물 3개 추천"],
        ["📅", "연말 버킷리스트", "할 일을 적고 체크하면 진행률이 차오름"],
        ["💌", "올해 감사 상자", "감사한 일을 카드로 넣고 하나씩 열어 보기"],
        ["📸", "크리스마스 폴라로이드", "사진에 산타 모자·눈 스티커와 문구 꾸미기"],
      ].map(([e, t, d]) => `<div class="px-3 py-2 bg-emerald-50 rounded-xl border border-emerald-200 shadow-sm"><span class="text-2xl">${e}</span> <b class="text-[15px] text-[#0f2b1d]">${t}</b><p class="text-gray-600">${d}</p></div>`).join("")}
      </div>
    </div>
    ${foot("기준은 하나: <u>친구가 30초 안에 써 보고 '오!' 할 수 있는가</u> · 오른쪽 기획서의 [예시로 채우기]에도 모두 있어요")}
  `),

  S("plan", 1, "[활동] 3분 기획", `
    ${head("[활동] 나만의 웹앱 3분 기획 → 프롬프트 완성", "⏱️ 6분", "rose")}
    <div class="grid grid-cols-5 gap-3 my-auto text-[15px]">
      ${[["1", "이름", "루돌프 굴뚝 점프"], ["2", "주인공·플레이어", "나는 루돌프"], ["3", "조작 → 결과", "스페이스바로 점프해 굴뚝 피하기"], ["4", "점수·끝", "피하면 +10점, 부딪히면 끝"], ["5", "분위기·색", "밤하늘, 눈, 반짝이 조명"]].map(([n, t, e]) => `<div class="p-3 bg-white rounded-2xl border-2 border-amber-300 text-center"><div class="w-8 h-8 mx-auto rounded-full bg-rose-700 text-white font-black flex items-center justify-center">${n}</div><div class="font-black mt-2">${t}</div><div class="text-[13px] text-gray-500 mt-1">예: ${e}</div></div>`).join("")}
    </div>
    <div class="p-4 bg-[#0b2416] text-emerald-100 rounded-2xl border-2 border-[#d4af37] text-[15px] font-mono">"<b class="text-amber-300">[주인공]</b>이(가) 나오는 <b class="text-amber-300">[이름]</b> 게임을 HTML 파일 하나로 만들어줘. <b class="text-amber-300">[조작 → 결과]</b>. <b class="text-amber-300">[점수·끝]</b>. 디자인은 <b class="text-amber-300">[분위기·색]</b>으로 꾸며줘."</div>
    ${foot("오른쪽 칸 5개를 채우면 프롬프트가 자동으로 완성돼요. 다 쓰면 짝꿍에게 30초 자랑! (1교시 끝)")}
  `, { act: { type: "plan" } }),

  // ===================== 2교시 =====================
  S("p2start", 2, "2교시: 제미나이 Canvas 준비", `
    ${head("[2교시] 제미나이 Canvas 준비하기", "⏱️ 4분", "blue")}
    <div class="grid grid-cols-3 gap-3 my-auto text-[15px]">
      ${box("STEP 1. 접속", "<b>gemini.google.com</b> 접속 → 학교 구글 계정으로 로그인", "bg-white border-blue-200")}
      ${box("STEP 2. 도구 선택", "입력창 아래 <b>[도구 🛠️] → [Canvas]</b> 선택", "bg-white border-emerald-300")}
      ${box("STEP 3. 화면 확인", "왼쪽 = 대화, 오른쪽 = 실시간 앱 (코드 ⟷ 미리보기)", "bg-white border-amber-300")}
    </div>
    <div class="grid grid-cols-3 gap-2 text-center font-black text-[16px]">
      <div class="p-3 rounded-xl bg-emerald-800 text-white">① 만들기 (10분)</div>
      <div class="p-3 rounded-xl bg-amber-600 text-white">② 대화로 고치기 (12분)</div>
      <div class="p-3 rounded-xl bg-rose-700 text-white">③ 제출해서 집 짓기 🏠</div>
    </div>
    <div class="p-3 bg-red-50 border-2 border-red-500 rounded-xl text-[15px] text-red-900 font-bold">⚠️ 개인정보 절대 입력 금지! 내 실명, 친구 이름·전화번호, 학교명, 집 주소는 AI에도, 게임 안에도 넣지 않아요.</div>
  `),

  S("first", 2, "[활동] 첫 프롬프트로 만들기", `
    ${head("[활동 1] 첫 번째 프롬프트로 웹앱 만들기", "⏱️ 10분", "green")}
    <div class="my-auto space-y-2">
      <div class="p-4 bg-[#0b2416] text-white rounded-2xl border-2 border-[#d4af37]">
        <div class="text-amber-300 font-black mb-1">📌 기획서를 안 썼다면 이 템플릿을 복사해서 [ ]만 바꿔요</div>
        <div class="text-[13px] text-amber-200 font-bold">🎮 게임</div>
        <div data-copy class="p-2.5 bg-[#143d28] rounded-lg font-mono text-[14px] text-emerald-100">"[주인공]이 나오는 크리스마스 [게임 종류] 게임을 HTML 파일 하나로 만들어줘. [조작 방법]으로 움직이고, [점수 얻는 방법]. [끝나는 조건]이 되면 점수와 다시하기 버튼을 보여줘. 그림 파일 없이 이모지와 도형으로 그리고, 디자인은 [분위기·색]으로 꾸며줘."</div>
        <div class="text-[13px] text-amber-200 font-bold mt-2">🎁 생활·기록 웹앱</div>
        <div data-copy class="p-2.5 bg-[#143d28] rounded-lg font-mono text-[14px] text-emerald-100">"[사용자]를 위한 크리스마스 [웹앱 종류] 웹앱을 HTML 파일 하나로 만들어줘. [무엇을 입력·선택]하면 [어떤 결과]가 나오게 해줘. [추가 기능]도 넣어줘. 버튼은 크고 누르기 쉽게, 그림 파일 없이 이모지와 도형으로 꾸미고, 디자인은 [분위기·색]으로 해줘."</div>
      </div>
      <div class="grid grid-cols-2 gap-3">
        ${box("✍️ 기획서를 썼다면", "오른쪽 패널의 <b>내 프롬프트</b>를 복사해서 제미나이에 붙여 넣어요.", "bg-amber-50 border-amber-300")}
        ${box("⏳ 기다리기", "처음 만드는 데 20~40초 걸려요. 오른쪽 Canvas에 게임이 나오면 바로 해 보기!", "bg-white border-gray-200")}
      </div>
    </div>
    ${foot("💡 '그림 파일 없이 이모지와 도형으로' → 나중에 코드만 붙여도 그림이 깨지지 않아요!")}
  `, { act: { type: "prompt" } }),

  S("upgrade", 2, "[활동] 대화로 업그레이드", `
    ${head("[활동 2] AI와 대화하며 게임 업그레이드", "⏱️ 12분", "amber")}
    <div class="grid grid-cols-2 gap-2.5 my-auto text-[14px]">
      ${[
        ["🚀 시작 화면", "게임 제목과 [시작하기] 버튼이 있는 시작 화면을 만들어줘."],
        ["📈 난이도", "시간이 지날수록 장애물이 점점 빨라지게 해줘."],
        ["🏆 최고 기록", "최고 점수를 화면 오른쪽 위에 계속 보여줘."],
        ["✨ 효과", "점수를 얻을 때 화면이 반짝이고 숫자가 톡 튀어 오르게 해줘."],
        ["📱 터치", "휴대폰에서도 화면을 터치해서 조작할 수 있게 해줘."],
        ["❄️ 분위기", "배경에 눈이 내리고, 글씨와 버튼을 크게 크리스마스 색으로 꾸며줘."],
        ["🐞 오류 수정", "[시작하기] 버튼을 눌러도 아무 반응이 없어. 원인을 찾아서 고쳐줘."],
        ["🎮 밸런스", "너무 어려워. 처음 10초는 장애물을 천천히, 적게 나오게 해줘."],
      ].map(([t, p]) => `<div class="p-2.5 bg-white rounded-xl border border-gray-200"><strong class="text-[#0f2b1d]">${t}</strong><div data-copy class="font-mono mt-1 text-gray-800">"${p}"</div></div>`).join("")}
    </div>
    ${foot("한 번에 하나씩! '어디의 무엇이 어떻게' 이상한지 콕 집어 말할수록 잘 고쳐져요.")}
  `),

  S("submit", 2, "[활동] 코드 붙여서 제출", `
    ${head("[활동 3] 코드 복사해서 우리 반 마을에 집 짓기", "⏱️ 8분", "rose")}
    <div class="grid grid-cols-4 gap-3 my-auto text-[15px]">
      ${box("1. 코드 보기", "Canvas 오른쪽 위에서 <b>[코드]</b> 탭을 눌러요.", "bg-white border-gray-200")}
      ${box("2. 전부 복사", "<b>복사 버튼</b>을 누르거나, 코드를 클릭하고 <b>Ctrl+A → Ctrl+C</b>", "bg-white border-gray-200")}
      ${box("3. 붙이고 확인", "오른쪽 패널에 <b>Ctrl+V</b> → <b>[미리보기]</b>로 잘 되는지 확인", "bg-white border-gray-200")}
      ${box("4. 집 짓기", "게임 이름·집 모양을 고르고 <b>[마을에 집 짓기]</b>!", "bg-rose-50 border-rose-300")}
    </div>
    <div class="p-3 bg-amber-50 rounded-xl border border-amber-300 text-[14px] flex items-center gap-3">
      <b class="whitespace-nowrap text-amber-900">미리보기가 하얗게 나오면 →</b>
      <span data-copy class="font-mono flex-1">"외부 파일 없이 CSS와 JavaScript를 모두 넣은 HTML 파일 하나의 전체 코드로 다시 보여줘."</span>
    </div>
    ${foot("학생 계정은 공유 링크가 안 만들어져서 코드를 직접 붙여요. 고친 뒤 다시 제출하면 덮어써져요!")}
  `, { act: { type: "build" } }),

  S("village", 2, "우리 반 마을 탐방", `
    ${head("🏘️ 우리 반 산타 마을 탐방", "⏱️ 6분", "rose")}
    <div class="grid grid-cols-2 gap-4 my-auto">
      <div class="p-5 rounded-2xl bg-[#0f2b1d] text-white">
        <div class="text-amber-300 font-black text-xl mb-2">🎉 관람객 미션</div>
        <div class="space-y-2 text-[16px]">
          <div>✅ 친구 집 <b>3곳</b> 이상 방문해서 직접 플레이</div>
          <div>✅ 재밌었던 집에 <b>❤️ 좋아요</b> + <b>💬 리뷰</b>(좋았던 점·아쉬운 점) 남기기</div>
          <div>✅ 내 옆 친구에게 "이거 어떻게 만들었어?" 물어보기</div>
        </div>
      </div>
      <div class="space-y-3">
        ${box("🔗 집을 누르면?", "친구의 웹페이지가 <b>새 탭</b>에서 열려요. 주소창의 <span class='font-mono'>app.html?c=…&n=…</span>를 확인해 보세요. 집 한 채 = 웹페이지 한 장!", "bg-white border-gray-200")}
        ${box("🏗️ 아직 공사 중?", "지금 제출해도 바로 마을에 집이 생겨요. 수정해서 다시 제출해도 OK!", "bg-amber-50 border-amber-300")}
      </div>
    </div>
    ${foot("웹페이지(집)들이 모여 웹사이트(마을)가 됐어요. 오늘 우리는 웹사이트를 함께 만든 거예요!")}
  `, { act: { type: "village" } }),

  { id: "end", part: 2, title: "마무리", html: `
  <div class="h-full flex flex-col justify-between p-10 text-center">
    <div class="inline-flex mx-auto items-center gap-1.5 px-5 py-1.5 rounded-full bg-emerald-900 text-amber-300 text-sm font-bold">프로젝트 성공 완료 · 축하합니다!</div>
    <div class="my-auto space-y-5 max-w-3xl mx-auto">
      <h2 class="text-[38px] font-black text-[#0f2b1d] leading-snug">"코드를 외우는 것보다 중요한 건<br><span class="text-rose-700">무엇을 만들지 상상하고, 말로 설명하는 힘</span>입니다."</h2>
      <p class="text-lg text-gray-700">AI는 나를 대신하는 존재가 아니라, 내 상상력을 현실로 만들어 주는 든든한 팀원이에요.</p>
      <div class="p-5 bg-[#0f2b1d] text-white rounded-2xl border border-amber-400">
        <div class="text-2xl font-black text-amber-300">🎄 Merry Christmas & Happy Coding! 🎅</div>
        <div class="text-base text-emerald-100 mt-1">우리 반 마을 주소는 방학에도 열려 있어요. 가족에게도 보여 주세요!</div>
      </div>
    </div>
    <div><button data-confetti class="px-8 py-3 bg-rose-700 hover:bg-rose-800 text-white font-black text-lg rounded-xl shadow-lg">🎉 축하 폭죽 터뜨리기!</button></div>
  </div>`, act: { type: "review" }, mount: (root) => { const b = root.querySelector("[data-confetti]"); if (b) b.onclick = () => window.confetti?.({ particleCount: 150, spread: 80, origin: { y: 0.6 } }); } },

  quizSlide("quiz3", 2, "마무리 퀴즈 ③", "⏱️ 2분", [
    { id: "q3a", q: "우리 반 마을(웹사이트)과 친구의 집(app.html?…)의 관계는?", c: ["둘 다 브라우저", "웹사이트 안의 웹페이지", "둘 다 인터넷 선", "앱스토어 앱"], a: 1, why: "여러 웹페이지가 묶여 하나의 웹사이트가 돼요." },
    { id: "q3b", q: "Canvas 미리보기가 하얗게 나올 때 가장 좋은 대처는?", c: ["컴퓨터 끄기", "구체적으로 무엇이 안 되는지 AI에게 말하기", "아무 말 없이 기다리기", "다른 친구 코드 복사"], a: 1, why: "증상을 콕 집어 말하면 AI가 원인을 찾아 고쳐요." },
    { id: "q3c", q: "바이브 코딩에서 사람이 맡는 가장 중요한 역할은?", c: ["코드 한 줄씩 타자 치기", "아이디어 설계와 결과 확인", "컴퓨터 조립", "아무것도 안 하기"], a: 1, why: "사람은 감독! 무엇을 만들지 정하고 써 보며 고칠 점을 찾아요." },
  ]),
];

export const slideIndex = (id) => SLIDES.findIndex((s) => s.id === id);
