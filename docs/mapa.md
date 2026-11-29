# Mapa del sistema de cuotas (v1.3)

Estado: código heredado recibido de Martín (2023), leído sin modificar.
Archivos: index.html (interfaz), app.js (todo el comportamiento), estilos.css.
No hay módulos: index.html carga <script src="app.js"></script> al final del body.

## Datos

- Todo vive en un objeto `d` guardado en `localStorage["datos_escuela"]` como JSON.
  Al arrancar: `d = JSON.parse(localStorage.getItem("datos_escuela")) || {...}`
  con 5 alumnos de ejemplo y `pagos: []`.
- `d.alumnos`: { id, nombre, apellido, instrumento, cuota }.
  - Ids iniciales 1..5; cuotas guardadas como TEXTO ("18000", "15000", ...).
  - Alumnos nuevos: `id: Date.now()` y `cuota` = valor del input (también texto).
- `d.pagos`: { alumnoId, nombre ("Apellido, Nombre"), mes ("11/2026"),
  fecha ("2026-11-12"), importe }. Importe puede quedar como texto si no hay recargo.
- Persistencia: solo `g()` escribe en localStorage.

## Elementos del DOM y eventos (index.html)

| Elemento | Evento | Función |
|---|---|---|
| #buscar | onkeyup | listar() |
| botón Agregar | onclick | agregar() |
| #alumno (select) | onchange | proxima() |
| #fecha | onchange | proxima() |
| botón Registrar pago | onclick | registrarPago() |
| #mes | onkeyup | total() |
| #lista, #pagos, #info, #total | — | escritos por JS |
| #nombre, #apellido, #instrumento, #cuota | — | leídos por JS |

Los botones Cobrar/Borrar se generan dentro de listar(): cobrar(id) y borrar(i).

## Funciones

| Función | Qué hace | La llama |
|---|---|---|
| g() | guarda `d` en localStorage como JSON | agregar, borrar, registrarPago |
| listar() | filtra con indexOf exacto; dibuja #lista y el select con innerHTML; llama a proxima() y total() | al cargar, #buscar, agregar, borrar, registrarPago |
| agregar() | valida nombre/apellido; arma alumno con id Date.now(); push; g(); limpia inputs; listar() | botón Agregar |
| borrar(i) | confirma; splice(i,1) sobre d.alumnos; g(); listar() | botón Borrar (recibe índice de la lista filtrada) |
| cobrar(id) | selecciona alumno en #alumno; proxima(); enfoca #fecha | botón Cobrar |
| recargo(fecha, imp) | día = parseInt(fecha.split("-")[2]); si dia >= 10 → imp * 0.1, si no 0 | proxima, registrarPago |
| mesDe(fecha) | "AAAA-MM-DD" → "M/AAAA" | proxima, registrarPago, total, init de #mes |
| mesSiguiente(m) | "M/AAAA" → mes+1 sin pasar de año | proxima, registrarPago |
| proxima() | busca alumno por id con ==; si tiene pagos, mesSiguiente del último; si no, mesDe(fecha o hoy); escribe #info | #alumno, #fecha, listar, cobrar |
| registrarPago() | calcula el mes igual que proxima(); valida fecha; imp = a.cuota (+ recargo con imp * 1 + r); push a d.pagos; g(); actualiza #mes; listar() | botón Registrar pago |
| total() | filtra d.pagos por mesDe(pago.fecha) == #mes; suma importe en t; dibuja #pagos y #total | listar, #mes |

## Flujo al cargar

1. Se lee `d` de localStorage (o se crea con los 5 alumnos de ejemplo).
2. Se inicializa `#mes` con `mesDe(hoy)`.
3. `listar()` dibuja tabla y select → llama a `proxima()` y `total()`.

## Primeras impresiones (deuda detectada)

- Nombres de una letra: d, g, l, h, f, a, s, t, m, p, ps. Cuesta leerlo.
- La tabla se arma pegando textos en innerHTML: riesgo de XSS (ticket #105).
- «Qué mes toca cobrar» está duplicado en proxima() y registrarPago().
- Cuotas e importes se guardan como texto: t = t + importe concatena (ticket #103).
- recargo cobra desde el día 10 inclusive (ticket #101);
  mesSiguiente("12/2026") da "13/2026" (ticket #106).
- borrar(i) usa el índice de la lista filtrada: borra otro alumno (ticket #104).
- Búsqueda con indexOf directo: "alvarez" no encuentra "Álvarez" (ticket #102).
- Números mágicos sueltos: 0.1, 10, y el 1 de `imp * 1`.
- Comparaciones == mezcladas con ===; ids mezclados (1..5, Date.now(), texto del select).
- Todavía no hay js/reglas.js, pruebas ni package.json: es el estado v1.3 recibido.

## Actualización (Proyecto 7.3)

El sistema dejó de usar `localStorage` como fuente de verdad:
- `js/nube.js`: cliente de Supabase; sesión de la secretaría, lectura y escritura de `alumnos` y `pagos`, con mapeo snake_case ↔ camelCase.
- `.env`: URL y anon key (Vite las expone como `import.meta.env`).
- `app.js`: es un módulo; al iniciar sesión llena `d` desde la nube y cada cambio (`agregar`, `borrar`, `registrarPago`) hace un `await` a Supabase. `listar()` sigue dibujando desde `d`.
- `supabase/schema.sql`: dos tablas con `alumno_id → alumnos.id`, RLS y política para `authenticated`.
- «Migrar datos de esta compu» sube el `localStorage` anterior una sola vez (flag `corchea_migrado`).
