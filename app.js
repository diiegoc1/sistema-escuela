// Sistema de cuotas: la pantalla y los datos (la fuente de verdad está en Supabase).
import {
  ingresarUsuario,
  salirUsuario,
  alCambiarSesion,
  cargarDatos,
  insertarAlumno,
  borrarAlumno,
  insertarPago,
  migrarLocalStorage,
} from "./js/nube.js";
import { recargo, mesDe, mesSiguiente, normalizar, importeConDescuento } from "./js/reglas.js";

var d = { alumnos: [], pagos: [] };

function mostrarError(e) {
  document.getElementById("app-error").textContent =
    "No se pudo completar la operación: " + (e.message || e);
}

function mostrarSesion(conSesion) {
  document.getElementById("login").hidden = conSesion;
  document.getElementById("app").hidden = !conSesion;
  document.getElementById("login-error").textContent = "";
  document.getElementById("app-error").textContent = "";
}

async function cargar() {
  try {
    d = await cargarDatos();
    document.getElementById("mes").value = mesDe(
      new Date().toISOString().slice(0, 10),
    );
    listar();
  } catch (e) {
    mostrarError(e);
  }
}

async function ingresar() {
  var email = document.getElementById("email").value;
  var password = document.getElementById("password").value;
  try {
    await ingresarUsuario(email, password);
    document.getElementById("email").value = "";
    document.getElementById("password").value = "";
  } catch (e) {
    document.getElementById("login-error").textContent =
      "No se pudo ingresar: " + (e.message || e);
  }
}

async function salir() {
  try {
    await salirUsuario();
  } catch (e) {
    mostrarError(e);
  }
}

async function migrar() {
  if (!confirm("¿Subir los datos guardados en esta compu a la nube?")) return;
  try {
    var res = await migrarLocalStorage();
    await cargar();
    if (res.yaMigrado) alert("Los datos ya habían sido migrados.");
    else alert("Migrados " + res.alumnos + " alumnos y " + res.pagos + " pagos.");
  } catch (e) {
    mostrarError(e);
  }
}

function listar() {
  var f = normalizar(document.getElementById("buscar").value);
  var l = d.alumnos.filter(function (a) {
    return normalizar(a.apellido + " " + a.nombre).indexOf(f) >= 0;
  });
  var filas = l.map(function (a) {
    var tr = document.createElement("tr");
    celda(tr, a.apellido + ", " + a.nombre + (a.esHermano ? " (hermano)" : ""));
    celda(tr, a.instrumento);
    celda(tr, "$" + a.cuota);
    celda(tr, "").append(
      boton("Cobrar", function () {
        cobrar(a.id);
      }),
      " ",
      boton("Borrar", function () {
        borrar(a.id);
      })
    );
    return tr;
  });
  document.getElementById("lista").replaceChildren(...filas);
  var sel = document.getElementById("alumno");
  sel.replaceChildren(
    ...d.alumnos.map(function (a) {
      return new Option(
        a.apellido + ", " + a.nombre + (a.esHermano ? " (hermano)" : ""),
        a.id
      );
    })
  );
  proxima();
  total();
}

async function agregar() {
  var a = {
    id: Date.now(),
    nombre: document.getElementById("nombre").value,
    apellido: document.getElementById("apellido").value,
    instrumento: document.getElementById("instrumento").value,
    cuota: Number(document.getElementById("cuota").value),
    esHermano: document.getElementById("hermano").checked,
  };
  if (a.nombre == "" || a.apellido == "") {
    alert("Faltan datos");
    return;
  }
  try {
    await insertarAlumno(a);
    d.alumnos.push(a);
    document.getElementById("nombre").value = "";
    document.getElementById("apellido").value = "";
    document.getElementById("instrumento").value = "";
    document.getElementById("cuota").value = "";
    document.getElementById("hermano").checked = false;
    document.getElementById("app-error").textContent = "";
    listar();
  } catch (e) {
    mostrarError(e);
  }
}

async function borrar(id) {
  if (!confirm("¿Borrar alumno?")) return;
  try {
    await borrarAlumno(id);
    d.alumnos = d.alumnos.filter(function (a) {
      return a.id !== id;
    });
    listar();
  } catch (e) {
    mostrarError(e);
  }
}

function cobrar(id) {
  document.getElementById("alumno").value = id;
  proxima();
  document.getElementById("fecha").focus();
}

function mesACobrar(alumno, fecha) {
  var pagos = d.pagos.filter(function (p) {
    return p.alumnoId === alumno.id;
  });
  return pagos.length
    ? mesSiguiente(pagos[pagos.length - 1].mes)
    : mesDe(fecha);
}

function proxima() {
  var id = document.getElementById("alumno").value;
  var a = d.alumnos.find(function (x) {
    return x.id == id;
  });
  if (!a) {
    document.getElementById("info").textContent = "";
    return;
  }
  var f = document.getElementById("fecha").value;
  var mes = mesACobrar(a, f || new Date().toISOString().slice(0, 10));
  var base = importeConDescuento(a.cuota, a.esHermano);
  var txt = "Cuota a cobrar: " + mes + " - $" + base;
  if (f != "") {
    var r = recargo(f, base);
    if (r > 0) txt += " + recargo $" + r;
  }
  document.getElementById("info").textContent = txt;
}

async function registrarPago() {
  var id = document.getElementById("alumno").value;
  var a = d.alumnos.find(function (x) {
    return x.id == id;
  });
  var f = document.getElementById("fecha").value;
  if (f == "") {
    alert("Poné la fecha");
    return;
  }
  var mes = mesACobrar(a, f || new Date().toISOString().slice(0, 10));
  var base = importeConDescuento(a.cuota, a.esHermano);
  var pago = {
    alumnoId: a.id,
    nombre: a.apellido + ", " + a.nombre,
    mes: mes,
    fecha: f,
    importe: base + recargo(f, base),
  };
  try {
    await insertarPago(pago);
    d.pagos.push(pago);
    document.getElementById("mes").value = mesDe(f);
    listar();
  } catch (e) {
    mostrarError(e);
  }
}

function total() {
  var m = document.getElementById("mes").value;
  var delMes = d.pagos.filter(function (p) {
    return p.fecha && mesDe(p.fecha) == m;
  });
  var filas = delMes.map(function (p) {
    var tr = document.createElement("tr");
    celda(tr, p.fecha);
    celda(tr, p.nombre);
    celda(tr, p.mes);
    celda(tr, "$" + p.importe);
    return tr;
  });
  document.getElementById("pagos").replaceChildren(...filas);
  var t = delMes.reduce(function (suma, p) {
    return suma + Number(p.importe);
  }, 0);
  document.getElementById("total").textContent = t;
}

function celda(fila, texto) {
  var td = document.createElement("td");
  td.textContent = texto;
  fila.append(td);
  return td;
}

function boton(texto, alHacerClic) {
  var b = document.createElement("button");
  b.textContent = texto;
  b.addEventListener("click", alHacerClic);
  return b;
}

alCambiarSesion(function (conSesion) {
  mostrarSesion(conSesion);
  if (conSesion) cargar();
  else d = { alumnos: [], pagos: [] };
});

window.listar = listar;
window.agregar = agregar;
window.borrar = borrar;
window.cobrar = cobrar;
window.proxima = proxima;
window.registrarPago = registrarPago;
window.total = total;
window.ingresar = ingresar;
window.salir = salir;
window.migrar = migrar;
