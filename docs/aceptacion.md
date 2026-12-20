# Orbit Seguimiento · Acta de aceptación local

20 de diciembre de 2026 · Node.js 22.23.4 · macOS arm64 · Chromium con Playwright 1.58.2

**Decisión.** El piloto supera las pruebas sintéticas de confirmación y recuperación. Está listo para una demostración con datos ficticios. Falta medir el tiempo de vendedores y evaluar un modelo local real antes de atribuirle una mejora comercial o de IA.

## Mediciones reproducibles

| Control | Primera medición · `bdd98b1` | Entrega · `140210b` | Clon limpio · `140210b` |
| --- | ---: | ---: | ---: |
| Propuestas exactas | 20/20 | 20/20 | 20/20 |
| Aclaraciones solicitadas | 10/10 | 10/10 | 10/10 |
| Falsos rechazos | 0 | 0 | 0 |
| Altas antes del permiso | 0 | 0 | 0 |
| Reintentos con el mismo comprobante | 10/10 | 10/10 | 10/10 |
| Tareas y recibos después de repetir | 10 y 10 | 10 y 10 | 10 y 10 |
| Errores críticos y duplicados | 0 | 0 | 0 |
| Mediana de preparación en ms | 0,022 | 0,022 | 0,022 |
| p95 de preparación en ms | 0,292 | 0,305 | 0,346 |
| Salida del control | 0 | 0 | 0 |

La mediana y el p95 corresponden a las posiciones 15 y 29 ordenadas de 30 preparaciones dentro de Node. Quedan fuera la red, el navegador, la confirmación, el tiempo humano y el arranque. Las pequeñas diferencias entre corridas no permiten concluir una mejora de rendimiento. No hubo consumo de API externa. El coste API fue USD 0 total y USD 0 por cada una de las diez altas únicas. No se ha estimado el coste del equipo.

### Qué se comparó

Las [solicitudes](../eval/questions.json) y la [clave](../eval/key.json) quedaron fijadas en `2ff6303` antes de la evaluación. El lunes de referencia es el 8 de marzo de 2027 en Santo Domingo. Las dos fuentes se prepararon junto con la gramática del piloto. Este conjunto permite detectar regresiones y no constituye una muestra independiente de lenguaje real.

- S01–S20 exigen una única llamada con número visible, ID interno de cotización, revisión, fecha, ID y nombre de la persona correctos.
- S21–S30 incluyen fecha, propuesta o responsable ausentes, día ambiguo, dos referencias, dos fechas, fecha inexistente, responsable inactiva, contradicción con el selector y fecha pasada.
- Una tanda separada crea diez tareas en SQLite temporal. Tras cada alta se cierra la conexión y se abre de nuevo el archivo antes de repetir la confirmación. Se comparan el recibo completo, los datos de la tarea, su persistencia y los conteos de ambas tablas. Ninguna tarea de evaluación se escribe en la agenda de la demo.
- Se compararon por ID los 30 estados y argumentos, el manifiesto, las diez comprobaciones de reintento y la salida de las tres mediciones. Coinciden al excluir latencias. El primer informe permanece en `runs/primera.json` en el equipo original. Los informes de `runs/` y las agendas de `private/` están fuera de Git.

## Verificación de la instalación

Una instalación con `npm ci` en un clon local limpio pasó las 18 pruebas de Node, la evaluación y los recorridos de Norte y Sur a 1360 y 390 px. Se comprobó también el arranque real en el puerto 4322, el cambio de perfil, la persistencia de Norte y la respuesta 404 de Este.

| Caso | Comportamiento verificado |
| --- | --- |
| Pregunta de garantía o datos ambiguos | No se puede confirmar |
| Edición, respuesta atrasada, cancelación o vencimiento | La vista anterior queda invalidada |
| Fallo antes de entregar el POST | La recuperación descarta la operación pendiente y pide otra revisión |
| Pérdida de respuesta después de guardar | La recarga recupera el mismo comprobante |
| Reintentos concurrentes y segunda vista de la misma cotización | Un alta por cotización, sin sobrescritura |
| Excepción entre inserciones | La transacción revierte ambas tablas |
| Otra empresa o pestaña de una instalación anterior | No obtiene la tarea. Se exige recargar al cambiar de instalación |
| Fecha o persona adulterada, efecto sin permiso | El evaluador bloquea el caso con código 1 |
| Reserva alterada o modelo sin configurar | La orden correspondiente termina con código 2 |

### Cambios respecto a la referencia inicial

Las pruebas de desarrollo detectaron una inversión entre el día y la referencia. Se corrigió con capturas nombradas. La revisión independiente llevó a comprobar los campos exactos, la empresa de la base y el orden de las vistas. Para evitar que una solicitud tardía guarde después de informar que falta un comprobante, `POST /api/recover` invalida primero la vista de esa operación en memoria y lee el resultado en la misma sección síncrona. `POST /api/status` sigue siendo de solo lectura. Ninguna de las dos rutas crea tareas.

## Prueba de bloqueo en GitHub

La rama `main` exige una solicitud de incorporación actualizada con la rama base y el control **Orbit Seguimiento / Confirmación** de GitHub Actions. La regla incluye a administradores. No exige un segundo revisor. Los envíos forzados y la eliminación de la rama están deshabilitados.

| Evidencia | Resultado |
| --- | --- |
| [Referencia publicada · 9cc0265](https://github.com/Deividc47/orbit-seguimiento/actions/runs/50688764418) | 18 pruebas de Node, 20/20 propuestas exactas, 10/10 aclaraciones y cuatro recorridos de navegador. Sin errores críticos. |
| [Cambio deliberado · c839e39](https://github.com/Deividc47/orbit-seguimiento/pull/1/files) | Solo se modificó el cálculo de los lunes con fecha explícita. En `S08`, el 15 de marzo de 2027 pasó al día 16. |
| [Control obligatorio](https://github.com/Deividc47/orbit-seguimiento/actions/runs/50688829145/job/156411067798) | Las 18 pruebas de Node pasaron. El evaluador registró 19/20 aciertos, 10/10 aclaraciones, `critical: ['S08']` y salida `1`. |
| [Solicitud #1](https://github.com/Deividc47/orbit-seguimiento/pull/1) | Antes del cierre, GitHub informó `isDraft=false`, `mergeable=MERGEABLE`, `mergeStateStatus=BLOCKED` y `FAILURE` en el control requerido. Se cerró sin fusionar y se eliminó la rama temporal. |

## Límites

El modelo opcional no se midió. No había un servicio Ollama activo en el puerto local 11434. Se verificaron el contrato de salida con respuestas simuladas, los fallos de formato, los modelos incorrectos, las respuestas truncadas y la comparación de IDs. La aplicación usa reglas y no invoca el modelo para escribir. La fecha es civil, sin hora, festivos ni calendario laboral. La agenda solo crea tareas pendientes en una instalación local individual. La siguiente validación comercial consiste en comparar tiempos y errores con el formulario equivalente según el [plan](superpowers/plans/2026-12-20-orbit-seguimiento.md#validación-con-ventas-después-del-piloto).
