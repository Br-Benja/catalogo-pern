// Genera una guía de revisión por integrante (un PR cada uno) y la convierte a PDF.
// Uso: node make.mjs
import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
import { fileURLToPath } from "url";

const dir = path.dirname(fileURLToPath(import.meta.url));

const guias = [
  {
    out: "Guia_Revision_PR11_JuanDiego.pdf",
    nombre: "TAMAYO DE LA CRUZ JUAN DIEGO",
    corto: "Juan Diego",
    usuario: "Juan-Diego-Tamayo-de-la-Cruz",
    pr: 11,
    historia: "INV01 · Login con roles y permisos",
    rol: "REVISOR DE INV01 (LOGIN)",
    rama: "feature/INV01-login",
    resumen:
      "Login con correo y contraseña. Roles <code>admin</code> y <code>usuario</code>. El visitante solo consulta; sin sesión la API responde 401, con rol usuario 403 y el admin puede crear, editar y eliminar. 25 pruebas nuevas.",
    invitacion: false,
    filaLista: { top: 76, desc: "INV01 · Login con roles y permisos (#11)" },
    g1: { img: "g1_pr.jpg", aspect: "800/230", mk: "left:35.5%;top:80%;width:13.5%;height:11%", num: "left:48.6%;top:70%", cap: "PR #11: pestaña <b>Files changed</b> (26 archivos)." },
    g2: { img: "g2_files.jpg", aspect: "800/290", marcas: `<i class="mk" style="left:83.6%;top:87.5%;width:7%;height:8%"></i><b class="num" style="left:90.5%;top:80%">a</b>
      <i class="mk" style="left:73.4%;top:73%;width:9.8%;height:8.5%"></i><b class="num" style="left:69.8%;top:73.5%">b</b>`,
      cap: "(a) <b>Viewed</b> marca un archivo como revisado. (b) <b>Submit review</b> es el botón del paso 4." },
    checklist: [
      ["¿Las contraseñas se guardan con bcrypt y nunca en texto plano?", "<code>db/users.sql</code>, <code>seed-users.js</code>"],
      ["¿POST, PUT y DELETE pasan por <code>requireAuth</code> y <code>requireRole(\"admin\")</code>?", "<code>routes/productRoutes.js</code>"],
      ["¿La cookie es <code>httpOnly</code> y <code>sameSite</code> strict?", "<code>config/auth.js</code>"],
      ["¿Hay pruebas para 401, 403 y admin autorizado?", "<code>tests/permisos.test.js</code>"],
      ["¿No se subió ningún <code>.env</code> ni contraseña real?", "Lista de archivos"],
    ],
    comentario: "Revisado. Cumple INV01: sin sesión 401, usuario sin permiso 403 y admin autorizado. Contraseñas con bcrypt y cookie httpOnly. Pruebas pasan.",
    notaBase: "",
    video: "<b>5. Proceso de trabajo y cierre (5:00–5:45)</b>: tablero, pull requests revisados y etiquetas; al final se despiden los cuatro.",
    otro: "Leonardo revisa el PR #12 (publicación en Render).",
  },
  {
    out: "Guia_Revision_PR12_Leonardo.pdf",
    nombre: "OLVERA ÁLVAREZ LEONARDO MANUEL",
    corto: "Leonardo",
    usuario: "tu usuario de GitHub",
    pr: 12,
    historia: "HU05 · Usar el catálogo publicado (Render)",
    rol: "REVISOR DE HU05 (PUBLICACIÓN)",
    rama: "feature/HU05-publicar",
    resumen:
      "Archivos para publicar la app en Render (<code>render.yaml</code> y <code>package.json</code> de la raíz) y el README con instrucciones paso a paso para reproducir el proyecto. Son 3 archivos.",
    invitacion: true,
    filaLista: { top: 61, desc: "HU05 · Usar el catálogo publicado (#12)" },
    g1: { img: "g1_pr12.jpg", imgStyle: "top:-111%", aspect: "800/135", mk: "left:39.3%;top:61%;width:12%;height:19.5%", num: "left:51.8%;top:50%", cap: "PR #12: pestaña <b>Files changed</b> (3 archivos). Arriba dice que se integra en <code>feature/INV01-login</code>: es normal." },
    g2: { img: "g2_pr12.jpg", imgStyle: "top:-51.7%", aspect: "800/290", marcas: `<i class="mk" style="left:2.5%;top:65%;width:30%;height:29%"></i><b class="num" style="left:32.8%;top:66%">a</b>`,
      cap: "(a) Los 3 archivos del PR. Da clic en cada uno para leerlo." },
    checklist: [
      ["¿El README explica cómo clonar, configurar <code>.env</code>, preparar la base y arrancar?", "<code>README.md</code>"],
      ["¿Se explica cómo publicar en Render paso a paso?", "<code>README.md</code> (sección 7)"],
      ["¿<code>render.yaml</code> deja <code>DATABASE_URL</code> para escribirse a mano (no está en el archivo)?", "<code>render.yaml</code>"],
      ["¿<code>npm run build</code> y <code>npm start</code> están definidos en la raíz?", "<code>package.json</code>"],
      ["¿No se subió ninguna contraseña ni la cadena de Neon?", "Los 3 archivos"],
    ],
    comentario: "Revisado. Cumple HU05: render.yaml listo, la DATABASE_URL no está en el repositorio y el README tiene instrucciones reproducibles.",
    notaBase:
      "<p>El PR #12 dice “wants to merge into <code>feature/INV01-login</code>” en lugar de <code>main</code>. <b>Es normal</b>: la publicación depende del login (PR #11, que revisa Juan Diego). Cuando se integre el #11 se cambia a <code>main</code>. Apruébalo igual.</p>",
    video: "<b>1. Presentación y problema (0:00–0:45)</b>: presentas al equipo, el problema que resuelve el catálogo y el stack PERN.",
    otro: "Juan Diego revisa el PR #11 (login).",
  },
];

const cuerpo = (g) => `
<section class="page cover-page">
  <div class="content cover" style="top:1.95in">
    <p class="t1" style="text-align:center">TECNOLÓGICO NACIONAL DE MÉXICO</p>
    <p class="t2" style="text-align:center">INSTITUTO TECNOLÓGICO DE CELAYA</p>
    <p class="t3" style="text-align:center">Departamento de Ingeniería en Sistemas y Computación</p>
    <div style="margin-top:70px">
      <p class="big" style="text-align:center">GUÍA PARA REVISAR Y APROBAR</p>
      <p class="big" style="text-align:center;margin-top:6px">EL PULL REQUEST #${g.pr}</p>
      <p class="val" style="text-align:center;font-weight:600;font-size:11pt;margin-top:14px">Catálogo PERN · Entrega 3 · ${g.historia}</p>
    </div>
    <div class="blk" style="margin-top:60px"><p class="lbl" style="text-align:center">PARA:</p><p class="val" style="text-align:center">${g.nombre}</p></div>
    <div class="blk"><p class="lbl" style="text-align:center">ROL:</p><p class="val" style="text-align:center">${g.rol}</p></div>
    <div class="blk"><p class="lbl" style="text-align:center">TIEMPO ESTIMADO:</p><p class="val" style="text-align:center">10 MINUTOS</p></div>
  </div>
</section>

<section class="page">
  <div class="content">
    <h1>Antes de empezar</h1>
    <p>La práctica pide que <b>otra persona revise</b> cada historia antes de liberarla. En GitHub eso queda registrado cuando apruebas el <i>pull request</i> (PR) con tu cuenta. A ti te toca <b>un solo PR</b>:</p>
    <table>
      <tr><th style="width:12%">PR</th><th>Historia</th><th style="width:46%">Enlace</th></tr>
      <tr><td><b>#${g.pr}</b></td><td>${g.historia}</td><td><code>github.com/Br-Benja/catalogo-pern/pull/${g.pr}</code></td></tr>
    </table>
    <p><b>Qué trae:</b> ${g.resumen}</p>
    <p style="font-size:10pt;color:var(--gris)">${g.otro}</p>

    <h2>Lo que <span style="color:var(--rojo)">NO</span> debes hacer</h2>
    <div class="warn">
      <p>✖ <b>No</b> des clic en <b>“Merge pull request”</b>. Benjamin integra los PR para poner la etiqueta <code>u4-j5</code> y publicar en Render.</p>
      <p>✖ <b>No</b> des clic en <b>“Close pull request”</b> ni borres ramas.</p>
      <p style="margin:0">✖ <b>No</b> edites archivos desde GitHub. Si ves un error, escríbelo como comentario (<i>Request changes</i>).</p>
    </div>

    <h2>Resumen de los pasos</h2>
    <ol>
      ${g.invitacion ? "<li><b>Aceptar la invitación</b> al repositorio.</li>" : ""}
      <li><b>Iniciar sesión en GitHub</b> con tu cuenta.</li>
      <li>Abrir la lista de pull requests y entrar al <b>#${g.pr}</b>.</li>
      <li>Revisar los cambios en <b>Files changed</b>.</li>
      <li>(Opcional) Correr las pruebas en tu computadora.</li>
      <li>Enviar tu revisión con <b>Approve</b>.</li>
      <li>Confirmar que quedó aprobado y avisar a Benjamin.</li>
    </ol>
  </div>
</section>

<section class="page">
  <div class="content">
    ${g.invitacion ? `
    <h1><span class="paso">!</span> Aceptar la invitación al repositorio</h1>
    <p>Benjamin ya te invitó como colaborador, pero la invitación sigue <b>pendiente</b>. Sin aceptarla no puedes aprobar.</p>
    <ol>
      <li>Busca en tu correo uno de GitHub que diga <b>“Br-Benja invited you to Br-Benja/catalogo-pern”</b> y da clic en <b>View invitation</b>.</li>
      <li>O, ya con sesión iniciada (paso 0), entra directo a <code>github.com/Br-Benja/catalogo-pern/invitations</code>.</li>
      <li>Da clic en el botón verde <b>Accept invitation</b>.</li>
      <li>Si te dice que no hay invitación, pásale tu usuario de GitHub a Benjamin para que te invite de nuevo.</li>
    </ol>` : ""}
    <h1 ${g.invitacion ? 'style="margin-top:12px"' : ""}><span class="paso">0</span> ¿Dónde inicio sesión?</h1>
    <p>Entra a <b>github.com</b> en tu navegador (Chrome, Edge, etc.). Si arriba a la derecha ves <b>Sign in</b>, no has iniciado sesión: dale clic.</p>
    <div class="ann">
      <div class="clip" style="aspect-ratio:800/250"><img src="assets/g_signin.jpg" alt=""></div>
      <i class="mk" style="left:87.4%;top:2%;width:6.4%;height:10.5%"></i><b class="num" style="left:83%;top:2.5%">0</b>
    </div>
    <p class="cap">Sin sesión iniciada aparece <b>Sign in</b> arriba a la derecha.</p>
    <ol>
      <li>Da clic en <b>Sign in</b> y escribe ${g.invitacion ? "tu usuario" : `tu usuario <b>${g.usuario}</b>`} (o tu correo) y tu contraseña.</li>
      <li>Si GitHub te pide un código, revisa tu correo o tu app de autenticación.</li>
      <li>Ya entraste cuando arriba a la derecha aparece tu <b>foto de perfil</b> en lugar de <i>Sign in</i>.</li>
    </ol>
    ${g.invitacion ? "" : `
    <h1 style="margin-top:12px"><span class="paso">1</span> Abrir la lista y entrar al #${g.pr}</h1>
    <p>Entra a <code>github.com/Br-Benja/catalogo-pern</code> → pestaña <b>Pull requests</b> → <b>${g.filaLista.desc}</b>.</p>
    <div class="ann">
      <div class="clip" style="aspect-ratio:800/280"><img src="assets/g0_lista.jpg" alt=""></div>
      <i class="mk" style="left:22%;top:${g.filaLista.top}%;width:76%;height:12.5%"></i><b class="num" style="left:92.5%;top:${g.filaLista.top + 1.5}%">1</b>
    </div>
    <p class="cap">Tu PR es el marcado en rojo.</p>`}
  </div>
</section>

${g.invitacion ? `
<section class="page">
  <div class="content">
    <h1><span class="paso">1</span> Abrir la lista y entrar al #${g.pr}</h1>
    <p>Entra a <code>github.com/Br-Benja/catalogo-pern</code> → pestaña <b>Pull requests</b> → <b>${g.filaLista.desc}</b>.</p>
    <div class="ann">
      <div class="clip" style="aspect-ratio:800/280"><img src="assets/g0_lista.jpg" alt=""></div>
      <i class="mk" style="left:22%;top:${g.filaLista.top}%;width:76%;height:12.5%"></i><b class="num" style="left:92.5%;top:${g.filaLista.top + 1.5}%">1</b>
    </div>
    <p class="cap">Tu PR es el marcado en rojo.</p>
  </div>
</section>` : ""}

<section class="page">
  <div class="content">
    <h1><span class="paso">2</span> Revisar los cambios</h1>
    <p>Dentro del PR lee la descripción (qué cambió y los criterios de aceptación) y luego da clic en <b>Files changed</b>.</p>
    <div class="ann">
      <div class="clip" style="aspect-ratio:${g.g1.aspect}"><img ${g.g1.imgStyle ? `style="${g.g1.imgStyle}"` : ""} src="assets/${g.g1.img}" alt=""></div>
      <i class="mk" style="${g.g1.mk}"></i><b class="num" style="${g.g1.num}">2</b>
    </div>
    <p class="cap">${g.g1.cap}</p>
    <div class="ann">
      <div class="clip" style="aspect-ratio:${g.g2.aspect}"><img ${g.g2.imgStyle ? `style="${g.g2.imgStyle}"` : ""} src="assets/${g.g2.img}" alt=""></div>
      ${g.g2.marcas}
    </div>
    <p class="cap">${g.g2.cap}</p>
    <h2>Qué revisar en el #${g.pr}</h2>
    <table>
      <tr><th style="width:5%">✓</th><th>Pregunta</th><th style="width:33%">Dónde verlo</th></tr>
      ${g.checklist.map(([p, d]) => `<tr><td>☐</td><td>${p}</td><td>${d}</td></tr>`).join("\n      ")}
    </table>
  </div>
</section>

<section class="page">
  <div class="content">
    <h1><span class="paso">3</span> (Opcional) Correr las pruebas</h1>
<pre class="term"><span class="c"># Descargar el repositorio (solo la primera vez)</span>
git clone https://github.com/Br-Benja/catalogo-pern.git
cd catalogo-pern
git checkout ${g.rama}      <span class="y"># rama del PR #${g.pr}</span>
cd backend
npm install
npm test</pre>
    <p>Debe decir <b>Tests: 62 passed, 62 total</b> (6 suites). Necesitas Node.js 20 o superior; las pruebas no usan internet ni la base de datos.</p>

    <h1 style="margin-top:12px"><span class="paso">4</span> Enviar tu revisión con “Approve”</h1>
    <p>En <b>Files changed</b> da clic en el botón verde <b>Submit review</b> (o <b>Review changes</b>), arriba a la derecha:</p>
    <div class="ann">
      <div class="clip" style="aspect-ratio:800/360"><img style="top:-63.9%" src="assets/g3_review.jpg" alt=""></div>
      <i class="mk" style="left:34%;top:20.6%;width:47.2%;height:22.2%"></i><b class="num" style="left:30.5%;top:21%">A</b>
      <i class="mk" style="left:33%;top:65%;width:33.2%;height:8.6%"></i><b class="num" style="left:29.5%;top:65.5%">B</b>
      <i class="mk" style="left:69.4%;top:85.3%;width:12.4%;height:7.6%"></i><b class="num" style="left:82.6%;top:85.6%">C</b>
    </div>
    <p class="cap">Captura tomada con la cuenta del autor; por eso <b>Approve</b> sale en gris. <b>En tu cuenta sí estará activo.</b></p>
    <ol type="A">
      <li><b>Escribe un comentario corto</b>. Sugerencia: <i>“${g.comentario}”</i></li>
      <li><b>Selecciona “Approve”.</b> Si algo está mal, elige <b>Request changes</b> y explica qué.</li>
      <li><b>Da clic en “Submit review”.</b></li>
    </ol>
  </div>
</section>

<section class="page">
  <div class="content">
    <h1><span class="paso">5</span> Confirmar que quedó aprobado</h1>
    <p>En la pestaña <b>Conversation</b> debe aparecer tu nombre con palomita verde y <b>“approved these changes”</b>. Así se ve (ejemplo de una aprobación anterior de Andrés):</p>
    <div class="ann">
      <div class="clip" style="aspect-ratio:800/140"><img style="top:-239%" src="assets/g4_aprobado.jpg" alt=""></div>
      <i class="mk" style="left:1.5%;top:5%;width:69%;height:85%"></i>
    </div>
    <p class="cap">Aprobación registrada. En la tuya aparecerá tu usuario.</p>
    ${g.notaBase}
    <h2>¿Qué pasa después?</h2>
    <table>
      <tr><th style="width:28%">Quién</th><th>Qué hace</th></tr>
      <tr><td>Tú (${g.corto})</td><td>Avisas a Benjamin que ya aprobaste el PR #${g.pr}.</td></tr>
      <tr><td>Benjamin</td><td>Cuando estén aprobados el #11 y el #12, los integra en <code>main</code>, etiqueta <code>u4-j5</code> y publica la app en Render.</td></tr>
      <tr><td>GitHub</td><td>Mueve la tarjeta de tu historia a <b>Liberada</b> en el tablero.</td></tr>
    </table>
    <h2>Para el video</h2>
    <p>A ti te toca la parte ${g.video} Benjamin te pasará el guion (<i>Guion_Video_Entrega3.pdf</i>).</p>
    <h2>Si algo sale mal</h2>
    <ul>
      <li><b>No ves Approve o Submit review:</b> revisa que la foto de arriba a la derecha sea la tuya (paso 0)${g.invitacion ? " y que hayas aceptado la invitación" : ""}.</li>
      <li><b>Te sale 404:</b> no has iniciado sesión${g.invitacion ? " o falta aceptar la invitación" : ""}.</li>
      <li><b>Aprobaste algo con un error:</b> deja un comentario; Benjamin no lo integrará hasta corregirlo.</li>
    </ul>
  </div>
</section>
`;

for (const g of guias) {
  const file = `body_${g.pr}.html`;
  fs.writeFileSync(path.join(dir, file), cuerpo(g));
  execFileSync("node", ["build.mjs"], { cwd: dir, stdio: "inherit", env: { ...process.env, BODY: file, OUT: g.out } });
}
