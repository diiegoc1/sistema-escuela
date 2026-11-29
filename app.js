// sistema cuotas - NO TOCAR sin avisar a Martin
var d = JSON.parse(localStorage.getItem("datos_escuela")) || {
  alumnos: [
    {
      id: 1,
      nombre: "Sofía",
      apellido: "Gómez",
      instrumento: "Piano",
      cuota: "18000",
    },
    {
      id: 2,
      nombre: "Tomás",
      apellido: "Núñez",
      instrumento: "Guitarra",
      cuota: "15000",
    },
    {
      id: 3,
      nombre: "Valentina",
      apellido: "Álvarez",
      instrumento: "Canto",
      cuota: "15000",
    },
    {
      id: 4,
      nombre: "Mateo",
      apellido: "Pérez",
      instrumento: "Batería",
      cuota: "20000",
    },
    {
      id: 5,
      nombre: "Lucas",
      apellido: "Gimenez",
      instrumento: "Guitarra",
      cuota: "15000",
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
  var h = "";
  for (var i = 0; i < l.length; i++) {
    h +=
      "<tr><td>" +
      l[i].apellido +
      ", " +
      l[i].nombre +
      "</td><td>" +
      l[i].instrumento +
      "</td><td>$" +
      l[i].cuota +
      "</td>";
    h +=
      "<td><button onclick='cobrar(" +
      l[i].id +
      ")'>Cobrar</button> <button onclick='borrar(" +
      i +
      ")'>Borrar</button></td></tr>";
  }
  document.getElementById("lista").innerHTML = h;
  var s = "";
  for (var j = 0; j < d.alumnos.length; j++) {
    s +=
      "<option value='" +
      d.alumnos[j].id +
      "'>" +
      d.alumnos[j].apellido +
      ", " +
      d.alumnos[j].nombre +
      "</option>";
  }
  document.getElementById("alumno").innerHTML = s;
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
  listar();
}

function borrar(i) {
  if (confirm("¿Borrar alumno?")) {
    d.alumnos.splice(i, 1);
    g();
    listar();
  }
}

function cobrar(id) {
  document.getElementById("alumno").value = id;
  proxima();
  document.getElementById("fecha").focus();
}

function proxima() {
  var id = document.getElementById("alumno").value;
  var a = d.alumnos.find(function (x) {
    return x.id == id;
  });
  if (!a) {
    document.getElementById("info").innerHTML = "";
    return;
  }
  var ps = d.pagos.filter(function (p) {
    return p.alumnoId == a.id;
  });
  var mes;
  if (ps.length > 0) mes = mesSiguiente(ps[ps.length - 1].mes);
  else
    mes = mesDe(
      document.getElementById("fecha").value ||
        new Date().toISOString().slice(0, 10),
    );
  var f = document.getElementById("fecha").value;
  var txt = "Cuota a cobrar: " + mes + " - $" + a.cuota;
  if (f != "") {
    var r = recargo(f, a.cuota);
    if (r > 0) txt += " + recargo $" + r;
  }
  document.getElementById("info").innerHTML = txt;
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
  var ps = d.pagos.filter(function (p) {
    return p.alumnoId == a.id;
  });
  var mes;
  if (ps.length > 0) mes = mesSiguiente(ps[ps.length - 1].mes);
  else mes = mesDe(f);
  var imp = Number(a.cuota) + recargo(f, a.cuota);
  var r = recargo(f, a.cuota);
  if (r > 0) imp = imp * 1 + r;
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
  var t = 0;
  var h = "";
  for (var i = 0; i < d.pagos.length; i++) {
    if (d.pagos[i].fecha && mesDe(d.pagos[i].fecha) == m) {
      t = t + Number(d.pagos[i].importe);
      h +=
        "<tr><td>" +
        d.pagos[i].fecha +
        "</td><td>" +
        d.pagos[i].nombre +
        "</td><td>" +
        d.pagos[i].mes +
        "</td><td>$" +
        d.pagos[i].importe +
        "</td></tr>";
    }
  }
  document.getElementById("pagos").innerHTML = h;
  document.getElementById("total").innerHTML = t;
}

document.getElementById("mes").value = mesDe(
  new Date().toISOString().slice(0, 10),
);
listar();
