# Orbit Seguimiento

## Piloto web 1.0

[Probar en español](https://orbit-seguimiento-dc.vercel.app/?lang=es) · [English demo](https://orbit-seguimiento-dc.vercel.app/?lang=en) · [Usar en el expediente de Orbi Suite](https://orbi-suite-dc.vercel.app/tools/orbit-seguimiento/?lang=es)

Escribe «Llamar mañana por la propuesta 42», elige responsable y confirma la llamada. Una segunda confirmación conserva la llamada pendiente. Puedes marcarla como completada en la agenda. Las fechas se interpretan en horario de Santo Domingo.

Usa datos ficticios. Cada dominio guarda sus propios resultados en el navegador. Para reunir los seis resúmenes y descargar el expediente JSON, abre la herramienta dentro de Orbi Suite.

Compila con Node.js 22.23.4, `npm ci` y `npm run build:web`. Publica únicamente `dist-web/`. Para comprobar las reglas, ejecuta `npm test`. La guía de abajo describe la instalación local completa.

![Piloto web de Orbit Seguimiento](docs/web-1-es.png)

[![GitHub Actions](https://github.com/Deividc47/orbit-seguimiento/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/Deividc47/orbit-seguimiento/actions/workflows/check.yml) · [English](README.en.md) · [Prueba local](#probar-en-local) · [Comprobante en móvil](docs/comprobante-movil.png) · [Informe técnico](docs/aceptacion.md)

**«Vuelve a llamar el viernes por la propuesta 42».** El vendedor elige a Laura y revisa la fecha, la cotización y la responsable. Solo al confirmar se guarda la tarea. Si se corta la conexión justo después, puede recuperar el mismo comprobante sin duplicar la llamada en la agenda.

Orbit Seguimiento es un módulo de la suite Orbit para equipos de ventas en República Dominicana. Funciona en local con **Node.js, SQLite y reglas en español**. El piloto organiza tareas pendientes. No llama a clientes ni envía mensajes.

![Vista previa de la llamada de Laura por COT-0042 con la agenda aún vacía](docs/vista-previa.png)

## Qué se comprobó

| Escenario | Resultado con reglas |
| --- | ---: |
| Solicitud completa con todos los campos correctos | **20/20** |
| Solicitud incompleta o ambigua que pidió aclaración | **10/10** |
| Reintento tras reabrir SQLite que devolvió el mismo comprobante | **10/10** |
| Tareas creadas antes de confirmar | **0** |
| Duplicados y errores críticos | **0** |

Los [30 ejemplos](eval/questions.json) se diseñaron junto con la gramática. Los diez reintentos se miden por separado. El resultado sirve para detectar regresiones. La precisión con clientes reales y el ahorro de tiempo siguen pendientes de medición.

## Probar en local

Necesitas Git, Node.js 22.14 o superior y npm.

```sh
git clone https://github.com/Deividc47/orbit-seguimiento.git
cd orbit-seguimiento
npm ci
npm start
```

Abre [la agenda de Norte](http://127.0.0.1:4322). La instalación inicial puede necesitar conexión. La agenda funciona después sin claves ni servicio de IA. Node 22 puede mostrar un aviso experimental de `node:sqlite`.

1. Prepara la solicitud inicial sin elegir responsable. Orbit pide el dato pendiente. Si hoy es viernes, utiliza el ejemplo **Mañana** para evitar la ambigüedad.
2. Selecciona **Laura** y pulsa **Preparar seguimiento**. Comprueba los datos. Cambia el texto o pulsa **Cancelar** y verifica que la agenda sigue intacta.
3. Vuelve a preparar y pulsa **Confirmar y crear tarea**. Aparecen el comprobante y una entrada en la agenda. Repite la solicitud para ver cómo se conserva el seguimiento existente.
4. Prueba «Llama mañana por la cotización 45, responsable Luis» con el selector vacío. Una persona distinta en el selector exige aclaración. **Sin fecha** y **Consultar garantía** muestran otros dos casos sin alta.

La captura usa el lunes 14 de diciembre de 2026 como reloj de prueba. El servidor normal calcula el día real en `America/Santo_Domingo`. Admite hoy, mañana, días de la semana y fechas ISO. Los ejemplos del 42 al 51 son cotizaciones abiertas ficticias. Una propuesta solo puede tener un pendiente. No hay eliminación ni reprogramación en el piloto.

## Activación por empresa

| Arranque | Caso |
| --- | --- |
| `npm start` | Norte usa solo Seguimiento |
| `node server.mjs sur` | Sur combina Seguimiento, Repuesto y Garantía. Los otros módulos mantienen sus propias instalaciones |
| `node server.mjs este` | Este usa solo Pliego. Seguimiento responde HTTP 404 sin abrir una agenda |

Detén el proceso con Ctrl+C y recarga la página al cambiar de empresa. Los datos se conservan en `private/`, con un archivo SQLite por empresa, excluido de Git. La demo local tiene un usuario por instalación. Los perfiles ilustran la selección de módulos y no sustituyen la autenticación de producción.

## Qué protege la confirmación

- El [intérprete](src/parse.mjs) exige una sola instrucción de llamada. El [resolvedor](src/proposal.mjs) valida la referencia comercial exacta y la persona activa de la empresa.
- La [vista previa](src/desk.mjs) vive en memoria cinco minutos como máximo y vence al cambiar el día. Confirmar requiere su identificador. El servidor vuelve a validar los datos.
- La [transacción SQLite](src/store.mjs) guarda la tarea y el comprobante juntos. Una restricción de unicidad protege la operación y otra protege la cotización. Una segunda pestaña no puede sobrescribir la primera alta.
- Ante una interrupción, **Consultar resultado** recupera la tarea guardada o retira la vista pendiente antes de comunicar que falta el comprobante. La misma pestaña conserva la referencia durante una recarga. Si cierras la pestaña, revisa la agenda.

## Verificación

```sh
npm test
npm run check
npx playwright install chromium
npm run test:ui
```

[GitHub Actions](.github/workflows/check.yml) ejecuta las pruebas de Node, el control de regresiones y cuatro recorridos con Chromium para Norte y Sur, a 390 y 1360 px. Cada cambio a `main` requiere una solicitud de incorporación y debe superar el control, incluso para administradores.

El [evaluador](src/gate.mjs) exige al menos **18/20** propuestas exactas, **10/10** aclaraciones y **cero errores críticos**. Si el sistema pide aclarar una solicitud válida, pierde un acierto. Si propone una fecha equivocada, el control falla aunque acierte las otras 19. También falla si hay escrituras durante la vista previa o si un reintento pierde el comprobante original.

`npm run check` genera `runs/reglas.json`. Devuelve `0` al aprobar, `1` por regresión y `2` si la evidencia es inválida.

### Cómo se bloqueó una fecha incorrecta

En la [prueba de bloqueo #1](https://github.com/Deividc47/orbit-seguimiento/pull/1), un cambio temporal movió la llamada de la cotización 49 del 15 al 16 de marzo de 2027. Pasaron las 18 pruebas de Node y se alcanzaron 19/20 aciertos. El [control obligatorio](https://github.com/Deividc47/orbit-seguimiento/actions/runs/50688829145/job/156411067798) detectó la fecha incorrecta en `S08` y GitHub bloqueó la fusión. La solicitud se cerró sin alterar [la versión aprobada](https://github.com/Deividc47/orbit-seguimiento/actions/runs/50688764418).

## Comparación opcional de IA

Si ya dispones de un modelo instalado localmente y servido por Ollama en `127.0.0.1:11434`, asigna su nombre exacto a `ORBIT_MODEL` y ejecuta ambos comandos desde la misma revisión.

```sh
npm run check
node scripts/compare-local.mjs "$ORBIT_MODEL"
```

El [adaptador](src/local.mjs) envía únicamente frases ficticias al servicio local. Hace una consulta de calentamiento, compara propuestas por ID y guarda `runs/modelo.json` cuando la corrida es válida. Rechaza un modelo distinto, respuestas truncadas o intentos de invocar herramientas. Un fallo de servicio da salida 2. El modelo no accede a la agenda. **No se ha medido un modelo real en esta entrega.**

## Documentación

[Diseño y procedencia](docs/superpowers/specs/2026-12-20-orbit-seguimiento-design.md) · [Plan](docs/superpowers/plans/2026-12-20-orbit-seguimiento.md)
