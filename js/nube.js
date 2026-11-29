// Acceso a Supabase: sesión de la secretaría y datos de alumnos y pagos.
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_KEY,
);

const CLAVE_MIGRADO = "corchea_migrado";

export async function ingresarUsuario(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function salirUsuario() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export function alCambiarSesion(callback) {
  supabase.auth.onAuthStateChange(function (_evento, session) {
    callback(!!session);
  });
}

export async function cargarDatos() {
  const [alumnosRes, pagosRes] = await Promise.all([
    supabase.from("alumnos").select("*"),
    supabase.from("pagos").select("*"),
  ]);
  if (alumnosRes.error) throw alumnosRes.error;
  if (pagosRes.error) throw pagosRes.error;
  return {
    alumnos: (alumnosRes.data || []).map(function (a) {
      return {
        id: Number(a.id),
        nombre: a.nombre,
        apellido: a.apellido,
        instrumento: a.instrumento || "",
        cuota: Number(a.cuota),
        esHermano: !!a.es_hermano,
      };
    }),
    pagos: (pagosRes.data || []).map(function (p) {
      return {
        alumnoId: Number(p.alumno_id),
        nombre: p.nombre,
        mes: p.mes,
        fecha: p.fecha,
        importe: Number(p.importe),
      };
    }),
  };
}

export async function insertarAlumno(a) {
  const { error } = await supabase.from("alumnos").insert({
    id: a.id,
    nombre: a.nombre,
    apellido: a.apellido,
    instrumento: a.instrumento,
    cuota: a.cuota,
    es_hermano: a.esHermano,
  });
  if (error) throw error;
}

export async function borrarAlumno(id) {
  const { error } = await supabase.from("alumnos").delete().eq("id", id);
  if (error) throw error;
}

export async function insertarPago(p) {
  const { error } = await supabase.from("pagos").insert({
    alumno_id: p.alumnoId,
    nombre: p.nombre,
    mes: p.mes,
    fecha: p.fecha,
    importe: p.importe,
  });
  if (error) throw error;
}

export async function migrarLocalStorage() {
  if (localStorage.getItem(CLAVE_MIGRADO)) {
    return { alumnos: 0, pagos: 0, yaMigrado: true };
  }
  const raw = localStorage.getItem("datos_escuela");
  if (!raw) throw new Error("No hay datos guardados en esta compu para migrar.");
  const viejos = JSON.parse(raw);
  const alumnos = (viejos.alumnos || []).map(function (a) {
    return {
      id: Number(a.id),
      nombre: a.nombre,
      apellido: a.apellido,
      instrumento: a.instrumento || "",
      cuota: Number(a.cuota) || 0,
      es_hermano: !!a.esHermano,
    };
  });
  const pagos = (viejos.pagos || []).map(function (p) {
    return {
      alumno_id: Number(p.alumnoId),
      nombre: p.nombre,
      mes: p.mes,
      fecha: p.fecha,
      importe: Number(p.importe) || 0,
    };
  });
  if (alumnos.length) {
    const { error } = await supabase
      .from("alumnos")
      .upsert(alumnos, { onConflict: "id" });
    if (error) throw error;
  }
  if (pagos.length) {
    const { error } = await supabase.from("pagos").insert(pagos);
    if (error) throw error;
  }
  localStorage.setItem(CLAVE_MIGRADO, "1");
  return { alumnos: alumnos.length, pagos: pagos.length, yaMigrado: false };
}
