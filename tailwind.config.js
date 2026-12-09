// 슬라이드 글이나 디자인(클래스)을 고친 뒤 css/tw.css 를 다시 만들 때:
//   npx tailwindcss@3 -o css/tw.css --minify
module.exports = { content: ["./*.html", "./js/**/*.js"], theme: { extend: {} }, plugins: [] };
