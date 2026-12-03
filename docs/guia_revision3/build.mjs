// Arma entrega2.html con el mismo diseño del entregable 1 y lo convierte a PDF con Chrome.
// Uso: node build.mjs   (desde docs/entrega2)
import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
import { fileURLToPath, pathToFileURL } from "url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const estado = {};

// CSS del entregable 1 (desde <head> hasta antes de </style>)
const j1 = fs.readFileSync(path.join(dir, "../entregable_j1/entregable_j1.html"), "utf8");
const head = j1.slice(0, j1.indexOf("</style>")).replace(/<title>.*<\/title>/, "<title>Guía de revisión de PR</title>");

const extraCss = `
  /* Recortes de capturas de Postman: región x 360-1410 px de una captura de 1456x819 */
  .crop{ position:relative; overflow:hidden; border:1px solid #222; margin:4px 0 4px; background:#1e1e1e; }
  .crop img{ position:absolute; width:138.667%; left:-34.286%; }
  .crop-tall{ aspect-ratio:1050/565; } .crop-tall img{ top:-15.04%; }
  .crop-short{ aspect-ratio:1050/515; } .crop-short img{ top:-16.50%; }
  .content ol li, .content ul li{ font-size:10.5pt; }
  .ann{ position:relative; margin:6px 0 4px; }
  .clip{ position:relative; overflow:hidden; border:1px solid #222; background:#0d1117; }
  .clip img{ position:absolute; left:0; top:0; width:100%; }
  .mk{ position:absolute; border:3px solid #e01e1e; border-radius:6px; box-shadow:0 0 0 2px rgba(255,255,255,.55); }
  .num{ position:absolute; width:22px; height:22px; border-radius:50%; background:#e01e1e; color:#fff; font:700 10.5pt Arial, sans-serif; text-align:center; line-height:22px; box-shadow:0 0 0 2px #fff; }
  .paso{ display:inline-flex; align-items:center; justify-content:center; background:var(--azul); color:#fff; border-radius:50%; width:28px; height:28px; margin-right:8px; font-size:13pt; vertical-align:middle; }
  .warn{ border:1px solid #c00000; border-left:5px solid #c00000; background:#fff5f5; padding:8px 12px; margin:4px 0 8px; }
  .warn p{ margin:0 0 6px; }
`;

const chrome = (inner, n, kind) => `
<section class="page">
  <img class="wm" src="assets/marca_agua.png" alt="">
  <img class="logo-l" src="assets/logo_tecnm.png" alt="TecNM">
  <img class="logo-r" src="assets/logo_itc.png" alt="ITC">
  ${inner}
  ${kind === "normal" ? `<div class="pnum">${n}</div>` : ""}
  <div class="foot">AGOSTO-DICIEMBRE 2026.</div>
</section>`;

let body = fs.readFileSync(path.join(dir, process.env.BODY || "body.html"), "utf8");
for (const [k, v] of Object.entries(estado)) body = body.replaceAll(`{{${k}}}`, v);

let n = 0;
body = body.replace(/<section class="page( cover-page| sep-page)?">([\s\S]*?)<\/section>/g, (_m, kind, inner) => {
  n += 1;
  return chrome(inner, n, kind ? "special" : "normal");
});

const html = `${head}${extraCss}</style>\n</head>\n<body>\n${body}\n</body>\n</html>\n`;
const out = path.join(dir, "guia.html");
fs.writeFileSync(out, html);

const pdf = path.resolve(dir, "../..", process.env.OUT || "Guia_Revision.pdf");
const chromeExe = "C:/Program Files/Google/Chrome/Application/chrome.exe";
execFileSync(chromeExe, [
  "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=8000",
  `--print-to-pdf=${pdf}`, pathToFileURL(out).href,
], { stdio: "ignore" });
console.log(`OK ${n} páginas → ${pdf}`);
