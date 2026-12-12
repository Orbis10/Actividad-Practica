// CRUD genérico: opera sobre una tabla EXISTENTE en el proyecto compartido del profesor.
// No crea tablas ni presupone columnas. El nombre de tabla se debe indicar.
const SUPABASE_URL = "https://hypxybgvxvpwfqflijty.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_x6A2XiGzM9F2Qlk9xwBUvA_UK3HoJJz";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const conexionForm = document.getElementById("conexion-form");
const tablaInput = document.getElementById("tabla");
const datosInput = document.getElementById("datos");
const pkColumna = document.getElementById("pk-columna");
const pkValor = document.getElementById("pk-valor");
const mensaje = document.getElementById("crud-mensaje");
const lista = document.getElementById("registros");
let tablaActual = "usuariosAunar";

function avisar(texto, tipo = "") {
  mensaje.textContent = texto;
  mensaje.className = "form-message" + (tipo ? " " + tipo : "");
}
function tablaValida() {
  const nombre = tablaActual.trim();
  if (!nombre) { avisar("No se ha definido la tabla usuariosAunar.", "error"); return false; }
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(nombre)) { avisar("Nombre de tabla no válido. Usa el nombre simple de la tabla, sin espacios.", "error"); return false; }
  return true;
}
function leerDatos() {
  let objeto;
  try { objeto = JSON.parse(datosInput.value); }
  catch { throw new Error("El contenido debe ser JSON válido."); }
  if (!objeto || Array.isArray(objeto) || typeof objeto !== "object") throw new Error("Los datos deben ser un objeto JSON, por ejemplo { \"campo\": \"valor\" }.");
  return objeto;
}
function describirError(error) {
  const m = (error.message || "").toLowerCase();
  if (m.includes("does not exist") || m.includes("schema cache") || m.includes("could not find the table")) return "No se encontró esa tabla en la API de Supabase. Verifica el nombre y que esté expuesta en el esquema API.";
  if (error.code === "42501" || m.includes("row-level security") || m.includes("permission denied")) return "Supabase rechazó la operación por permisos o políticas RLS.";
  if (m.includes("failed to fetch")) return "No se pudo conectar con Supabase. Comprueba la conexión a internet y la URL del proyecto.";
  return error.message || "Supabase no pudo completar la operación.";
}
function valorCelda(valor) {
  if (valor === null) return "NULL";
  if (typeof valor === "object") return JSON.stringify(valor);
  return String(valor);
}
function seleccionarRegistro(registro) {
  datosInput.value = JSON.stringify(registro, null, 2);
  const claves = Object.keys(registro);
  const sugerida = claves.find(k => k === "id") || claves.find(k => /(^id$|_id$)/i.test(k)) || "";
  pkColumna.value = sugerida;
  pkValor.value = sugerida ? valorCelda(registro[sugerida]) : "";
  avisar(sugerida ? "Registro cargado. Revisa los campos y confirma la columna/valor de clave primaria." : "Registro cargado. Esta fila no tiene una columna id evidente; indica manualmente su clave primaria.", "success");
}
async function consultar() {
  if (!tablaValida()) return;
  lista.textContent = "Consultando tabla...";
  const { data, error } = await supabaseClient.from(tablaActual).select("*").limit(100);
  if (error) { lista.textContent = describirError(error); avisar(describirError(error), "error"); return; }
  if (!data || data.length === 0) { lista.textContent = "La consulta fue correcta, pero la tabla no contiene registros visibles o las políticas no permiten verlos."; avisar("Consulta completada.", "success"); return; }
  lista.replaceChildren();
  data.forEach((fila, indice) => {
    const card = document.createElement("article");
    card.className = "crud-record";
    const pre = document.createElement("pre");
    pre.style.whiteSpace = "pre-wrap";
    pre.style.overflowWrap = "anywhere";
    pre.textContent = JSON.stringify(fila, null, 2);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Seleccionar registro " + (indice + 1);
    btn.addEventListener("click", () => seleccionarRegistro(fila));
    card.append(pre, btn);
    lista.append(card);
  });
  avisar("Consulta completada: " + data.length + " registro(s) visibles. Se muestran como máximo 100.", "success");
}
async function insertar() {
  if (!tablaValida()) return;
  try {
    const payload = leerDatos();
    const { data, error } = await supabaseClient.from(tablaActual).insert(payload).select("*").maybeSingle();
    if (error) throw error;
    if (!data) { avisar("Solicitud enviada, pero Supabase no devolvió una fila insertada. No se puede confirmar el resultado.", "error"); return; }
    avisar("Registro insertado correctamente.", "success");
    await consultar();
  } catch (e) { avisar(describirError(e), "error"); }
}
function filtroPrimario() {
  const columna = pkColumna.value.trim();
  const valor = pkValor.value;
  if (!columna || !valor) throw new Error("Indica la columna y el valor de la clave primaria. Selecciona una fila para rellenarlos si tiene una columna id.");
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(columna)) throw new Error("El nombre de la columna de clave primaria no es válido.");
  return { columna, valor };
}
async function actualizar() {
  if (!tablaValida()) return;
  try {
    const payload = leerDatos();
    const { columna, valor } = filtroPrimario();
    delete payload[columna];
    const { data, error } = await supabaseClient.from(tablaActual).update(payload).eq(columna, valor).select("*").maybeSingle();
    if (error) throw error;
    if (!data) { avisar("No se actualizó ninguna fila visible. Comprueba la clave primaria y los permisos.", "error"); return; }
    avisar("Registro actualizado correctamente.", "success");
    await consultar();
  } catch (e) { avisar(describirError(e), "error"); }
}
async function borrar() {
  if (!tablaValida()) return;
  try {
    const { columna, valor } = filtroPrimario();
    if (!window.confirm("¿Seguro que deseas borrar el registro donde " + columna + " = " + valor + "?")) return;
    const { data, error } = await supabaseClient.from(tablaActual).delete().eq(columna, valor).select("*").maybeSingle();
    if (error) throw error;
    if (!data) { avisar("No se borró ninguna fila. Comprueba la clave primaria y los permisos.", "error"); return; }
    datosInput.value = ""; pkValor.value = "";
    avisar("Registro borrado correctamente.", "success");
    await consultar();
  } catch (e) { avisar(describirError(e), "error"); }
}
conexionForm.addEventListener("submit", async e => {
  e.preventDefault();
  tablaActual = tablaInput.value.trim();
  await consultar();
});
document.getElementById("insertar-btn").addEventListener("click", insertar);
document.getElementById("actualizar-btn").addEventListener("click", actualizar);
document.getElementById("borrar-btn").addEventListener("click", borrar);
