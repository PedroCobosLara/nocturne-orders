// Versión demo de Nocturne Orders: funciona sin servidor y guarda los datos en el navegador.
const $ = (id) => document.getElementById(id);
const eur = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });
const ESTADOS = { pendiente: "Pendiente", en_produccion: "En producción", enviado: "Enviado", entregado: "Entregado" };

// Expresiones regulares para validar (son las mismas ideas que usaremos con preg_match en PHP)
const RE = { usuario: /^[A-Za-z0-9_]{3,20}$/, clave: /^.{8,}$/, pedido: /^#\d{3,8}$/, fecha: /^\d{4}-\d{2}-\d{2}/ };

// Escapa texto antes de meterlo en el HTML (evita que un CSV pueda inyectar código)
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Datos de ejemplo (inventados)
const EJEMPLO = [
  ["#1001", "2026-10-03", "Ana Ejemplo", "Angel - Zip Hoodie", 1, 35, "entregado"],
  ["#1002", "2026-10-05", "Luis Ejemplo", "Kill Angel - Hoodie", 1, 35, "entregado"],
  ["#1003", "2026-10-09", "Marta Ejemplo", "Angel - Sweatpants", 1, 30, "entregado"],
  ["#1004", "2026-10-14", "Carlos Ejemplo", "Nocturne Love - Zip Boxy Hoodie", 1, 34.99, "entregado"],
  ["#1005", "2026-10-18", "Sofía Ejemplo", "Leopard - Top", 2, 29.98, "entregado"],
  ["#1006", "2026-10-22", "Diego Ejemplo", "Angel - Zip Hoodie", 1, 35, "enviado"],
  ["#1007", "2026-10-27", "Lucía Ejemplo", "Flower - Sweatpants", 1, 30, "enviado"],
  ["#1008", "2026-11-02", "Pablo Ejemplo", "Angel - Zip Hoodie", 2, 70, "enviado"],
  ["#1009", "2026-11-06", "Irene Ejemplo", "NS - Camo Long Sleeve", 1, 30, "en_produccion"],
  ["#1010", "2026-11-11", "Hugo Ejemplo", "Nocturne Love - Straight Leg Sweatpants", 1, 29.99, "en_produccion"],
  ["#1011", "2026-11-16", "Vera Ejemplo", "Kill Angel - Hoodie", 1, 35, "pendiente"],
  ["#1012", "2026-11-21", "Adrián Ejemplo", "Angel - Sweatpants", 1, 30, "pendiente"],
].map(([n, fecha, cliente, producto, uds, total, estado]) => ({ n, fecha, cliente, producto, uds, total, estado }));

// ---------- Datos guardados en el navegador ----------
let pedidos = null;
try { pedidos = JSON.parse(localStorage.getItem("pedidos")); } catch (e) {}
if (!Array.isArray(pedidos)) pedidos = structuredClone(EJEMPLO);
const guardar = () => { try { localStorage.setItem("pedidos", JSON.stringify(pedidos)); } catch (e) {} };

// ---------- Navegación entre vistas (según el # de la dirección) ----------
const vistas = { login: $("vista-login"), panel: $("vista-panel"), importar: $("vista-importar") };
const sesion = {
  activa: () => { try { return sessionStorage.getItem("demo") === "1"; } catch (e) { return false; } },
  poner: (v) => { try { v ? sessionStorage.setItem("demo", "1") : sessionStorage.removeItem("demo"); } catch (e) {} },
};

function ruta() {
  const dentro = sesion.activa();
  let r = location.hash.slice(1);
  if (!vistas[r] || (!dentro && r !== "login")) r = dentro ? "panel" : "login";
  Object.entries(vistas).forEach(([nombre, el]) => (el.hidden = nombre !== r));
  $("menu").hidden = !dentro;
  if (r === "panel") pintar();
}

// ---------- Panel: filtros, estadísticas, ranking y tabla ----------
function pintar() {
  const q = $("q").value.trim().toLowerCase(), est = $("f-estado").value, d = $("desde").value, h = $("hasta").value;
  const lista = pedidos
    .filter((p) => (!est || p.estado === est) && (!d || p.fecha >= d) && (!h || p.fecha <= h)
      && (!q || `${p.n} ${p.cliente} ${p.producto}`.toLowerCase().includes(q)))
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  const ventas = lista.reduce((s, p) => s + p.total, 0);
  $("s-ventas").textContent = eur.format(ventas);
  $("s-pedidos").textContent = lista.length;
  $("s-ticket").textContent = eur.format(lista.length ? ventas / lista.length : 0);
  $("s-abiertos").textContent = lista.filter((p) => p.estado === "pendiente" || p.estado === "en_produccion").length;

  const uds = {};
  lista.forEach((p) => (uds[p.producto] = (uds[p.producto] || 0) + p.uds));
  const top = Object.entries(uds).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const max = top.length ? top[0][1] : 1;
  $("top").innerHTML = top.length
    ? top.map(([nombre, u]) => `<div class="top-item"><div class="top-t"><span>${esc(nombre)}</span><strong>${u} uds</strong></div><div class="top-bar"><i style="width:${Math.round((u / max) * 100)}%"></i></div></div>`).join("")
    : '<p class="muted">Sin datos todavía.</p>';

  const opciones = (actual) => Object.entries(ESTADOS).map(([k, v]) => `<option value="${k}"${k === actual ? " selected" : ""}>${v}</option>`).join("");
  $("filas").innerHTML = lista.length
    ? lista.map((p) => `<tr><td><strong>${esc(p.n)}</strong></td><td>${p.fecha.split("-").reverse().join("/")}</td><td>${esc(p.cliente)}</td><td>${esc(p.producto)}</td><td>${p.uds}</td><td>${eur.format(p.total)}</td><td><select class="estado s-${p.estado}" data-n="${esc(p.n)}" aria-label="Estado del pedido ${esc(p.n)}">${opciones(p.estado)}</select></td></tr>`).join("")
    : '<tr><td colspan="7" class="muted">No hay pedidos con estos filtros.</td></tr>';
}

["q", "f-estado", "desde", "hasta"].forEach((id) => $(id).addEventListener("input", pintar));
$("limpiar").addEventListener("click", () => {
  ["q", "f-estado", "desde", "hasta"].forEach((id) => ($(id).value = ""));
  pintar();
});
$("filas").addEventListener("change", (e) => {
  if (!e.target.matches("select.estado")) return;
  const p = pedidos.find((x) => x.n === e.target.dataset.n);
  if (p) { p.estado = e.target.value; guardar(); pintar(); }
});

// ---------- Login de la demo (valida el formato, no hay servidor) ----------
$("form-login").addEventListener("submit", (e) => {
  e.preventDefault();
  const error = $("login-error");
  if (!RE.usuario.test($("usuario").value.trim())) error.textContent = "El usuario debe tener entre 3 y 20 letras, números o guiones bajos.";
  else if (!RE.clave.test($("clave").value)) error.textContent = "La contraseña debe tener al menos 8 caracteres.";
  else { error.hidden = true; sesion.poner(true); location.hash = "#panel"; ruta(); return; }
  error.hidden = false;
});
$("salir").addEventListener("click", () => { sesion.poner(false); setTimeout(ruta); });

// ---------- Importar CSV ----------
function leerCSV(texto) {
  const primera = texto.split("\n")[0];
  const sep = primera.split(";").length > primera.split(",").length ? ";" : ","; // Excel usa ; y Shopify usa ,
  const filas = []; let fila = [], campo = "", comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (comillas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') comillas = false;
      else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === sep) { fila.push(campo); campo = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && texto[i + 1] === "\n") i++;
      fila.push(campo); filas.push(fila); fila = []; campo = "";
    } else campo += c;
  }
  if (campo || fila.length) { fila.push(campo); filas.push(fila); }
  return filas;
}

function aviso(texto, tipo) {
  $("aviso").textContent = texto;
  $("aviso").className = "flash " + tipo;
  $("aviso").hidden = false;
}

$("form-import").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = $("csv").files[0];
  if (!f || !/\.csv$/i.test(f.name) || f.size > 2 * 1024 * 1024) return aviso("Sube un archivo .csv de máximo 2 MB.", "err");

  const filas = leerCSV((await f.text()).replace(/^\uFEFF/, ""));
  const cab = (filas.shift() || []).map((c) => c.trim().toLowerCase());
  const col = (fila, nombre) => (fila[cab.indexOf(nombre)] || "").trim();

  // Shopify exporta una fila por prenda: agrupamos por número de pedido
  const nuevos = {}; let ignoradas = 0;
  for (const fila of filas) {
    const n = col(fila, "name");
    if (!RE.pedido.test(n)) { if (fila.some((c) => c.trim())) ignoradas++; continue; }
    const p = (nuevos[n] ??= { n, fecha: "", cliente: "", producto: "", uds: 0, total: 0 });
    p.fecha ||= RE.fecha.test(col(fila, "created at")) ? col(fila, "created at").slice(0, 10) : new Date().toISOString().slice(0, 10);
    p.cliente ||= col(fila, "shipping name") || col(fila, "billing name");
    p.producto ||= col(fila, "lineitem name");
    p.uds += Math.max(1, parseInt(col(fila, "lineitem quantity"), 10) || 1);
    p.total ||= parseFloat(col(fila, "total").replace(",", ".")) || 0;
  }

  const lista = Object.values(nuevos);
  if (!lista.length) return aviso('No se ha encontrado ningún pedido válido. Revisa que el CSV tenga la columna "Name" con números como #1001.', "err");
  lista.forEach((p) => {
    const existente = pedidos.find((x) => x.n === p.n);
    if (existente) Object.assign(existente, p); // actualiza los datos y conserva el estado
    else pedidos.push({ ...p, estado: "pendiente" });
  });
  guardar();
  aviso(`${lista.length} pedidos importados o actualizados.` + (ignoradas ? ` ${ignoradas} filas ignoradas por no tener un número de pedido válido.` : ""), "ok");
});

$("reset").addEventListener("click", () => {
  pedidos = structuredClone(EJEMPLO);
  guardar();
  aviso("Datos de ejemplo restablecidos.", "ok");
});

window.addEventListener("hashchange", ruta);
ruta();
