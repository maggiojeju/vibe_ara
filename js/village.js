// 우리 반 산타 마을: 제출한 학생의 집에 불이 켜지고, 누르면 그 학생의 웹페이지(app.html)가 열립니다.
import { anon, onSnapshot, getCountFromServer, subCol, likeCol } from "./fb.js";
import { HOUSES, CLS_RE, classInfo } from "./config.js";
import { $, el, snow } from "./ui.js";

snow($("#snow"), 70);
const cls = (new URLSearchParams(location.search).get("c") || "").toUpperCase();
const COLORS = ["#e53935", "#43a047", "#1e88e5", "#fb8c00", "#8e24aa", "#00897b", "#f4511e", "#3949ab", "#c0ca33", "#d81b60"];
const DECOR = ["🌲", "⛄", "🎄", "🌲", "🦌", "🌲", "🎁", "🌲"];
let subs = {}, likes = {};

async function main() {
  if (!CLS_RE.test(cls)) { $("#town").append(el("p", { class: "msg" }, "주소 끝에 ?c=3-A 처럼 반을 붙여 주세요.")); return; }
  $("#vtitle").textContent = `🎅 ${classInfo(cls).name} 산타 마을`;
  document.title = `🏘️ ${classInfo(cls).name} 산타 마을`;
  await anon();
  onSnapshot(subCol(cls), (qs) => {
    subs = Object.fromEntries(qs.docs.map((d) => [String(d.id), d.data()]));
    draw();
    loadLikes();
  }, (e) => { $("#town").innerHTML = ""; $("#town").append(el("p", { class: "msg" }, "마을을 불러오지 못했어요: " + (e.code || e.message))); });
  $("#refresh").onclick = loadLikes;
}

async function loadLikes() {
  await Promise.all(Object.keys(subs).map(async (no) => {
    try { likes[no] = (await getCountFromServer(likeCol(cls, no))).data().count; } catch { }
  }));
  draw();
}

function draw() {
  const nos = Object.keys(subs).map(Number);
  const n = Math.max(HOUSES, ...nos, 0);
  const town = $("#town");
  town.innerHTML = "";
  $("#vcount").textContent = `🏠 완공 ${nos.length}채 / ${n}채`;
  for (let i = 1; i <= n; i++) {
    const d = subs[String(i)], color = COLORS[i % COLORS.length];
    const house = el(d ? "a" : "div", {
      class: "house" + (d ? " lit" : " wip"),
      href: d ? `app.html?c=${encodeURIComponent(cls)}&n=${i}` : null, target: d ? "_blank" : null,
      style: `--c:${color};--d:${(i % 5) * 0.15}s;--y:${[0, 14, 4, 18, 8][i % 5]}px`,
      title: d ? `${d.title} — ${d.desc || ""}` : "아직 공사 중",
    },
      el("div", { class: "roof" }),
      el("div", { class: "body" },
        el("div", { class: "sign" }, d ? d.icon || "🏠" : "🚧"),
        el("div", { class: "door" }), el("div", { class: "win" }),
        el("div", { class: "plate" }, `${i}`)),
      el("div", { class: "label" }, d ? el("b", {}, d.title) : el("span", {}, "공사 중"), d && likes[i] ? el("span", { class: "hearts" }, `❤️ ${likes[i]}`) : null),
    );
    town.append(house);
    if (i % 6 === 3) town.append(el("div", { class: "decor" }, DECOR[i % DECOR.length]));
  }
}

main();
