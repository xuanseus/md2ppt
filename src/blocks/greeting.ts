/** These parts supply the actual download and the highlighted walkthrough.
 * User-provided headings are always plain text, including in the JS literal. */
export function greetingPage(first: string, second: string) {
  const safe = (s: string) => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const markup = `<main>
  <div class="mark" aria-hidden="true">&lt;/&gt;</div>
  <h1 id="title" aria-live="polite">${safe(first)}</h1>
  <button id="toggle">切换语言</button>
</main>`
  const css = `body {
  margin: 0; min-height: 100vh;
  display: grid; place-items: center; text-align: center;
  font: clamp(18px, 3vw, 36px) sans-serif; color: #251f1b;
  background: radial-gradient(#c6783733 1px, transparent 2px)
              0 0 / 20px 20px #fff7eb;
}
main { max-width: 90vw; overflow-wrap: anywhere; }
.mark { font: bold 1.2em monospace; color: #e1500a; }
button {
  font: inherit; padding: .65em 1.4em; cursor: pointer;
  background: #241e19; color: white; border: 0; border-radius: 2em;
}`
  const js = `const title = document.querySelector('#title')
const button = document.querySelector('#toggle')
let next = ${JSON.stringify(second).replaceAll('<','\\u003c')}

button.onclick = () => {
  const current = title.textContent
  title.textContent = next
  next = current
}`
  const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>我的第一个网页</title>
<style>
${css}
</style>
</head>
<body>
${markup}
<script>
${js}
</script>
</body>
</html>`
  return {
    html,
    parts: [
      { name: 'HTML 结构', lang:'html', code: markup },
      { name: 'CSS 样式', lang:'css', code: css },
      { name: 'JS 交互', lang:'javascript', code: js },
    ],
  }
}
