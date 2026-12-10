// 공통 도우미: 요소 만들기, 알림, 복사, 슬라이드 크기 맞추기, 눈 내리기, 학생 코드 실행 틀
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === "class") e.className = v;
    else if (k === "html") e.innerHTML = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k in e && typeof v !== "string") e[k] = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : String(k));
  return e;
}

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let toastT;
export function toast(msg, ms = 2200) {
  let t = $("#toast");
  if (!t) { t = el("div", { id: "toast", class: "toast" }); document.body.append(t); }
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), ms);
}

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const ta = el("textarea", { style: "position:fixed;opacity:0" }); ta.value = text;
    document.body.append(ta); ta.select(); document.execCommand("copy"); ta.remove();
  }
  toast("📋 복사했어요! 제미나이에 붙여 넣어요 (Ctrl+V)");
}

export function errMsg(e) {
  const c = e?.code || "";
  if (c.includes("permission-denied")) return "지금은 저장할 수 없어요. (제출이 마감됐거나 반·번호를 다시 확인해 주세요)";
  if (c.includes("unavailable")) return "인터넷 연결이 불안정해요. 잠시 뒤 다시 눌러 주세요.";
  return "문제가 생겼어요: " + (e?.message || e);
}

// ---- 슬라이드: 1152×648 크기로 만들고 상자에 맞춰 축소합니다 ----
export const SW = 1152, SH = 648;
export function makeStage(box) {
  box.classList.add("stage");
  box.querySelectorAll(".stage-root").forEach((r) => r.remove()); // 이전에 만든 슬라이드 층이 남지 않게
  const root = el("div", { class: "stage-root" });
  box.append(root);
  const fit = () => { const s = box.clientWidth / SW; root.style.transform = `scale(${s})`; };
  new ResizeObserver(fit).observe(box);
  fit();
  return root;
}

// 슬라이드 HTML을 넣고, data-copy 칸마다 복사 버튼을 붙입니다.
export function renderSlide(root, slide, ctx = {}) {
  root.innerHTML = `<div class="slide-in h-full">${slide.html}</div>`;
  for (const box of $$("[data-copy]", root)) {
    const text = box.textContent.trim().replace(/^"|"$/g, "");
    const b = el("button", { class: "copy-btn", onclick: (e) => { e.stopPropagation(); copyText(text); } }, "📋 복사");
    box.classList.add("copy-box");
    box.append(b);
  }
  slide.mount?.(root, ctx);
}

// ---- 학생 코드 실행: sandbox iframe (같은 출처 아님 → 우리 사이트 로그인·데이터에 접근 못 함) ----
export const SANDBOX = "allow-scripts allow-forms allow-modals allow-pointer-lock allow-downloads";
// sandbox 안에서는 localStorage가 막혀 '최고 점수 저장' 같은 코드가 멈추므로, 임시 저장소로 바꿔 줍니다.
const SHIM = `<script>(function(){try{window.localStorage.getItem("x")}catch(e){var m={},s={getItem:function(k){return k in m?m[k]:null},setItem:function(k,v){m[k]=String(v)},removeItem:function(k){delete m[k]},clear:function(){m={}},key:function(i){return Object.keys(m)[i]||null},get length(){return Object.keys(m).length}};try{Object.defineProperty(window,"localStorage",{value:s,configurable:true});Object.defineProperty(window,"sessionStorage",{value:s,configurable:true})}catch(_){}}try{document.cookie}catch(e){var ck="";try{Object.defineProperty(document,"cookie",{get:function(){return ck},set:function(v){ck=String(v).split(";")[0]},configurable:true})}catch(_){}}})();<\/script>`;
// 제미나이 Canvas가 HTML 대신 React(JSX) 코드를 줄 때가 많습니다. 그런 코드는 브라우저에서 바로 돌도록 감싸 줍니다.
export function isReact(code) {
  code = String(code || "");
  return !/<!doctype|<html[\s>]|<body[\s>]/i.test(code)
    && (/from\s+['"]react['"]/.test(code) || /export\s+default\s/.test(code) || /\buse(State|Effect|Ref)\s*\(/.test(code));
}
function reactWrap(code) {
  const R = "https://esm.sh/react@18.3.1";
  let name = "App";
  let c = code
    .replace(/^\s*import\s+['"][^'"]+\.css['"];?\s*$/gm, "")
    .replace(/from\s+['"]react['"]/g, `from "${R}"`)
    .replace(/from\s+['"]react-dom\/client['"]/g, `from "https://esm.sh/react-dom@18.3.1/client?deps=react@18.3.1"`)
    .replace(/from\s+['"]react-dom['"]/g, `from "https://esm.sh/react-dom@18.3.1?deps=react@18.3.1"`)
    .replace(/from\s+['"]([^'".\/][^'"]*)['"]/g, (m, p) => p.startsWith("https://") ? m : `from "https://esm.sh/${p}?deps=react@18.3.1"`);
  c = c.replace(/export\s+default\s+function\s+([A-Za-z_$][\w$]*)/, (m, n) => { name = n; return "function " + n; })
    .replace(/export\s+default\s+function\s*\(/, () => { name = "App"; return "function App("; })
    .replace(/export\s+default\s+class\s+([A-Za-z_$][\w$]*)/, (m, n) => { name = n; return "class " + n; })
    .replace(/export\s+default\s+([A-Za-z_$][\w$]*)\s*;?/, (m, n) => { name = n; return ""; });
  if (!/import\s+React\b/.test(c)) c = `import React from "${R}";\n` + c;
  const boot = `\nimport { createRoot as __cr } from "https://esm.sh/react-dom@18.3.1/client?deps=react@18.3.1";\n__cr(document.getElementById("root")).render(React.createElement(${name}));`;
  const body = (c + boot).replace(/<\/script/gi, "<\\/script");
  return `<!DOCTYPE html><html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><script src="https://cdn.tailwindcss.com"><\/script><script src="https://unpkg.com/@babel/standalone@7.26.4/babel.min.js"><\/script></head><body><div id="root"></div><script type="text/babel" data-type="module" data-presets="react">${body}<\/script></body></html>`;
}

export function prepCode(code) {
  code = String(code || "");
  if (isReact(code)) code = reactWrap(code);
  // srcdoc 문서는 부모 페이지 주소를 기준으로 상대 경로(img/gift.svg)를 찾습니다.
  const add = SHIM;
  if (/<head(\s[^>]*)?>/i.test(code)) return code.replace(/<head(\s[^>]*)?>/i, (m) => m + add);
  if (/<html[^>]*>/i.test(code)) return code.replace(/<html[^>]*>/i, (m) => m + add);
  return add + code;
}
export function codeFrame(code, cls = "run-frame", focus = false) {
  const f = el("iframe", { class: cls, sandbox: SANDBOX, title: "웹앱 미리보기", allow: "fullscreen; autoplay" });
  f.srcdoc = prepCode(code);
  // 게임은 키보드 입력을 받아야 하므로, 화면이 뜨면 미리보기에 바로 초점을 줍니다.
  if (focus) f.addEventListener("load", () => { try { f.focus(); f.contentWindow?.focus(); } catch {} });
  f.addEventListener("mouseenter", () => { if (document.activeElement?.tagName !== "TEXTAREA" && document.activeElement?.tagName !== "INPUT") f.focus(); });
  return f;
}

// 제미나이 답변을 통째로 붙여도 코드만 골라냅니다 (```html ... ``` 감싸기 제거).
export function cleanCode(raw) {
  let s = String(raw || "").trim();
  const m = s.match(/```(?:html)?\s*([\s\S]*?)```/i);
  if (m && /<\w/.test(m[1])) s = m[1].trim();
  return s;
}

// ---- 눈 내리는 배경 ----
export function snow(canvas, n = 40) {
  const ctx = canvas.getContext("2d");
  let w, h;
  const size = () => { w = canvas.width = innerWidth; h = canvas.height = innerHeight; };
  size(); addEventListener("resize", size);
  const f = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 3 + 1, s: Math.random() * 0.6 + 0.5 }));
  (function draw() {
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.beginPath();
    for (const p of f) { ctx.moveTo(p.x, p.y); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); p.y += p.s; if (p.y > h) { p.y = 0; p.x = Math.random() * w; } }
    ctx.fill(); requestAnimationFrame(draw);
  })();
}

export function confetti() { window.confetti?.({ particleCount: 150, spread: 80, origin: { y: 0.6 } }); }

export const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
