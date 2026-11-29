# Sistema de cuotas · Escuela de Música Corchea

Alumnos, cobro de cuotas con recargo por mora y total cobrado por mes.
Funciona en el navegador y guarda los datos en Supabase, con ingreso para la secretaría.

## Configuración
1. Ejecutar `supabase/schema.sql` en el SQL Editor de Supabase: crea las dos tablas, la clave foránea y las políticas de RLS.
2. Crear un usuario de la secretaría en Authentication → Users (email y contraseña).
3. Las credenciales van en `.env` (`VITE_SUPABASE_URL` y `VITE_SUPABASE_KEY`). La anon key es pública: la seguridad la da RLS, no el secreto de la key.
4. `npm install`

## Cómo usarlo
Correr `npm run dev` y abrir la URL que muestra Vite. Ingresar con el email y la contraseña de la secretaría.
Si venías usando la versión anterior, apretar **«Migrar datos de esta compu»** una sola vez para subir los datos que había en `localStorage`. Después, la fuente de verdad es Supabase.

## Reglas del negocio
- Las cuotas se pagan hasta el día 10 sin recargo; desde el 11, 10% de recargo.
- Constantes en `js/reglas.js` (DIA_VENCIMIENTO, RECARGO_MORA).
- Los hermanos tienen 10% de descuento (`importeConDescuento`).

## Pruebas
npm install
npm test

## Estructura
- `js/reglas.js`: cálculos puros (con pruebas en `pruebas/`).
- `js/nube.js`: cliente de Supabase, sesión, lectura/escritura y migración.
- `app.js`: la pantalla; al iniciar sesión carga los datos desde la nube.
- `supabase/schema.sql`: tablas, foreign key y RLS.
- `docs/mapa.md`: mapa del código.
- `docs/preguntas-cliente.md`: consultas pendientes con la escuela.

## Pendiente
- Confirmar si el recargo se aplica sobre la cuota con descuento de hermano o sobre la cuota completa.
