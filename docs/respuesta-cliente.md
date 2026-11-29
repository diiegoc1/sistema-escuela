# Respuesta para la Escuela Corchea

Hola, equipo de la Escuela Corchea 👋

Les contamos que ya corregimos los problemas del sistema de cuotas. Lo que pasaba, en simple:

- A quien pagaba justo el día 10 se le cobraba un recargo que no correspondía.
- Buscar «alvarez» no encontraba a «Álvarez» por las tildes.
- El total cobrado del mes sumaba mal y daba un número gigante.
- Si buscaban un alumno y después lo borraban, se borraba otro.
- Después de diciembre, la próxima cuota salía mal en vez de enero del año siguiente.

Todo eso ya está resuelto en la **versión 1.4.0**, desde el 20 de noviembre. Además agregamos verificaciones automáticas para que no vuelva a pasar.

**Lo que les pedimos revisar de su lado:** por los recargos cobrados de más el día 10, conviene revisar esos pagos y devolver la diferencia a las familias. Y si quedaron cuotas con el mes mal puesto en diciembre, avisanos y las corregimos.

Un último punto, sin alarmar: antes había un riesgo de seguridad —si alguien escribía código en el nombre de un alumno, la página podía llegar a ejecutarlo—. Ya está cerrado: los nombres se muestran siempre como texto y no hace falta que hagan nada por eso.

El sistema con todo el historial de cambios está acá:
https://github.com/diiegoc1/sistema-escuela

Quedamos a disposición para lo que necesiten.
Saludos, **Diego Cabello**
