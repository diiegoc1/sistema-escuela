// Reglas del negocio de la escuela: funciones puras, por eso se pueden probar.
// recargo del 10% si paga despues del dia 10
function recargo(fecha, imp) {
  var dia = parseInt(fecha.split("-")[2]);
  if (dia >= 10) return imp * 0.1;
  return 0;
}

function mesDe(fecha) {
  var p = fecha.split("-");
  return parseInt(p[1]) + "/" + p[0];
}

function mesSiguiente(m) {
  var p = m.split("/");
  return parseInt(p[0]) + 1 + "/" + p[1];
}

if (typeof module !== "undefined") module.exports = { recargo, mesDe, mesSiguiente };
