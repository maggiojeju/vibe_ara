// 언어 맛보기 실습 시작 코드. 학생은 오른쪽 편집기에서 숫자 표시(①②③…) 부분만 바꿔 봅니다.

export const CLICKER = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<style>
  /* ===== CSS: 꾸미기 (색, 크기) ===== */
  body {
    background: darkgreen;     /* ② 배경색 */
    color: white;
    text-align: center;
    font-family: sans-serif;
  }
  h1 { color: gold; font-size: 34px; }   /* ② 제목 색 */
  #count { font-size: 60px; font-weight: bold; }
  button {
    background: crimson;       /* ② 버튼 색 */
    color: white;
    font-size: 26px;
    padding: 14px 32px;
    border: none;
    border-radius: 16px;
  }
  img { width: 110px; }
</style>
</head>
<body>
  <!-- ===== HTML: 내용 (글자, 그림) ===== -->
  <h1>산타의 선물 공장</h1>            <!-- ① 제목 글자 -->
  <img src="img/gift.svg">             <!-- ③ 그림 파일 이름 -->
  <div id="count">0</div>
  <button onclick="tap()">선물 포장하기!</button>   <!-- ① 버튼 글자 -->
  <p id="msg"></p>

  <script>
    // ===== JavaScript: 움직임 (규칙) =====
    let count = 0;
    const PLUS = 1;      // ④ 한 번 누를 때 올라가는 수
    const GOAL = 20;     // ⑤ 목표 개수

    function tap() {
      count = count + PLUS;
      document.getElementById("count").textContent = count;
      if (count >= GOAL) {
        document.getElementById("msg").textContent = "🎉 목표 달성! 산타가 고마워해요";
      }
    }
  </script>
</body>
</html>`;

export const RUNNER = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<style>
  body { margin: 0; text-align: center; font-family: sans-serif;
         background: aliceblue; }               /* ① 바깥 배경색 */
  canvas { background: white;                   /* ① 게임판 색 */
           border: 4px solid seagreen; border-radius: 12px; margin-top: 8px; max-width: 95%; }
</style>
</head>
<body>
<canvas id="game" width="600" height="220"></canvas>
<p>스페이스바를 누르거나 화면을 클릭하면 점프!</p>   <!-- ② 안내 글자 -->
<script>
// 🎛️ ===== 여기만 바꿔도 게임이 달라져요 =====
const PLAYER = "🦌";       // ③ 주인공 (🎅 ⛄ 🐧 🦖 …)
const BLOCK  = "🎁";       // ③ 장애물 (🌲 🔥 ⛄ …)
const POINT  = 1;          // ④ 점프 성공 1번에 얻는 점수
const SPEED  = 6;          // ⑤ 장애물이 오는 속도
const OVER   = "앗! 부딪혔어요. 클릭하면 다시 시작";   // ② 게임 오버 글자

// ===== 여기부터는 게임 엔진 (몰라도 괜찮아요) =====
const pen = document.getElementById("game").getContext("2d");
let y, vy, x, score, over, passed, started = false;
function reset() { y = 160; vy = 0; x = 650; score = 0; over = false; passed = false; }
function jump() {
  if (!started) return started = true;   // 첫 클릭에 시작
  if (over) return reset();          // 게임 오버면 다시 시작
  if (y >= 160) vy = -13;            // 땅에 있을 때만 점프
}
addEventListener("keydown", e => { if (e.code === "Space") { e.preventDefault(); jump(); } });
addEventListener("pointerdown", jump);

function loop() {
  if (started && !over) {
    vy = vy + 0.7;                   // 중력: 점점 아래로
    y = Math.min(160, y + vy);
    x = x - SPEED;                   // 장애물이 왼쪽으로
    if (x < 80 && x > 0 && y > 120) over = true;            // 부딪힘!
    if (!passed && x <= 0) { passed = true; score = score + POINT; }   // 뛰어넘음!
    if (x < -40) { x = 620 + Math.random() * 250; passed = false; }    // 새 장애물
  }
  pen.clearRect(0, 0, 600, 220);
  pen.textBaseline = "top";
  pen.font = "40px serif";
  pen.fillText(PLAYER, 40, y);
  pen.fillText(BLOCK, x, 160);
  pen.font = "bold 22px sans-serif";
  pen.fillText("점수 " + score, 470, 14);
  if (over) pen.fillText(OVER, 110, 90);
  if (!started) pen.fillText("클릭하거나 스페이스바를 누르면 시작!", 110, 90);
  requestAnimationFrame(loop);
}
reset();
loop();
</script>
</body>
</html>`;
