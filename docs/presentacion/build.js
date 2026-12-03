// Presentación del video argumentativo (Entrega 3). Uso: node build.js
const path = require("path");
const TOOLS = process.env.TOOLS; // carpeta con node_modules (pptxgenjs, react-icons, sharp)
const req = (m) => require(path.join(TOOLS, "node_modules", m));
const pptxgen = req("pptxgenjs");
const React = req("react");
const ReactDOMServer = req("react-dom/server");
const sharp = req("sharp");
const fa = req("react-icons/fa");

const COL = {
  ink: "1E1B4B", // índigo profundo (dominante)
  violet: "4F46E5",
  teal: "0D9488",
  amber: "F59E0B",
  red: "DC2626",
  green: "16A34A",
  light: "EEF2FF",
  white: "FFFFFF",
  text: "1F2937",
  muted: "6B7280",
};
const SPEAKER = {
  Leonardo: { color: COL.teal, full: "Leonardo Olvera Álvarez", ini: "LO" },
  "Andrés": { color: COL.amber, full: "Andrés Herrera Oettinghaus", ini: "AH" },
  Benjamin: { color: COL.violet, full: "Victor Benjamin Bautista Rojas", ini: "BB" },
  "Juan Diego": { color: COL.green, full: "Juan Diego Tamayo de la Cruz", ini: "JT" },
};

async function icon(Comp, color, size = 256) {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: "#" + color, size: String(size) }));
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_16x9"; // 10 x 5.625
  pres.title = "Catálogo PERN · Entrega 3";
  pres.author = "Equipo Catálogo PERN";
  pres.theme = { headFontFace: "Calibri", bodyFontFace: "Calibri" };

  const W = 10;

  // Etiqueta "Presenta: X" (esquina inferior derecha)
  const badge = (s, who, dark = false) => {
    const sp = SPEAKER[who];
    s.addShape(pres.shapes.OVAL, { x: 7.05, y: 4.92, w: 0.42, h: 0.42, fill: { color: sp.color }, line: { color: sp.color } });
    s.addText(sp.ini, { x: 7.05, y: 4.92, w: 0.42, h: 0.42, fontSize: 11, bold: true, color: COL.white, align: "center", valign: "middle", margin: 0, isTextBox: true });
    s.addText([{ text: "Presenta: ", options: { color: dark ? "C7D2FE" : COL.muted } }, { text: who, options: { bold: true, color: dark ? COL.white : COL.text } }],
      { x: 7.55, y: 4.92, w: 2.2, h: 0.42, fontSize: 12, valign: "middle", margin: 0, isTextBox: true });
  };
  const title = (s, t) => s.addText(t, { x: 0.5, y: 0.35, w: 9, h: 0.7, fontSize: 30, bold: true, color: COL.ink, margin: 0, isTextBox: true });
  const iconCircle = async (s, Comp, x, y, d, bg, fg = COL.white) => {
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: bg }, line: { color: bg } });
    s.addImage({ data: await icon(Comp, fg), x: x + d * 0.25, y: y + d * 0.25, w: d * 0.5, h: d * 0.5 });
  };
  const card = (s, x, y, w, h, fill = COL.white) =>
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { color: "E0E7FF", width: 1 },
      shadow: { type: "outer", color: "000000", opacity: 0.12, blur: 6, offset: 2, angle: 90 } });

  // 1. Portada
  {
    const s = pres.addSlide();
    s.background = { color: COL.ink };
    await iconCircle(s, fa.FaStore, 0.6, 0.6, 0.9, COL.violet);
    s.addText("Catálogo PERN", { x: 0.6, y: 1.65, w: 8.8, h: 0.9, fontSize: 48, bold: true, color: COL.white, margin: 0, isTextBox: true });
    s.addText("Catálogo de productos con login, roles y permisos, publicado en la nube", { x: 0.6, y: 2.5, w: 8.8, h: 0.5, fontSize: 18, color: "C7D2FE", margin: 0, isTextBox: true });
    s.addText("Ingeniería de Software · Unidad 4 · Entrega 3 · TecNM Instituto Tecnológico de Celaya", { x: 0.6, y: 3.05, w: 8.8, h: 0.4, fontSize: 13, color: "A5B4FC", margin: 0, isTextBox: true });
    const names = Object.values(SPEAKER);
    names.forEach((sp, i) => {
      const x = 0.6 + i * 2.2;
      s.addShape(pres.shapes.OVAL, { x, y: 3.75, w: 0.4, h: 0.4, fill: { color: sp.color }, line: { color: sp.color } });
      s.addText(sp.ini, { x, y: 3.75, w: 0.4, h: 0.4, fontSize: 10, bold: true, color: COL.white, align: "center", valign: "middle", margin: 0, isTextBox: true });
      s.addText(sp.full, { x: x + 0.48, y: 3.7, w: 1.65, h: 0.5, fontSize: 10, color: COL.white, valign: "middle", margin: 0, isTextBox: true });
    });
    s.addText("Docente: José Guillermo Fierro Mendoza", { x: 0.6, y: 4.4, w: 6, h: 0.35, fontSize: 12, color: "A5B4FC", margin: 0, isTextBox: true });
    badge(s, "Leonardo", true);
    s.addNotes("LEONARDO: Somos Leonardo, Andrés, Juan Diego y Benjamin, del grupo A de Ingeniería de Software. Les presentamos nuestro Catálogo PERN.");
  }

  // 2. Problema
  {
    const s = pres.addSlide();
    s.background = { color: COL.white };
    title(s, "¿Qué problema resolvemos?");
    s.addText("Un comercio pequeño necesita mostrar sus productos en línea y controlar quién puede modificarlos.",
      { x: 0.5, y: 1.1, w: 9, h: 0.6, fontSize: 16, color: COL.muted, margin: 0, isTextBox: true });
    const items = [
      [fa.FaEye, COL.teal, "Cualquiera consulta", "El catálogo es público: nombre, precio e imagen"],
      [fa.FaUserShield, COL.violet, "Solo el admin modifica", "Dar de alta, editar y eliminar requiere sesión de administrador"],
      [fa.FaCloud, COL.amber, "Disponible en línea", "Publicado en Render, abre desde cualquier computadora o celular"],
    ];
    for (let i = 0; i < 3; i++) {
      const x = 0.5 + i * 3.05;
      card(s, x, 1.95, 2.8, 2.65);
      await iconCircle(s, items[i][0], x + 0.25, 2.2, 0.75, items[i][1]);
      s.addText(items[i][2], { x: x + 0.25, y: 3.1, w: 2.35, h: 0.45, fontSize: 17, bold: true, color: COL.ink, margin: 0, isTextBox: true });
      s.addText(items[i][3], { x: x + 0.25, y: 3.55, w: 2.35, h: 0.9, fontSize: 13, color: COL.text, margin: 0, valign: "top", isTextBox: true });
    }
    badge(s, "Leonardo");
    s.addNotes("LEONARDO: Hicimos un catálogo de productos para un comercio pequeño: cualquiera puede consultarlo y solo el administrador puede darlos de alta, editarlos o eliminarlos. Está publicado en Render.");
  }

  // 3. Stack PERN
  {
    const s = pres.addSlide();
    s.background = { color: COL.light };
    title(s, "Stack PERN");
    const flow = [
      [fa.FaDesktop, COL.muted, "Navegador", "Cualquier equipo"],
      [fa.FaReact, COL.teal, "React + Vite", "Interfaz · Zustand · Axios"],
      [fa.FaServer, COL.violet, "Express + Node", "API REST /api"],
      [fa.FaDatabase, COL.ink, "PostgreSQL", "Neon en la nube"],
    ];
    for (let i = 0; i < 4; i++) {
      const x = 0.5 + i * 2.35;
      card(s, x, 1.45, 1.95, 2.3);
      await iconCircle(s, flow[i][0], x + 0.6, 1.7, 0.75, flow[i][1]);
      s.addText(flow[i][2], { x: x + 0.1, y: 2.6, w: 1.75, h: 0.45, fontSize: 16, bold: true, color: COL.ink, align: "center", margin: 0, isTextBox: true });
      s.addText(flow[i][3], { x: x + 0.1, y: 3.05, w: 1.75, h: 0.5, fontSize: 12, color: COL.muted, align: "center", margin: 0, isTextBox: true });
      if (i < 3) s.addText("→", { x: x + 1.95, y: 2.3, w: 0.4, h: 0.5, fontSize: 24, bold: true, color: COL.violet, align: "center", margin: 0, isTextBox: true });
    }
    s.addText([{ text: "Publicado en Render: ", options: { bold: true } }, { text: "Express sirve la API y React compilado en una sola URL · catalogo-pern.onrender.com" }],
      { x: 0.5, y: 4.05, w: 9, h: 0.5, fontSize: 14, color: COL.text, margin: 0, isTextBox: true });
    badge(s, "Leonardo");
    s.addNotes("LEONARDO: Usamos el stack PERN: PostgreSQL en Neon para los datos, Express para la API REST, React con Vite para la interfaz y Node.js. Está publicado en Render y funciona desde cualquier computadora.");
  }

  // 4. Estructura backend
  {
    const s = pres.addSlide();
    s.background = { color: COL.white };
    title(s, "Estructura del backend");
    const steps = [
      ["1", "Ruta", "Solo encadena middlewares", COL.muted],
      ["2", "requireAuth", "¿Quién eres? → 401", COL.red],
      ["3", "requireRole", "¿Tienes permiso? → 403", COL.amber],
      ["4", "validate (Zod)", "¿Datos válidos? → 400", COL.teal],
      ["5", "Controlador", "Hace la operación en Neon", COL.violet],
    ];
    steps.forEach((st, i) => {
      const y = 1.2 + i * 0.72;
      s.addShape(pres.shapes.OVAL, { x: 0.5, y, w: 0.5, h: 0.5, fill: { color: st[3] }, line: { color: st[3] } });
      s.addText(st[0], { x: 0.5, y, w: 0.5, h: 0.5, fontSize: 16, bold: true, color: COL.white, align: "center", valign: "middle", margin: 0, isTextBox: true });
      s.addText(st[1], { x: 1.2, y, w: 2.2, h: 0.5, fontSize: 17, bold: true, color: COL.ink, valign: "middle", margin: 0, isTextBox: true });
      s.addText(st[2], { x: 3.4, y, w: 2.7, h: 0.5, fontSize: 14, color: COL.text, valign: "middle", margin: 0, isTextBox: true });
    });
    card(s, 6.4, 1.2, 3.1, 3.4, COL.ink);
    s.addText("routes/productRoutes.js", { x: 6.6, y: 1.35, w: 2.8, h: 0.35, fontSize: 11, color: "A5B4FC", margin: 0, isTextBox: true, fontFace: "Courier New" });
    s.addText("router.post(\"/\",\n  requireAuth,\n  requireRole(\"admin\"),\n  validate(dto),\n  createProduct);\n\nrouter.get(\"/\",\n  getProducts); // público",
      { x: 6.6, y: 1.75, w: 2.8, h: 2.7, fontSize: 12, color: COL.white, fontFace: "Courier New", margin: 0, valign: "top", isTextBox: true });
    badge(s, "Andrés");
    s.addNotes("ANDRÉS: El backend separa responsabilidades. Las rutas solo encadenan middlewares; cada petición de escritura pasa por tres filtros en orden: quién eres (401), si tienes permiso (403) y si los datos son válidos (400). Solo si pasa los tres llega al controlador, que habla con Neon.");
  }

  // 5. Validación
  {
    const s = pres.addSlide();
    s.background = { color: COL.light };
    title(s, "Validación y seguridad de datos");
    const left = [
      [fa.FaCheckCircle, COL.teal, "DTO con Zod", "Nombre sin espacios, precio mayor que 0, imagen https"],
      [fa.FaBan, COL.red, "Campos extra → 400", "Lo que no está en el DTO se rechaza con el error de cada campo"],
      [fa.FaShieldAlt, COL.violet, "Consultas parametrizadas", "Los valores viajan aparte del SQL: sin inyección SQL"],
    ];
    for (let i = 0; i < 3; i++) {
      const y = 1.2 + i * 1.1;
      await iconCircle(s, left[i][0], 0.5, y, 0.7, left[i][1]);
      s.addText(left[i][2], { x: 1.4, y, w: 4.3, h: 0.38, fontSize: 17, bold: true, color: COL.ink, margin: 0, isTextBox: true });
      s.addText(left[i][3], { x: 1.4, y: y + 0.38, w: 4.3, h: 0.5, fontSize: 13, color: COL.text, margin: 0, isTextBox: true });
    }
    card(s, 6.1, 1.2, 3.4, 3.3);
    s.addText("En React", { x: 6.35, y: 1.4, w: 3, h: 0.4, fontSize: 17, bold: true, color: COL.violet, margin: 0, isTextBox: true });
    s.addText([
      { text: "Zustand guarda el catálogo y la sesión", options: { bullet: true, breakLine: true } },
      { text: "Axios llama a la API", options: { bullet: true, breakLine: true } },
      { text: "El formulario muestra el error que devuelve la API debajo de cada campo", options: { bullet: true } },
    ], { x: 6.35, y: 1.9, w: 3, h: 2.4, fontSize: 14, color: COL.text, paraSpaceAfter: 8, margin: 0, valign: "top", isTextBox: true });
    badge(s, "Andrés");
    s.addNotes("ANDRÉS: El DTO con Zod define qué campos aceptamos: nombre sin espacios, precio mayor que cero y URL https. Cualquier campo extra se rechaza. Las consultas son parametrizadas, así evitamos inyección SQL. En React, Zustand guarda el estado del catálogo y de la sesión, y Axios llama a la API.");
  }

  // 6. Demo
  {
    const s = pres.addSlide();
    s.background = { color: COL.ink };
    s.addText("Demostración en vivo", { x: 0.5, y: 0.35, w: 9, h: 0.7, fontSize: 30, bold: true, color: COL.white, margin: 0, isTextBox: true });
    s.addText("catalogo-pern.onrender.com", { x: 0.5, y: 1.0, w: 9, h: 0.4, fontSize: 16, color: "A5B4FC", margin: 0, isTextBox: true, fontFace: "Courier New" });
    const demo = [
      [fa.FaEye, "Visitante", "Solo consulta, sin botones de edición"],
      [fa.FaTimesCircle, "Login fallido", "Mensaje genérico, no revela qué falló"],
      [fa.FaUserShield, "Admin", "Agregar, editar y eliminar"],
      [fa.FaExclamationTriangle, "Validación", "Precio negativo → error en el campo"],
      [fa.FaTrashAlt, "Eliminar", "Cancelar conserva; confirmar borra"],
      [fa.FaMobileAlt, "Otro dispositivo", "Abrir la URL en el celular"],
    ];
    for (let i = 0; i < 6; i++) {
      const col = i % 3, row = Math.floor(i / 3);
      const x = 0.5 + col * 3.05, y = 1.6 + row * 1.6;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 2.85, h: 1.4, rectRadius: 0.12, fill: { color: "312E81" }, line: { color: "4338CA", width: 1 } });
      await iconCircle(s, demo[i][0], x + 0.2, y + 0.25, 0.6, COL.violet);
      s.addText(demo[i][1], { x: x + 0.95, y: y + 0.2, w: 1.8, h: 0.4, fontSize: 15, bold: true, color: COL.white, margin: 0, isTextBox: true });
      s.addText(demo[i][2], { x: x + 0.95, y: y + 0.6, w: 1.8, h: 0.65, fontSize: 12, color: "C7D2FE", margin: 0, valign: "top", isTextBox: true });
    }
    badge(s, "Benjamin", true);
    s.addNotes("BENJAMIN: Esta es la app publicada. Como visitante veo el catálogo pero no puedo modificarlo. Si me equivoco al iniciar sesión, el mensaje no dice si falló el correo o la contraseña. Con la cuenta de administrador aparecen Agregar, Editar y Eliminar. La API valida con Zod: un precio negativo da error. Cancelar no borra; confirmar sí. Y la abrimos desde el celular para comprobar que está publicada.");
  }

  // 7. Login
  {
    const s = pres.addSlide();
    s.background = { color: COL.white };
    title(s, "Login: cómo lo integramos");
    const opts = [
      ["JWT en localStorage", "Un script inyectado (XSS) puede robar el token", "Descartada", COL.red],
      ["Sesión en servidor", "Hay que guardar sesiones en tabla o Redis", "Descartada", COL.red],
      ["JWT en cookie httpOnly", "JavaScript no la puede leer; SameSite=Strict", "Elegida", COL.green],
    ];
    opts.forEach((o, i) => {
      const y = 1.2 + i * 0.85;
      card(s, 0.5, y, 5.4, 0.7, i === 2 ? "ECFDF5" : COL.white);
      s.addText(o[0], { x: 0.7, y: y + 0.05, w: 3.2, h: 0.32, fontSize: 15, bold: true, color: COL.ink, margin: 0, isTextBox: true });
      s.addText(o[1], { x: 0.7, y: y + 0.36, w: 3.6, h: 0.3, fontSize: 12, color: COL.muted, margin: 0, isTextBox: true });
      s.addText(o[2], { x: 4.4, y: y + 0.15, w: 1.35, h: 0.4, fontSize: 13, bold: true, color: o[3], align: "right", margin: 0, isTextBox: true });
    });
    await iconCircle(s, fa.FaLock, 6.4, 1.2, 0.75, COL.violet);
    s.addText([
      { text: "Contraseñas con bcrypt, nunca en texto plano", options: { bullet: true, breakLine: true } },
      { text: "Sesión de 2 horas", options: { bullet: true, breakLine: true } },
      { text: "Máximo 10 intentos cada 15 minutos (429)", options: { bullet: true } },
    ], { x: 6.4, y: 2.1, w: 3.1, h: 2.2, fontSize: 14, color: COL.text, paraSpaceAfter: 8, margin: 0, valign: "top", isTextBox: true });
    badge(s, "Benjamin");
    s.addNotes("BENJAMIN: Investigamos tres formas de mantener la sesión y elegimos un JWT dentro de una cookie httpOnly: JavaScript no la puede leer, así que un ataque XSS no puede robar la sesión. Las contraseñas se guardan con bcrypt, nunca en texto plano, y limitamos los intentos de login.");
  }

  // 8. Roles y permisos
  {
    const s = pres.addSlide();
    s.background = { color: COL.light };
    title(s, "Roles y permisos");
    const rows = [
      [{ text: "Acción", options: { bold: true, color: COL.white, fill: { color: COL.ink } } },
        { text: "Visitante", options: { bold: true, color: COL.white, fill: { color: COL.ink }, align: "center" } },
        { text: "usuario", options: { bold: true, color: COL.white, fill: { color: COL.ink }, align: "center" } },
        { text: "admin", options: { bold: true, color: COL.white, fill: { color: COL.ink }, align: "center" } }],
    ];
    const ok = (t) => ({ text: t, options: { color: COL.green, bold: true, align: "center" } });
    const no = (t) => ({ text: t, options: { color: COL.red, bold: true, align: "center" } });
    rows.push(["Ver catálogo (GET)", ok("✓ 200"), ok("✓ 200"), ok("✓ 200")]);
    rows.push(["Dar de alta (POST)", no("✗ 401"), no("✗ 403"), ok("✓ 201")]);
    rows.push(["Editar (PUT)", no("✗ 401"), no("✗ 403"), ok("✓ 200")]);
    rows.push(["Eliminar (DELETE)", no("✗ 401"), no("✗ 403"), ok("✓ 200")]);
    s.addTable(rows, { x: 0.5, y: 1.2, w: 5.8, colW: [2.2, 1.2, 1.2, 1.2], fontSize: 14, color: COL.text, fill: { color: COL.white }, border: { type: "solid", pt: 1, color: "E0E7FF" }, rowH: 0.5 });
    card(s, 6.6, 1.2, 2.9, 1.5);
    s.addText("62", { x: 6.6, y: 1.25, w: 2.9, h: 0.85, fontSize: 54, bold: true, color: COL.violet, align: "center", margin: 0, isTextBox: true });
    s.addText("pruebas automatizadas pasan", { x: 6.7, y: 2.1, w: 2.7, h: 0.45, fontSize: 13, color: COL.text, align: "center", margin: 0, isTextBox: true });
    s.addText([
      { text: "requireAuth → 401", options: { bold: true, breakLine: true } },
      { text: "requireRole(\"admin\") → 403", options: { bold: true, breakLine: true } },
      { text: "Ocultar botones es comodidad; quien decide es la API", options: {} },
    ], { x: 6.6, y: 2.95, w: 2.9, h: 1.6, fontSize: 13, color: COL.text, paraSpaceAfter: 6, margin: 0, valign: "top", isTextBox: true });
    badge(s, "Benjamin");
    s.addNotes("BENJAMIN: requireAuth revisa la cookie: sin sesión o con token vencido responde 401. requireRole admin revisa el rol: si no eres admin responde 403. Tenemos 62 pruebas; las de permisos comprueban justo lo que pidió la práctica: sin sesión 401, usuario sin permiso 403 y admin autorizado. Ocultar botones en React es comodidad; quien decide es la API.");
  }

  // 9. Proceso
  {
    const s = pres.addSlide();
    s.background = { color: COL.white };
    title(s, "Proceso de trabajo");
    const cols = ["Pendiente", "En desarrollo", "En revisión", "Liberada"];
    const cc = [COL.muted, COL.amber, COL.violet, COL.green];
    cols.forEach((c, i) => {
      const x = 0.5 + i * 2.3;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.2, w: 2.05, h: 0.55, rectRadius: 0.1, fill: { color: cc[i] }, line: { color: cc[i] } });
      s.addText(c, { x, y: 1.2, w: 2.05, h: 0.55, fontSize: 15, bold: true, color: COL.white, align: "center", valign: "middle", margin: 0, isTextBox: true });
      if (i < 3) s.addText("→", { x: x + 2.0, y: 1.2, w: 0.35, h: 0.55, fontSize: 20, bold: true, color: COL.ink, align: "center", valign: "middle", margin: 0, isTextBox: true });
    });
    const pts = [
      [fa.FaCodeBranch, COL.violet, "Una rama y un pull request por historia"],
      [fa.FaUserCheck, COL.teal, "Otro integrante revisa y aprueba antes de integrar"],
      [fa.FaTags, COL.amber, "Etiquetas u4-j1 a u4-j5: cada jornada liberada"],
    ];
    for (let i = 0; i < 3; i++) {
      const x = 0.5 + i * 3.05;
      card(s, x, 2.15, 2.8, 2.35);
      await iconCircle(s, pts[i][0], x + 0.25, 2.4, 0.7, pts[i][1]);
      s.addText(pts[i][2], { x: x + 0.25, y: 3.25, w: 2.35, h: 1.1, fontSize: 15, color: COL.text, margin: 0, valign: "top", isTextBox: true });
    }
    badge(s, "Juan Diego");
    s.addNotes("JUAN DIEGO: Trabajamos con historias de usuario en un tablero: Pendiente, En desarrollo, En revisión y Liberada. Cada historia tuvo su rama y su pull request; otro integrante lo revisó y aprobó antes de integrarlo. Cada jornada quedó etiquetada, de u4-j1 a u4-j5.");
  }

  // 10. Cierre
  {
    const s = pres.addSlide();
    s.background = { color: COL.ink };
    s.addText("Conclusión", { x: 0.5, y: 0.45, w: 9, h: 0.7, fontSize: 34, bold: true, color: COL.white, margin: 0, isTextBox: true });
    const stats = [["6", "historias liberadas (HU01 a HU05 + INV01)"], ["62", "pruebas pasan"], ["3", "roles: visitante, usuario, admin"]];
    stats.forEach((st, i) => {
      const x = 0.5 + i * 3.05;
      s.addText(st[0], { x, y: 1.4, w: 2.8, h: 0.9, fontSize: 54, bold: true, color: "A5B4FC", margin: 0, isTextBox: true });
      s.addText(st[1], { x, y: 2.3, w: 2.8, h: 0.4, fontSize: 14, color: COL.white, margin: 0, isTextBox: true });
    });
    s.addText("Cada integrante comparte en una frase lo que más aprendió", { x: 0.5, y: 3.1, w: 9, h: 0.45, fontSize: 16, italic: true, color: "C7D2FE", margin: 0, isTextBox: true });
    s.addText("¡Gracias!", { x: 0.5, y: 3.7, w: 6, h: 0.8, fontSize: 40, bold: true, color: COL.white, margin: 0, isTextBox: true });
    badge(s, "Juan Diego", true);
    s.addNotes("JUAN DIEGO cierra. Después cada integrante dice en una frase lo que más aprendió (Leonardo, Andrés, Benjamin y Juan Diego). Juan Diego: Gracias por su atención.");
  }

  const out = path.resolve(__dirname, "../../Presentacion_Video_Entrega3.pptx");
  await pres.writeFile({ fileName: out });
  console.log("OK", out);
})();
