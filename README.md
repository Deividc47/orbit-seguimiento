# Orbit Seguimiento

[English](README.en.md) · [Comprobante en móvil](docs/comprobante-movil.png) · [Resultados y límites](docs/aceptacion.md)

**«Vuelve a llamar el viernes por la propuesta 42».** Orbit Seguimiento prepara una tarea para la agenda comercial. El vendedor revisa la cotización, la fecha dominicana y el responsable antes de confirmar. Si la conexión se corta después de guardar, recuperar la operación devuelve el mismo comprobante.

![Vista previa de la llamada de Laura por COT-0042 con la agenda aún vacía](docs/vista-previa.png)

## Probar en local

Desde la raíz del proyecto, con Git, Node.js 22.14 o superior y npm, ejecuta lo siguiente.

```sh
npm ci
npm start
```

Abre [la agenda de Norte](http://127.0.0.1:4322). La instalación inicial puede necesitar conexión. La agenda funciona después sin claves ni servicio de IA. Node 22 puede mostrar un aviso experimental de `node:sqlite`.

1. Prepara la solicitud inicial sin elegir responsable. Orbit pide el dato pendiente. Si hoy es viernes, utiliza el ejemplo **Mañana** para evitar la ambigüedad.
2. Selecciona **Laura** y pulsa **Preparar seguimiento**. Comprueba los datos. Cambia el texto o pulsa **Cancelar** y verifica que la agenda sigue intacta.
3. Vuelve a preparar y pulsa **Confirmar y crear tarea**. Aparecen el comprobante y una entrada en la agenda. Repite la solicitud para ver cómo se conserva el seguimiento existente.
4. Prueba «Llama mañana por la cotización 45, responsable Luis» con el selector vacío. Una persona distinta en el selector exige aclaración. **Sin fecha** y **Consultar garantía** muestran otros dos casos sin alta.

La captura usa el lunes 14 de diciembre de 2026 como reloj de prueba. El servidor normal calcula el día real en `America/Santo_Domingo`. Admite hoy, mañana, días de la semana y fechas ISO. Los ejemplos del 42 al 51 son cotizaciones abiertas ficticias. Una propuesta solo puede tener un pendiente. No hay eliminación ni reprogramación en el piloto.

## Un módulo por instalación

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

En el [lote sintético](eval/questions.json), las reglas resolvieron **20/20** solicitudes completas y pidieron aclaración en **10/10** incompletas. Los diez reintentos conservaron diez altas únicas. Los casos se definieron junto con la gramática y no representan la precisión en conversaciones reales.

El [control](src/gate.mjs) exige al menos 18 aciertos, las diez aclaraciones y cero errores críticos. Los comandos verifican también las transacciones, los reinicios y la interfaz. `npm run check` escribe `runs/reglas.json` y devuelve `0` al aprobar, `1` por regresión y `2` por evidencia inválida. El [flujo de CI](.github/workflows/check.yml) está preparado para ejecutarse cuando se publique el proyecto.

## Comparación opcional de IA

Si ya dispones de un modelo instalado localmente y servido por Ollama en `127.0.0.1:11434`, asigna su nombre exacto a `ORBIT_MODEL` y ejecuta ambos comandos desde la misma revisión.

```sh
npm run check
node scripts/compare-local.mjs "$ORBIT_MODEL"
```

El [adaptador](src/local.mjs) envía únicamente frases ficticias al servicio local. Hace una consulta de calentamiento, compara propuestas por ID y guarda `runs/modelo.json` cuando la corrida es válida. Rechaza un modelo distinto, respuestas truncadas o intentos de invocar herramientas. Un fallo de servicio da salida 2. El modelo no accede a la agenda. **No se ha medido un modelo real en esta entrega.**

La aplicación no realiza llamadas, envía mensajes ni escribe en Alcance AI. [Diseño aprobado y procedencia](docs/superpowers/specs/2026-12-20-orbit-seguimiento-design.md) · [Plan](docs/superpowers/plans/2026-12-20-orbit-seguimiento.md)
