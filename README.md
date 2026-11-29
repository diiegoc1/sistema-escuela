# Sistema de cuotas · Escuela de Música Corchea

Alumnos, cobro de cuotas con recargo por mora y total cobrado por mes.
Funciona en el navegador y guarda los datos en `localStorage` (en esa compu).

## Cómo usarlo
Abrir `index.html` con Live Server.

## Reglas del negocio
- Las cuotas se pagan hasta el día 10 sin recargo; desde el 11, 10% de recargo.
- Constantes en `js/reglas.js` (DIA_VENCIMIENTO, RECARGO_MORA).

## Pruebas
npm install
npm test

## Estructura
- `js/reglas.js`: cálculos puros (con pruebas en `pruebas/`).
- `app.js`: la pantalla y los datos.
- `docs/mapa.md`: mapa del código.

## Pendiente
- Los datos están solo en una compu: conviene pasarlos a una base de datos.
