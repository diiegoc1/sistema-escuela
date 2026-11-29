// Reglas del negocio de la escuela: funciones puras, por eso se pueden probar.
const DIA_VENCIMIENTO = 10; // se puede pagar sin recargo hasta el día 10 inclusive
const RECARGO_MORA = 0.1; // 10%
const DESCUENTO_HERMANO = 0.1; // 10% para hermanos

function recargo(fecha, importe) {
  const dia = Number(fecha.split("-")[2]);
  return dia > DIA_VENCIMIENTO ? Math.round(importe * RECARGO_MORA) : 0;
}

function mesDe(fecha) {
  const [anio, mes] = fecha.split("-");
  return Number(mes) + "/" + anio;
}

function mesSiguiente(mes) {
  const [m, a] = mes.split("/").map(Number);
  return m === 12 ? "1/" + (a + 1) : m + 1 + "/" + a;
}

function normalizar(texto) {
  return String(texto).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function importeConDescuento(cuota, esHermano) {
  const importe = Number(cuota);
  return esHermano ? Math.round(importe * (1 - DESCUENTO_HERMANO)) : importe;
}

if (typeof module !== "undefined") module.exports = { recargo, mesDe, mesSiguiente, normalizar, importeConDescuento };
