// Presentación para exponer en clase (18 diapositivas). Uso: TOOLS=<carpeta node_modules> node clase.js
const path = require("path");
const fs = require("fs");
const TOOLS = process.env.TOOLS;
const req = (m) => require(path.join(TOOLS, "node_modules", m));
const pptxgen = req("pptxgenjs");
const React = req("react");
const ReactDOMServer = req("react-dom/server");
const sharp = req("sharp");
const fa = req("react-icons/fa");

const A = (f) => path.resolve(__dirname, "../estudio/assets", f);
const COL = { ink: "1E1B4B", violet: "4F46E5", teal: "0D9488", amber: "F59E0B", red: "DC2626", green: "16A34A",
  light: "EEF2FF", white: "FFFFFF", text: "1F2937", muted: "6B7280", card2: "312E81" };
const SP = {
  Leonardo: { color: COL.teal, full: "Leonardo Olvera Álvarez", ini: "LO" },
  "Andrés": { color: COL.amber, full: "Andrés Herrera Oettinghaus", ini: "AH" },
  Benjamin: { color: COL.violet, full: "Victor Benjamin Bautista Rojas", ini: "BB" },
  "Juan Diego": { color: COL.green, full: "Juan Diego Tamayo de la Cruz", ini: "JT" },
};

async function icon(Comp, color) {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: "#" + color, size: "256" }));
  return "image/png;base64," + (await sharp(Buffer.from(svg)).png().toBuffer()).toString("base64");
}
async function imgSize(f) { const m = await sharp(A(f)).metadata(); return { w: m.width, h: m.height }; }

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_16x9";
  pres.title = "Catálogo PERN · Exposición";
  pres.theme = { headFontFace: "Calibri", bodyFontFace: "Calibri" };

  const tb = (s, text, o) => s.addText(text, { margin: 0, isTextBox: true, ...o });
  const badge = (s, who, dark = false) => {
    return; // sin etiqueta "Expone: X" en las diapositivas (el reparto está en las notas)
    const p = SP[who];
    s.addShape(pres.shapes.OVAL, { x: 7.05, y: 4.95, w: 0.4, h: 0.4, fill: { color: p.color }, line: { color: p.color } });
    tb(s, p.ini, { x: 7.05, y: 4.95, w: 0.4, h: 0.4, fontSize: 10, bold: true, color: COL.white, align: "center", valign: "middle" });
    tb(s, [{ text: "Expone: ", options: { color: dark ? "C7D2FE" : COL.muted } }, { text: who, options: { bold: true, color: dark ? COL.white : COL.text } }],
      { x: 7.52, y: 4.95, w: 2.3, h: 0.4, fontSize: 12, valign: "middle" });
  };
  const num = (s, n, dark = false) => tb(s, String(n), { x: 0.3, y: 5.12, w: 0.5, h: 0.3, fontSize: 10, color: dark ? "A5B4FC" : COL.muted });
  const title = (s, t, dark = false) => tb(s, t, { x: 0.5, y: 0.3, w: 9, h: 0.65, fontSize: 28, bold: true, color: dark ? COL.white : COL.ink });
  const circle = async (s, Comp, x, y, d, bg) => {
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: bg }, line: { color: bg } });
    s.addImage({ data: await icon(Comp, COL.white), x: x + d * 0.25, y: y + d * 0.25, w: d * 0.5, h: d * 0.5 });
  };
  const card = (s, x, y, w, h, fill = COL.white) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.1,
    fill: { color: fill }, line: { color: "E0E7FF", width: 1 }, shadow: { type: "outer", color: "000000", opacity: 0.12, blur: 6, offset: 2, angle: 90 } });
  // imagen ajustada a una caja, manteniendo proporción y centrada
  const pic = async (s, f, x, y, w, h) => {
    const m = await imgSize(f); const r = Math.min(w / m.w, h / m.h); const iw = m.w * r, ih = m.h * r;
    s.addImage({ path: A(f), x: x + (w - iw) / 2, y: y + (h - ih) / 2, w: iw, h: ih });
    s.addShape(pres.shapes.RECTANGLE, { x: x + (w - iw) / 2, y: y + (h - ih) / 2, w: iw, h: ih, fill: { type: "none" }, line: { color: "C7D2FE", width: 1 } });
  };
  const bullets = (s, items, o) => tb(s, items.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < items.length - 1 } })),
    { fontSize: 15, color: COL.text, paraSpaceAfter: 8, valign: "top", ...o });
  let n = 0;
  const slide = (bg = COL.white) => { const s = pres.addSlide(); s.background = { color: bg }; n++; return s; };

  // 1 Portada
  { const s = slide(COL.ink);
    await circle(s, fa.FaStore, 0.6, 0.55, 0.85, COL.violet);
    tb(s, "Catálogo PERN", { x: 0.6, y: 1.55, w: 8.8, h: 0.9, fontSize: 46, bold: true, color: COL.white });
    tb(s, "Catálogo de productos con login, roles y permisos, publicado en la nube", { x: 0.6, y: 2.4, w: 8.8, h: 0.45, fontSize: 18, color: "C7D2FE" });
    tb(s, "Ingeniería de Software · Unidad 4 · TecNM Instituto Tecnológico de Celaya", { x: 0.6, y: 2.9, w: 8.8, h: 0.35, fontSize: 13, color: "A5B4FC" });
    Object.values(SP).forEach((p, i) => { const x = 0.6 + i * 2.2;
      s.addShape(pres.shapes.OVAL, { x, y: 3.6, w: 0.4, h: 0.4, fill: { color: p.color }, line: { color: p.color } });
      tb(s, p.ini, { x, y: 3.6, w: 0.4, h: 0.4, fontSize: 10, bold: true, color: COL.white, align: "center", valign: "middle" });
      tb(s, p.full, { x: x + 0.48, y: 3.55, w: 1.65, h: 0.5, fontSize: 10, color: COL.white, valign: "middle" }); });
    tb(s, "Docente: José Guillermo Fierro Mendoza", { x: 0.6, y: 4.3, w: 6, h: 0.3, fontSize: 12, color: "A5B4FC" });
    badge(s, "Leonardo", true);
    s.addNotes("LEONARDO: Buenos días. Somos Leonardo, Andrés, Benjamin y Juan Diego. Les presentamos nuestro proyecto de la Unidad 4: un catálogo de productos hecho con el stack PERN, publicado en internet y con inicio de sesión por roles."); }

  // 2 Agenda
  { const s = slide(); title(s, "Agenda");
    const ag = [["Leonardo", "Problema, arquitectura y frontend", "1–5"], ["Andrés", "Base de datos, backend y validación", "6–9"],
      ["Benjamin", "Demo en vivo, login, roles y pruebas", "10–14"], ["Juan Diego", "Publicación, proceso y cierre", "15–18"]];
    ag.forEach((a, i) => { const x = 0.5 + i * 2.3, p = SP[a[0]];
      card(s, x, 1.3, 2.1, 2.9);
      s.addShape(pres.shapes.OVAL, { x: x + 0.7, y: 1.55, w: 0.7, h: 0.7, fill: { color: p.color }, line: { color: p.color } });
      tb(s, p.ini, { x: x + 0.7, y: 1.55, w: 0.7, h: 0.7, fontSize: 16, bold: true, color: COL.white, align: "center", valign: "middle" });
      tb(s, a[0], { x: x + 0.1, y: 2.4, w: 1.9, h: 0.4, fontSize: 16, bold: true, color: COL.ink, align: "center" });
      tb(s, a[1], { x: x + 0.15, y: 2.85, w: 1.8, h: 0.8, fontSize: 13, color: COL.text, align: "center", valign: "top" });
      tb(s, "Diapositivas " + a[2], { x: x + 0.1, y: 3.7, w: 1.9, h: 0.3, fontSize: 11, color: COL.muted, align: "center" }); });
    badge(s, "Leonardo"); num(s, n);
    s.addNotes("LEONARDO: Primero el problema y la arquitectura; luego Andrés explica el backend y la base de datos; Benjamin hace la demostración y explica el login; y Juan Diego cierra con la publicación y nuestro proceso de trabajo."); }

  // 3 Problema y requisitos
  { const s = slide(); title(s, "Problema y requisitos");
    tb(s, "Un comercio pequeño necesita mostrar sus productos en línea, pero solo el encargado debe poder modificarlos.", { x: 0.5, y: 1.0, w: 9, h: 0.5, fontSize: 15, color: COL.muted });
    const it = [[fa.FaEye, COL.teal, "Consultar", "Nombre, precio e imagen; público"], [fa.FaPlusCircle, COL.violet, "Alta, edición y baja", "Solo administrador, con validación"],
      [fa.FaCloud, COL.amber, "Publicar", "Accesible desde cualquier equipo"], [fa.FaLock, COL.red, "Login con roles", "Investigación e implementación"]];
    for (let i = 0; i < 4; i++) { const x = 0.5 + i * 2.3; card(s, x, 1.7, 2.1, 2.2);
      await circle(s, it[i][0], x + 0.7, 1.9, 0.7, it[i][1]);
      tb(s, it[i][2], { x: x + 0.1, y: 2.7, w: 1.9, h: 0.4, fontSize: 15, bold: true, color: COL.ink, align: "center" });
      tb(s, it[i][3], { x: x + 0.15, y: 3.1, w: 1.8, h: 0.7, fontSize: 12, color: COL.text, align: "center", valign: "top" }); }
    tb(s, [{ text: "3 entregas: ", options: { bold: true } }, { text: "consulta (u4-j1) · CRUD probado (u4-j2 a j4) · publicación y login (u4-j5)" }], { x: 0.5, y: 4.2, w: 9, h: 0.4, fontSize: 14, color: COL.text });
    badge(s, "Leonardo"); num(s, n);
    s.addNotes("LEONARDO: Un comercio pequeño necesita mostrar sus productos en línea, pero solo el encargado debe poder modificarlos. La práctica pidió consultar, dar de alta, editar, eliminar y publicar, más una investigación de login que también implementamos. Lo entregamos en 3 entregas, cada una revisada y etiquetada."); }

  // 4 Stack y arquitectura
  { const s = slide(COL.light); title(s, "Stack PERN y arquitectura");
    const fl = [[fa.FaDesktop, COL.muted, "Navegador", "Usuario"], [fa.FaReact, COL.teal, "React + Vite", "Zustand · Axios"], [fa.FaServer, COL.violet, "Express + Node", "API REST /api"], [fa.FaDatabase, COL.ink, "PostgreSQL", "Neon (nube)"]];
    for (let i = 0; i < 4; i++) { const x = 0.5 + i * 2.35; card(s, x, 1.2, 1.95, 2.0);
      await circle(s, fl[i][0], x + 0.62, 1.4, 0.7, fl[i][1]);
      tb(s, fl[i][2], { x: x + 0.1, y: 2.2, w: 1.75, h: 0.4, fontSize: 15, bold: true, color: COL.ink, align: "center" });
      tb(s, fl[i][3], { x: x + 0.1, y: 2.6, w: 1.75, h: 0.4, fontSize: 12, color: COL.muted, align: "center" });
      if (i < 3) tb(s, "→", { x: x + 1.95, y: 1.9, w: 0.4, h: 0.5, fontSize: 24, bold: true, color: COL.violet, align: "center" }); }
    card(s, 0.5, 3.45, 4.4, 1.3); card(s, 5.1, 3.45, 4.4, 1.3);
    tb(s, "Desarrollo (local)", { x: 0.7, y: 3.55, w: 4, h: 0.35, fontSize: 14, bold: true, color: COL.violet });
    tb(s, "React :5173 y Express :3000. El proxy de Vite reenvía /api → mismo origen.", { x: 0.7, y: 3.9, w: 4, h: 0.75, fontSize: 12, color: COL.text, valign: "top" });
    tb(s, "Producción (Render)", { x: 5.3, y: 3.55, w: 4, h: 0.35, fontSize: 14, bold: true, color: COL.green });
    tb(s, "Express sirve la API y React compilado en una sola URL con HTTPS.", { x: 5.3, y: 3.9, w: 4, h: 0.75, fontSize: 12, color: COL.text, valign: "top" });
    badge(s, "Leonardo"); num(s, n);
    s.addNotes("LEONARDO: PERN es PostgreSQL, Express, React y Node. El navegador carga React; React llama a la API de Express con Axios; Express consulta PostgreSQL en Neon. En desarrollo son dos servidores con el proxy de Vite; en producción, en Render, Express sirve la API y React en una sola dirección."); }

  // 5 Frontend
  { const s = slide(); title(s, "Frontend: React, Zustand y la vista");
    bullets(s, ["3 páginas: catálogo, producto (/product/:id) y login", "Zustand: estado global de catálogo, formulario y sesión",
      "Formulario reutilizado en alta y edición; muestra el error de la API bajo cada campo",
      "Si la edición falla, se conserva el último dato confirmado", "Tailwind + DaisyUI; React Router; Axios"], { x: 0.5, y: 1.1, w: 4.4, h: 3.6, fontSize: 14 });
    await pic(s, "hu03_react_error.jpg", 5.1, 1.1, 4.4, 3.5);
    tb(s, "Edición fallida: error visible y la tarjeta conserva lo guardado", { x: 5.1, y: 4.62, w: 4.4, h: 0.3, fontSize: 10, italic: true, color: COL.muted, align: "center" });
    badge(s, "Leonardo"); num(s, n);
    s.addNotes("LEONARDO: El frontend está hecho con React y Vite. Tres páginas: catálogo, producto y login. Zustand guarda la lista, el formulario y la sesión. Si una edición falla, la pantalla conserva el último dato confirmado: guardamos dos copias, lo confirmado y lo que el usuario escribe; solo un 200 actualiza lo confirmado. → Paso a Andrés."); }

  // 6 Base de datos
  { const s = slide(COL.light); title(s, "Base de datos: PostgreSQL en Neon");
    card(s, 0.5, 1.1, 4.6, 3.6, COL.ink);
    tb(s, "CREATE TABLE products (\n  id         SERIAL PRIMARY KEY,\n  name       VARCHAR(255) NOT NULL\n             CHECK (length(trim(name)) > 0),\n  price      NUMERIC(10,2) NOT NULL\n             CHECK (price > 0),\n  image      VARCHAR(500) NOT NULL,\n  created_at TIMESTAMP DEFAULT now()\n);",
      { x: 0.7, y: 1.25, w: 4.3, h: 3.3, fontSize: 11, color: COL.white, fontFace: "Courier New", valign: "top" });
    bullets(s, ["NUMERIC(10,2) y no FLOAT: el dinero debe ser exacto", "CHECK: la base rechaza precio ≤ 0 y nombre vacío (2ª capa)",
      "Tabla users: correo único, hash bcrypt y rol (admin / usuario)", "SQL directo, sin ORM; consultas parametrizadas"], { x: 5.4, y: 1.15, w: 4.1, h: 3.5, fontSize: 14 });
    badge(s, "Andrés"); num(s, n);
    s.addNotes("ANDRÉS: Usamos PostgreSQL en Neon. La tabla products tiene id autoincrementable, nombre, precio, imagen y fecha. El precio es NUMERIC con dos decimales y no FLOAT, porque el dinero debe ser exacto. Las reglas CHECK hacen que la base rechace datos malos aunque algo saltara la API. La tabla users guarda correo, el hash de la contraseña y el rol."); }

  // 7 Backend
  { const s = slide(); title(s, "Backend: ruta → middlewares → controlador");
    const st = [["Ruta", "Solo encadena filtros", COL.muted], ["requireAuth", "¿Quién eres? → 401", COL.red], ["requireRole", "¿Eres admin? → 403", COL.amber],
      ["validate (Zod)", "¿Datos válidos? → 400", COL.teal], ["Controlador", "Consulta Neon y responde", COL.violet]];
    st.forEach((t, i) => { const x = 0.5 + i * 1.84; card(s, x, 1.3, 1.64, 1.75);
      s.addShape(pres.shapes.OVAL, { x: x + 0.57, y: 1.45, w: 0.5, h: 0.5, fill: { color: t[2] }, line: { color: t[2] } });
      tb(s, String(i + 1), { x: x + 0.57, y: 1.45, w: 0.5, h: 0.5, fontSize: 15, bold: true, color: COL.white, align: "center", valign: "middle" });
      tb(s, t[0], { x: x + 0.05, y: 2.05, w: 1.54, h: 0.4, fontSize: 14, bold: true, color: COL.ink, align: "center" });
      tb(s, t[1], { x: x + 0.08, y: 2.45, w: 1.48, h: 0.55, fontSize: 11, color: COL.text, align: "center", valign: "top" }); });
    bullets(s, ["Además: express.json, cookieParser, cors (solo React), helmet (encabezados de seguridad y CSP), morgan (bitácora)",
      "app.js exporta la app sin abrir puerto → Supertest la prueba; server.js solo hace listen"], { x: 0.5, y: 3.35, w: 9, h: 1.4, fontSize: 14 });
    badge(s, "Andrés"); num(s, n);
    s.addNotes("ANDRÉS: Separamos responsabilidades. Las rutas solo encadenan filtros. Cada petición de escritura pasa por requireAuth (401), requireRole (403) y validate con Zod (400). Solo si pasa los tres llega al controlador, que hace la consulta. También usamos cors, helmet y morgan."); }

  // 8 Validación
  { const s = slide(COL.light); title(s, "Validación con Zod y el DTO");
    const v = [[fa.FaCheckCircle, COL.teal, "Reglas del DTO", "Nombre sin espacios, precio > 0, imagen https"], [fa.FaBan, COL.red, "Campos extra → 400", ".strict(): id o role no se aceptan"],
      [fa.FaShieldAlt, COL.violet, "Consultas parametrizadas", "sql`… ${valor}` → $1: sin inyección SQL"]];
    for (let i = 0; i < 3; i++) { const y = 1.15 + i * 1.15; await circle(s, v[i][0], 0.5, y, 0.7, v[i][1]);
      tb(s, v[i][2], { x: 1.4, y, w: 3.6, h: 0.38, fontSize: 16, bold: true, color: COL.ink });
      tb(s, v[i][3], { x: 1.4, y: y + 0.38, w: 3.6, h: 0.5, fontSize: 12, color: COL.text }); }
    await pic(s, "pm_post_400.jpg", 5.2, 1.1, 4.3, 3.3);
    tb(s, "Postman: precio −50 → 400 con errors.price", { x: 5.2, y: 4.45, w: 4.3, h: 0.3, fontSize: 10, italic: true, color: COL.muted, align: "center" });
    badge(s, "Andrés"); num(s, n);
    s.addNotes("ANDRÉS: El DTO define exactamente qué campos aceptamos: nombre sin espacios sobrantes, precio mayor que cero e imagen https. Si llega un campo extra se rechaza. Todas las consultas son parametrizadas: los valores viajan separados del SQL, así evitamos inyección SQL."); }

  // 9 CRUD
  { const s = slide(); title(s, "CRUD y códigos de estado");
    const H = (t) => ({ text: t, options: { bold: true, color: COL.white, fill: { color: COL.ink } } });
    const ok = (t) => ({ text: t, options: { color: COL.green, bold: true } }); const no = (t) => ({ text: t, options: { color: COL.red, bold: true } });
    s.addTable([[H("Método y ruta"), H("Historia"), H("Éxito"), H("Errores")],
      ["GET /api/products", "HU01", ok("200 (vacío = [ ])"), "500"],
      ["POST /api/products", "HU02", ok("201"), no("400 · 401 · 403")],
      ["PUT /api/products/:id", "HU03", ok("200"), no("400 · 401 · 403 · 404")],
      ["DELETE /api/products/:id", "HU04", ok("200"), no("400 · 401 · 403 · 404")]],
      { x: 0.5, y: 1.1, w: 9, colW: [3, 1.3, 2, 2.7], fontSize: 14, color: COL.text, border: { type: "solid", pt: 1, color: "E0E7FF" }, rowH: 0.45 });
    bullets(s, ["RETURNING: si no hay fila afectada → 404", "ID con formato inválido (abc, 0, −3) → 400 sin tocar la base",
      "Respuesta siempre igual: { success, data } o { success: false, message, errors }"], { x: 0.5, y: 3.5, w: 9, h: 1.3, fontSize: 14 });
    badge(s, "Andrés"); num(s, n);
    s.addNotes("ANDRÉS: GET consulta, POST crea con 201, PUT edita con el formulario completo, DELETE elimina. Con RETURNING sabemos si existía: si no, 404. Un ID con formato inválido responde 400 sin tocar la base. Siempre respondemos con success y data. → Paso a Benjamin."); }

  // 10 Demo
  { const s = slide(COL.ink); title(s, "Demostración en vivo", true);
    tb(s, "catalogo-pern.onrender.com", { x: 0.5, y: 0.95, w: 9, h: 0.35, fontSize: 16, color: "A5B4FC", fontFace: "Courier New" });
    const d = [[fa.FaEye, "Visitante", "Solo consulta"], [fa.FaTimesCircle, "Login fallido", "Mensaje genérico"], [fa.FaUserShield, "Admin", "Agregar, editar, eliminar"],
      [fa.FaExclamationTriangle, "Validación", "Precio −5 → error"], [fa.FaUndo, "Edición fallida", "Conserva lo guardado"], [fa.FaTrashAlt, "Eliminar", "Cancelar / confirmar"]];
    for (let i = 0; i < 6; i++) { const x = 0.5 + (i % 3) * 3.05, y = 1.5 + Math.floor(i / 3) * 1.55;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 2.85, h: 1.35, rectRadius: 0.1, fill: { color: COL.card2 }, line: { color: "4338CA", width: 1 } });
      await circle(s, d[i][0], x + 0.2, y + 0.35, 0.6, COL.violet);
      tb(s, (i + 1) + ". " + d[i][1], { x: x + 0.95, y: y + 0.25, w: 1.85, h: 0.4, fontSize: 15, bold: true, color: COL.white });
      tb(s, d[i][2], { x: x + 0.95, y: y + 0.68, w: 1.85, h: 0.5, fontSize: 12, color: "C7D2FE", valign: "top" }); }
    badge(s, "Benjamin", true); num(s, n, true);
    s.addNotes("BENJAMIN (DEMO): 1) Sin sesión: solo consulta. 2) Contraseña incorrecta: mensaje genérico. 3) Admin: aparecen los botones. 4) Agregar con precio -5: error del campo; corregir y registrar. 5) Editar con precio 0: error y se conserva lo guardado; luego editar bien. 6) Eliminar: Cancelar no hace nada; Eliminar lo borra, también al recargar. No proyectar la contraseña. Si tarda: el plan gratuito está despertando."); }

  // 11 Login investigación
  { const s = slide(); title(s, "Login: investigación y decisión");
    const o = [["JWT en localStorage", "Un script inyectado (XSS) puede robar el token", "Descartada", COL.red, COL.white],
      ["Sesión en servidor", "Requiere tabla de sesiones o Redis", "Descartada", COL.red, COL.white],
      ["JWT en cookie httpOnly", "JavaScript no la lee; SameSite=Strict contra CSRF", "Elegida", COL.green, "ECFDF5"]];
    o.forEach((r, i) => { const y = 1.15 + i * 0.95; card(s, 0.5, y, 5.6, 0.8, r[4]);
      tb(s, r[0], { x: 0.7, y: y + 0.08, w: 3.6, h: 0.35, fontSize: 16, bold: true, color: COL.ink });
      tb(s, r[1], { x: 0.7, y: y + 0.43, w: 4, h: 0.3, fontSize: 12, color: COL.muted });
      tb(s, r[2], { x: 4.6, y: y + 0.2, w: 1.35, h: 0.4, fontSize: 14, bold: true, color: r[3], align: "right" }); });
    await circle(s, fa.FaLock, 6.5, 1.15, 0.7, COL.violet);
    tb(s, "OWASP", { x: 7.35, y: 1.25, w: 2, h: 0.5, fontSize: 18, bold: true, color: COL.ink, valign: "middle" });
    bullets(s, ["bcrypt costo 12, nunca texto plano", "Mismo mensaje si falla correo o contraseña", "10 intentos / 15 min → 429", "Sesión de 2 horas"], { x: 6.5, y: 2.05, w: 3.1, h: 2.6, fontSize: 13 });
    badge(s, "Benjamin"); num(s, n);
    s.addNotes("BENJAMIN: Investigamos tres formas de mantener la sesión. localStorage es lo más común, pero si alguien inyecta un script lo roba. Las sesiones en servidor requieren otra tabla o Redis. Elegimos un JWT en cookie httpOnly: JavaScript no la puede leer y con SameSite Strict no se envía desde otros sitios. Seguimos OWASP."); }

  // 12 Flujo de login
  { const s = slide(COL.light); title(s, "Flujo de inicio de sesión");
    const f = [["Límite", "10 intentos / 15 min"], ["Zod", "Correo válido"], ["Buscar", "SELECT por correo"], ["bcrypt", "Comparar hash"], ["JWT", "id, nombre, rol · 2 h"], ["Cookie", "HttpOnly · Strict · Secure"]];
    f.forEach((t, i) => { const x = 0.5 + i * 1.53; card(s, x, 1.3, 1.38, 1.55);
      s.addShape(pres.shapes.OVAL, { x: x + 0.44, y: 1.42, w: 0.5, h: 0.5, fill: { color: COL.violet }, line: { color: COL.violet } });
      tb(s, String(i + 1), { x: x + 0.44, y: 1.42, w: 0.5, h: 0.5, fontSize: 15, bold: true, color: COL.white, align: "center", valign: "middle" });
      tb(s, t[0], { x: x + 0.05, y: 2.0, w: 1.28, h: 0.35, fontSize: 14, bold: true, color: COL.ink, align: "center" });
      tb(s, t[1], { x: x + 0.06, y: 2.35, w: 1.26, h: 0.45, fontSize: 10.5, color: COL.text, align: "center", valign: "top" }); });
    card(s, 0.5, 3.2, 9, 1.45);
    tb(s, [{ text: "Después: ", options: { bold: true, color: COL.violet } }, { text: "el navegador envía la cookie solo en cada petición. requireAuth verifica firma y expiración; requireRole revisa el rol. React solo guarda nombre y rol (GET /api/auth/me), nunca el token. Logout borra la cookie." }],
      { x: 0.7, y: 3.3, w: 8.6, h: 1.25, fontSize: 14, color: COL.text, valign: "middle" });
    badge(s, "Benjamin"); num(s, n);
    s.addNotes("BENJAMIN: Al iniciar sesión primero se limita a 10 intentos cada 15 minutos; Zod valida el correo; buscamos al usuario y comparamos con bcrypt. Si es correcta firmamos un JWT con id y rol, válido 2 horas, y lo mandamos en la cookie httpOnly. En cada petición el navegador la manda solo."); }

  // 13 Roles y permisos
  { const s = slide(); title(s, "Roles y permisos");
    const H = (t) => ({ text: t, options: { bold: true, color: COL.white, fill: { color: COL.ink }, align: "center" } });
    const ok = (t) => ({ text: t, options: { color: COL.green, bold: true, align: "center" } }); const no = (t) => ({ text: t, options: { color: COL.red, bold: true, align: "center" } });
    s.addTable([[{ text: "Acción", options: { bold: true, color: COL.white, fill: { color: COL.ink } } }, H("Visitante"), H("usuario"), H("admin")],
      ["Ver catálogo (GET)", ok("✓ 200"), ok("✓ 200"), ok("✓ 200")], ["Dar de alta (POST)", no("✗ 401"), no("✗ 403"), ok("✓ 201")],
      ["Editar (PUT)", no("✗ 401"), no("✗ 403"), ok("✓ 200")], ["Eliminar (DELETE)", no("✗ 401"), no("✗ 403"), ok("✓ 200")]],
      { x: 0.5, y: 1.1, w: 5.6, colW: [2.2, 1.13, 1.13, 1.14], fontSize: 14, color: COL.text, border: { type: "solid", pt: 1, color: "E0E7FF" }, rowH: 0.48 });
    card(s, 6.4, 1.1, 3.1, 1.6, COL.light);
    tb(s, [{ text: "401", options: { bold: true, color: COL.red } }, { text: " = ¿quién eres?\n", options: {} }, { text: "403", options: { bold: true, color: COL.red } }, { text: " = no tienes permiso", options: {} }],
      { x: 6.6, y: 1.25, w: 2.8, h: 1.3, fontSize: 16, color: COL.text, valign: "middle" });
    bullets(s, ["Ocultar botones es comodidad; decide la API", "Token alterado → firma inválida → 401"], { x: 6.4, y: 2.9, w: 3.1, h: 1.7, fontSize: 13 });
    badge(s, "Benjamin"); num(s, n);
    s.addNotes("BENJAMIN: Tres perfiles: visitante y usuario solo consultan; el admin crea, edita y elimina. 401 es no sé quién eres; 403 es sé quién eres pero no tienes permiso. Ocultar botones es comodidad: decide la API. Si alguien altera el token, la firma no coincide y recibe 401."); }

  // 14 Pruebas
  { const s = slide(COL.light); title(s, "Pruebas automatizadas");
    card(s, 0.5, 1.1, 2.6, 1.7);
    tb(s, "62", { x: 0.5, y: 1.15, w: 2.6, h: 0.95, fontSize: 58, bold: true, color: COL.violet, align: "center" });
    tb(s, "pruebas · 6 archivos · todas pasan", { x: 0.6, y: 2.1, w: 2.4, h: 0.6, fontSize: 12, color: COL.text, align: "center" });
    const H = (t) => ({ text: t, options: { bold: true, color: COL.white, fill: { color: COL.ink } } });
    s.addTable([[H("Archivo"), H("#")], ["products.get", "3"], ["products.post", "15"], ["products.put", "13"], ["products.delete", "6"], ["auth", "12"], ["permisos", "13"]],
      { x: 3.4, y: 1.1, w: 2.8, colW: [2.2, 0.6], fontSize: 12, color: COL.text, fill: { color: COL.white }, border: { type: "solid", pt: 1, color: "E0E7FF" }, rowH: 0.36 });
    bullets(s, ["Jest + Supertest contra la app real", "La base se reemplaza por un doble de prueba (mock)", "Verifican que el SQL va parametrizado",
      "Las 3 de la práctica: sin sesión 401 · usuario 403 · admin 201/200"], { x: 6.5, y: 1.1, w: 3.0, h: 3.6, fontSize: 13 });
    tb(s, "cd backend && npm test", { x: 0.5, y: 3.1, w: 2.6, h: 0.4, fontSize: 12, color: COL.ink, fontFace: "Courier New", align: "center" });
    badge(s, "Benjamin"); num(s, n);
    s.addNotes("BENJAMIN: Tenemos 62 pruebas con Jest y Supertest. Reemplazamos la base por un doble de prueba, así son rápidas y simulamos fallos. Cubren cada historia y el login, incluidas las 3 de la práctica: sin sesión 401, usuario 403, admin autorizado. (Opcional: correr npm test.) → Paso a Juan Diego."); }

  // 15 Render
  { const s = slide(); title(s, "Publicación en Render");
    bullets(s, ["render.yaml (Blueprint): build compila React, start arranca Express", "Una sola URL con HTTPS: API en /api y React en lo demás",
      "Secretos en variables de Render: DATABASE_URL (escrita a mano) y JWT_SECRET (generada)", "Plan gratuito: se duerme tras 15 min sin uso"], { x: 0.5, y: 1.1, w: 4.4, h: 3.6, fontSize: 14 });
    await pic(s, "render_live.jpg", 5.1, 1.1, 4.4, 3.4);
    tb(s, "Servicio catalogo-pern en estado Live", { x: 5.1, y: 4.55, w: 4.4, h: 0.3, fontSize: 10, italic: true, color: COL.muted, align: "center" });
    badge(s, "Juan Diego"); num(s, n);
    s.addNotes("JUAN DIEGO: La app está publicada en Render con render.yaml. Render instala todo, compila React y arranca Express, que sirve la API y la interfaz en una sola dirección con HTTPS. Los secretos están en variables de entorno de Render, nunca en el repositorio."); }

  // 16 Proceso ágil
  { const s = slide(COL.light); title(s, "Proceso de trabajo");
    const c = ["Pendiente", "Lista", "En desarrollo", "En revisión", "Liberada"], cc = [COL.muted, "94A3B8", COL.amber, COL.violet, COL.green];
    c.forEach((t, i) => { const x = 0.5 + i * 1.84;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.1, w: 1.64, h: 0.5, rectRadius: 0.08, fill: { color: cc[i] }, line: { color: cc[i] } });
      tb(s, t, { x, y: 1.1, w: 1.64, h: 0.5, fontSize: 13, bold: true, color: COL.white, align: "center", valign: "middle" }); });
    bullets(s, ["Historias de usuario con criterios de aceptación (HU01–HU05, INV01)", "Una rama y un pull request por historia; “Closes #n”",
      "Otro integrante revisa y aprueba antes de integrar a main", "Etiquetas u4-j1 a u4-j5: cada jornada liberada"], { x: 0.5, y: 1.9, w: 4.5, h: 2.8, fontSize: 14 });
    await pic(s, "tablero_final.jpg", 5.3, 1.85, 4.2, 2.9);
    badge(s, "Juan Diego"); num(s, n);
    s.addNotes("JUAN DIEGO: Organizamos el trabajo en historias de usuario en un tablero de GitHub Projects con cinco columnas. Cada historia tuvo su rama y su pull request; otro integrante lo revisó y aprobó antes de integrarlo, y cada jornada quedó etiquetada de u4-j1 a u4-j5. Al integrar, la tarjeta pasa sola a Liberada."); }

  // 17 Resultados
  { const s = slide(); title(s, "Resultados y mejoras futuras");
    [["6", "historias liberadas"], ["62", "pruebas pasan"], ["3", "roles con permisos"]].forEach((t, i) => { const x = 0.5 + i * 3.05;
      card(s, x, 1.1, 2.8, 1.5);
      tb(s, t[0], { x, y: 1.15, w: 2.8, h: 0.85, fontSize: 48, bold: true, color: COL.violet, align: "center" });
      tb(s, t[1], { x, y: 2.0, w: 2.8, h: 0.4, fontSize: 14, color: COL.text, align: "center" }); });
    tb(s, "Mejoras futuras", { x: 0.5, y: 2.9, w: 9, h: 0.4, fontSize: 18, bold: true, color: COL.ink });
    bullets(s, ["Búsqueda y paginación del catálogo", "Subir imágenes en lugar de URL", "Registro de usuarios con confirmación por correo", "Correr las pruebas en cada PR (GitHub Actions)"],
      { x: 0.5, y: 3.35, w: 9, h: 1.4, fontSize: 14 });
    badge(s, "Juan Diego"); num(s, n);
    s.addNotes("JUAN DIEGO: Resultado: seis historias liberadas, 62 pruebas pasando y la app en línea con acceso por roles. Como mejoras: búsqueda y paginación, subir imágenes, registro de usuarios y correr las pruebas automáticamente en cada pull request."); }

  // 18 Gracias
  { const s = slide(COL.ink);
    tb(s, "¡Gracias!", { x: 0.5, y: 1.3, w: 9, h: 1.0, fontSize: 54, bold: true, color: COL.white, align: "center" });
    tb(s, "¿Preguntas?", { x: 0.5, y: 2.3, w: 9, h: 0.6, fontSize: 26, color: "C7D2FE", align: "center" });
    tb(s, "catalogo-pern.onrender.com  ·  github.com/Br-Benja/catalogo-pern", { x: 0.5, y: 3.2, w: 9, h: 0.4, fontSize: 14, color: "A5B4FC", align: "center", fontFace: "Courier New" });
    badge(s, "Juan Diego", true); num(s, n, true);
    s.addNotes("JUAN DIEGO: Gracias por su atención. ¿Tienen preguntas? (Cada quien responde lo de su parte.)"); }

  const out = path.resolve(__dirname, "../../Presentacion_Exposicion_Clase.pptx");
  await pres.writeFile({ fileName: out });
  console.log("OK", out, n, "diapositivas");
})();
