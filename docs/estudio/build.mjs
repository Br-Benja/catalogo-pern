// Generador de PDFs largos con el diseño institucional.
// El contenido fluye y un script lo reparte en páginas con marco, logos y número.
// Uso: node build.mjs <cuerpo.html> <salida.pdf> "<titulo>"
import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
import { fileURLToPath, pathToFileURL } from "url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const [, , bodyFile, outName, titulo = "Documento"] = process.argv;

const j1 = fs.readFileSync(path.join(dir, "../entregable_j1/entregable_j1.html"), "utf8");
const css = j1.slice(j1.indexOf("<style>") + 7, j1.indexOf("</style>"));

const extra = `
  .content{ overflow:hidden; }
  .content > *:first-child{ margin-top:0 !important; }
  h1{ font-size:15pt; } h2{ font-size:12.5pt; } h3{ font-size:11pt; color:var(--cafe); margin:10px 0 5px; }
  p, li{ font-size:10.5pt; }
  .fig{ display:block; max-width:100%; border:1px solid #222; margin:4px auto; background:#fff; }
  .figs{ display:flex; gap:10px; } .figs > div{ flex:1; }
  .note{ border:1px solid #2E74B5; border-left:5px solid #2E74B5; background:#f2f7fc; padding:6px 10px; margin:4px 0 8px; font-size:10pt; }
  .warn{ border:1px solid #c00000; border-left:5px solid #c00000; background:#fff5f5; padding:6px 10px; margin:4px 0 8px; font-size:10pt; }
  .tip{ border:1px solid #538135; border-left:5px solid #538135; background:#f3f9ee; padding:6px 10px; margin:4px 0 8px; font-size:10pt; }
  .note p,.warn p,.tip p{ margin:0 0 4px; font-size:10pt; }
  .q{ border:1px solid #bfbfbf; background:#fff; margin:0 0 6px; padding:5px 9px; }
  .q b.p{ color:var(--azul); display:block; font-size:10.5pt; margin-bottom:2px; }
  .q span{ font-size:10pt; line-height:1.35; display:block; text-align:justify; }
  .tree{ font-family:Consolas,"Courier New",monospace; font-size:8.6pt; line-height:1.32; background:#fbfbfb; border:1px solid #222; padding:7px 9px; white-space:pre; margin:4px 0 8px; }
  pre{ font-size:8.2pt; }
  table{ font-size:9.4pt; }
  .tag{ display:inline-block; border-radius:9px; padding:0 7px; font-size:8.6pt; font-weight:700; color:#fff; }
  .who{ background:#eef4fb; border-left:4px solid var(--azul); padding:4px 10px; margin:0 0 8px; font-size:10.5pt; }
  .toc li{ font-size:10.5pt; margin-bottom:2px; }
`;

const chromeHTML = `
  <img class="wm" src="assets/marca_agua.png" alt="">
  <img class="logo-l" src="assets/logo_tecnm.png" alt="">
  <img class="logo-r" src="assets/logo_itc.png" alt="">
  <div class="foot">AGOSTO-DICIEMBRE 2026.</div>`;

const script = `
<script>
window.addEventListener("load", function(){
  const src = document.getElementById('flujo');
  const blocks = Array.from(src.children);
  src.remove();
  let n = document.querySelectorAll('section.page').length;
  let page, box;
  const nueva = () => {
    n++;
    page = document.createElement('section'); page.className='page';
    page.innerHTML = ${JSON.stringify(chromeHTML)} + '<div class="pnum">'+n+'</div><div class="content"></div>';
    document.body.appendChild(page);
    box = page.querySelector('.content');
  };
  const desborda = () => box.scrollHeight > box.clientHeight + 1;
  nueva();
  for (const b of blocks) {
    if (b.classList && b.classList.contains('salto')) { if (box.children.length) nueva(); continue; }
    box.appendChild(b);
    if (desborda()) {
      box.removeChild(b);
      // si la página terminó en un título, el título se va con el bloque
      const arrastre = [];
      while (box.lastElementChild && /^H[1-3]$/.test(box.lastElementChild.tagName)) arrastre.unshift(box.removeChild(box.lastElementChild));
      if (box.children.length || arrastre.length) nueva();
      arrastre.forEach(a => box.appendChild(a));
      box.appendChild(b);
      // tabla demasiado larga: se parte por filas
      if (desborda() && b.tagName === 'TABLE') {
        const head = b.querySelector('tr');
        const rows = Array.from(b.querySelectorAll('tr')).slice(1);
        rows.forEach(r => r.remove());
        let t = b;
        for (const r of rows) {
          t.appendChild(r);
          if (desborda()) { t.removeChild(r); nueva(); t = b.cloneNode(false); t.appendChild(head.cloneNode(true)); t.appendChild(r); box.appendChild(t); }
        }
      }
    }
  }
  document.body.setAttribute('data-listo','1');
});
</script>`;

let body = fs.readFileSync(path.join(dir, bodyFile), "utf8");
body = body.replace(/(<img class="fig"[^>]*>)\s*(<p class="cap">[\s\S]*?<\/p>)/g, '<figure style="margin:4px 0 8px">$1$2</figure>');
const [portada, flujo] = body.split("<!-- FLUJO -->");
const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${titulo}</title>
<style>${css}${extra}</style></head><body>
${portada.replace(/<section class="page( cover-page)?">/g, `<section class="page">${chromeHTML}`)}
<div id="flujo">${flujo}</div>
${script}
</body></html>`;

const out = path.join(dir, bodyFile.replace(/\.html$/, ".out.html"));
fs.writeFileSync(out, html);
const pdf = path.resolve(dir, "../..", outName);
execFileSync("C:/Program Files/Google/Chrome/Application/chrome.exe", [
  "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=15000",
  `--print-to-pdf=${pdf}`, pathToFileURL(out).href,
], { stdio: "ignore" });
console.log("OK →", pdf);
