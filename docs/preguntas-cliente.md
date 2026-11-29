# Preguntas para la escuela

## Descuento para hermanos (Proyecto 7.1)

- ¿El 10% de recargo por mora se calcula sobre la cuota **con** el descuento de hermano o sobre la cuota **completa**?

Mientras esperamos la respuesta, el sistema aplica primero el descuento y calcula el recargo sobre ese importe ya descontado. Si la escuela prefiere otra cosa, se cambia en un solo lugar (funciones `importeConDescuento` y `recargo` en `js/reglas.js`) y se ajusta el criterio en `app.js` (`proxima()` y `registrarPago()`).
