# Orbit Seguimiento · Diseño del piloto 06

20 de diciembre de 2026 · Ventas de servicios de climatización en República Dominicana

## La decisión de producto

Un vendedor quiere retomar una propuesta sin perder el compromiso entre conversaciones. Escribe una petición breve, comprueba la cotización, la fecha y el responsable y confirma una única tarea de llamada. Si la conexión se corta después de guardar, recupera el mismo comprobante.

**Orbit Seguimiento** sigue la convención **Orbit + sustantivo en singular**. El ID estable es `seguimiento` y el repositorio local independiente es `orbit-seguimiento`. La referencia es el piloto 06 «Seguimiento confirmado», idea 12 del informe del portafolio. El primer caso de uso es una sola herramienta, `crear_seguimiento`. Quedan fuera las llamadas reales, los mensajes, la voz, la reprogramación, los calendarios externos y la escritura en Alcance AI.

## Demostración de 90 segundos

Con un reloj de prueba fijado al lunes 14 de diciembre de 2026 en Santo Domingo, la empresa Norte tiene una cotización enviada `COT-0042`. Laura es una responsable activa ficticia.

| Acción del vendedor | Resultado visible | Tareas nuevas |
| --- | --- | ---: |
| Pregunta por la garantía de la propuesta 42 | Norte indica que esa consulta está fuera de alcance. En Sur se indica que Orbit Garantía permite consultarla. Sin invocación ni transferencia | 0 |
| Escribe «Vuelve a llamar el viernes por la propuesta 42» sin responsable seleccionado | «¿Quién hará la llamada?» | 0 |
| Selecciona a Laura y vuelve a preparar | Llamar · COT-0042 · viernes 18 de diciembre de 2026 · Laura · Norte | 0 |
| Confirma y el navegador pierde la respuesta | Estado pendiente de verificación. Puede consultar el resultado de esa operación | 1 |
| Recupera el comprobante y vuelve a consultar la agenda | Un único identificador de tarea, la fecha acordada y la persona responsable | 1 en total |
| Prueba «Llama y envía la propuesta» o una propuesta cerrada | Se explica el impedimento y se retira la opción de confirmar | 0 adicionales |

La interfaz identifica la empresa y el método, presenta una vista previa sin efectos y permite cancelar o corregir antes de confirmar. Una edición retira la vista anterior. Una solicitud atrasada no puede reactivarla. El ejemplo de garantía demuestra la separación entre consultar y actuar. El piloto no reproduce el buscador del módulo vecino.

## Activación modular e independencia

Se adapta el [contrato de Orbit Garantía](https://github.com/Deividc47/orbit-garantia/blob/main/docs/transicion-orbit.md) con la forma `{schema:1,company,modules}`. Cada proceso se vincula a una empresa. El perfil se resuelve en el servidor antes de abrir SQLite o cualquier modelo.

| Perfil ficticio | Módulos del piloto 06 | Comportamiento |
| --- | --- | --- |
| Norte | `seguimiento` | Funciona por sí solo |
| Sur | `repuesto`, `garantia`, `seguimiento` | Únicamente accede a sus cotizaciones y tareas, aunque comparta números con Norte |
| Este | `pliego` | Responde 404 en interfaz y API sin cargar datos ni modelo |

Garantía valida una lista cerrada de módulos. El nuevo servidor añade `seguimiento` a su lista local y conserva la forma v1. La demo mantiene perfiles separados por aplicación. Garantía conserva su perfil compatible, sin el nuevo ID. No se cambia el validador anterior ni se presupone un portal central. Una combinación comercial no da acceso cruzado a datos.

## Qué se reutiliza

| Origen revisado | Adaptación para Seguimiento |
| --- | --- |
| Alcance AI · `5b0a344` · `public/app.mjs`, `public/professional.mjs`, `public/sales.mjs` y `public/crm.mjs` | Usar la numeración visible, estados pendientes, fecha `follow` y agrupación de agenda. En Alcance la cotización tiene una fecha y la oportunidad tiene responsable. La demo asocia explícitamente una persona a una tarea y evita sustituir recordatorios previos |
| Alcance Voz · `f3ede9d` · `public/review.mjs` | Validar la frase completa y retirar una vista inválida. Confirmar en el servidor |
| Orbit API · `67e92c1` · `server/evaluation.mjs` | Adaptar el cliente local con dirección fija, tiempo máximo y respuesta acotada |
| Orbit Eval · `fbc97eb` · `src/compare.mjs` y `tests/gate.test.mjs` | Comparar resultados por ID, distinguir error crítico de ejecución incompleta |
| Orbit Pliego · `474d111` · `public/app.mjs` | Cancelar solicitudes pendientes y descartar respuestas atrasadas |
| Orbit Repuesto · `5bdba14` · `src/search.mjs` | Aplicar restricciones antes de comparar métodos. Evitar aproximar números o responsables |
| Orbit Garantía · `d6f9af6` · `src/profile.mjs`, `src/policy.mjs` y `server.mjs` | Activación por instalación, fechas civiles, origen local, protección ante pestañas antiguas y controles de publicación |

La entrega se instala sin los repositorios vecinos. Se documentarán los fragmentos adaptados. Los ejemplos no contienen datos de clientes. La agenda de demostración usa el criterio comercial de Alcance con datos independientes.

## Interpretación y autorización

- **Base obligatoria.** Reglas en español sin claves ni descargas de modelos. Solo se admite una intención positiva de llamar, una referencia visible exacta y una fecha por día. El responsable procede de una selección explícita o una mención inequívoca del directorio de la empresa. Si faltan datos o hay contradicción se pide aclaración. No se asigna un vendedor por defecto.
- **Comparación opcional.** Un modelo local propone una estructura con intención y fragmentos del texto mediante el cliente compatible con Ollama de Orbit API. No recibe acceso a la agenda ni credenciales. Trabaja en modo de evaluación aislado sobre las mismas solicitudes ficticias. Solo puede proponer datos respaldados por la entrada. La activación comercial y la escritura nunca dependen del modelo. Una ejecución ausente se identifica como no medida.
- **Fechas.** Usar `America/Santo_Domingo` y reloj inyectable. Admitir hoy, mañana, el nombre de un día futuro y fechas ISO válidas. Si hoy es viernes, «el viernes» requiere aclaración. Rechazar fechas pasadas, horas, fechas imposibles o dos alternativas. Incluir la fecha completa antes de confirmar.
- **Ámbito.** Resolver «42» contra el número público configurado, sin confundirlo con un ID interno. Exigir cotización abierta en borrador o enviada, cliente activo y responsable habilitado en esa empresa. Rechazar referencias ambiguas, negaciones, varias instrucciones y solicitudes de envío. Si ya hay seguimiento pendiente se conserva y se informa al vendedor.

Se eligió esta combinación porque permite probar la herramienta desde una instalación sin claves. Solo reglas no permitiría medir el aporte de un modelo. Una API alojada añadiría credenciales y envío de datos a terceros. La comparación local se presupuestará por separado del flujo mínimo.

## Flujo técnico y recuperación

1. Node.js 22.14 o superior sirve la demo en `127.0.0.1:4322`. Las rutas de lectura y preparación no escriben en la agenda ni en el registro de operaciones. Las vistas válidas viven en memoria durante cinco minutos y caducan al cambiar el día local. El identificador opaco lo emite el servidor.
2. La confirmación requiere una acción explícita sobre una vista vigente. El navegador solo devuelve su identificador, ligado al proceso, empresa y sesión, sin campos modificables de tarea. El servidor vuelve a comprobar la cotización, el responsable, la fecha y la ausencia de otro seguimiento.
3. En una transacción SQLite por empresa, consultar primero la operación ya confirmada. Si existe, devolver su comprobante. Si es nueva, crear una tarea y registrar el resultado de manera atómica. Imponer unicidad por operación y por cotización pendiente dentro de la empresa. Dos vistas distintas de la misma propuesta no pueden generar dos altas. Un fallo intermedio revierte ambas escrituras.
4. El navegador conserva únicamente la referencia pendiente para recuperar el resultado. Tras reiniciar el proceso, una pestaña antigua debe recargarse. Se consulta el comprobante en el ámbito de la misma empresa. Si no existe y se perdió la vista previa, se pide una nueva revisión y confirmación. Nunca se crea una tarea desde la consulta de estado. Ninguna petición dispara llamadas o mensajes.

Es una demo local para una persona por instalación. Los perfiles ilustran aislamiento lógico. La identidad de producción, permisos de usuarios y sincronización real requieren otra fase.

## Prueba de aceptación y decisión comercial

Congelar 30 solicitudes sintéticas y una clave independiente antes de evaluar. Mantener separados los casos de desarrollo. La base debe resolver al menos 18/20 completas con acción, cotización, día y responsable correctos, y pedir aclaración en 10/10 incompletas. Una vista incorrecta que permita confirmar, una escritura previa, un cruce de empresa o un duplicado bloquean el piloto. En una tanda independiente con diez cotizaciones distintas, repetir diez confirmaciones después de perder la respuesta y comprobar en disco diez tareas y diez comprobantes correspondientes, sin duplicados. Añadir concurrencia, cancelación, vencimiento y reinicio a las pruebas.

Comparar reglas y modelo opcional por ID, medir falsos rechazos, p50, p95, versión y coste externo por alta correcta. Solo el modo de reglas autoriza el flujo de la demo. Fallar explícitamente si se solicitó medir un modelo y no está disponible. La automatización principal debe funcionar sin servicio de IA. Probar en móvil y escritorio. Documentar instalación, límites y guion en español e inglés.

Medir segundos desde la petición hasta el comprobante frente a un formulario equivalente inspirado en Alcance, con iguales campos y casos alternados. Separar latencia técnica del tiempo de una persona. Si el formulario resulta igual de rápido y fiable, conservarlo. Una segunda herramienta solo se justifica tras observar uso repetido. El informe estima 18–24 horas para el núcleo. En esta etapa se entregan diseño y planificación local, sin implementación ni publicación.
