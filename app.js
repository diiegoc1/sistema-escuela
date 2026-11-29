// sistema cuotas - NO TOCAR sin avisar a Martin
var d = JSON.parse(localStorage.getItem("datos_escuela")) || {
  alumnos: [
    {
      id: 1,
      nombre: "Sofía",
      apellido: "Gómez",
      instrumento: "Piano",
      cuota: "18000",
      esHermano: false,
    },
    {
      id: 2,
      nombre: "Tomás",
      apellido: "Núñez",
      instrumento: "Guitarra",
      cuota: "15000",
      esHermano: false,
    },
    {
      id: 3,
      nombre: "Valentina",
      apellido: "Álvarez",
      instrumento: "Canto",
      cuota: "15000",
      esHermano: false,
    },
    {
      id: 4,
      nombre: "Mateo",
      apellido: "Pérez",
      instrumento: "Batería",
      cuota: "20000",
      esHermano: false,
    },
    {
      id: 5,
      nombre: "Lucas",
      apellido: "Gimenez",
      instrumento: "Guitarra",
      cuota: "15000",
      esHermano: false,
    },
  ],
  pagos: [],
};

function g() {
  localStorage.setItem("datos_escuela", JSON.stringify(d));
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

function agregar() {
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
  d.alumnos.push(a);
  g();
  document.getElementById("nombre").value = "";
  document.getElementById("apellido").value = "";
  document.getElementById("instrumento").value = "";
  document.getElementById("cuota").value = "";
  document.getElementById("hermano").checked = false;
  listar();
}

function borrar(id) {
  if (!confirm("¿Borrar alumno?")) return;
  d.alumnos = d.alumnos.filter(function (a) {
    return a.id !== id;
  });
  g();
  listar();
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

function registrarPago() {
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
  var imp = base + recargo(f, base);
  d.pagos.push({
    alumnoId: a.id,
    nombre: a.apellido + ", " + a.nombre,
    mes: mes,
    fecha: f,
    importe: imp,
  });
  g();
  document.getElementById("mes").value = mesDe(f);
  listar();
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

document.getElementById("mes").value = mesDe(
  new Date().toISOString().slice(0, 10),
);
listar();
