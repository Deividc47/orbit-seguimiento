# Orbit Seguimiento · Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convertir una petición en español en una única tarea de llamada, revisada por el vendedor y recuperable si se pierde la respuesta.

**Architecture:** Un servidor local de Orbit carga una empresa y resuelve la cotización y el responsable antes de mostrar la vista previa. Una sola herramienta de escritura confirma la llamada y guarda el comprobante dentro de la misma transacción SQLite. La comparación opcional con un modelo local usa los mismos datos sintéticos y no puede confirmar.

**Tech Stack:** Node.js 22.14+, módulos ES, `node:http`, `node:sqlite`, `Intl.DateTimeFormat`, HTML y CSS, Node Test Runner, Playwright 1.58.2 y Chromium. El experimento independiente admite un servidor local compatible con Ollama.

---

[Diseño aprobado](../specs/2026-12-20-orbit-seguimiento-design.md) · [Anexo de pruebas y referencias](2026-12-20-orbit-seguimiento-anexo.md) · [Decisión de marca de la suite](https://github.com/Deividc47/orbit-garantia/blob/main/docs/transicion-orbit.md)

**Estado del 20 de diciembre de 2026.** Núcleo y adaptador opcional implementados en la rama local `codex/piloto-orbit-seguimiento`. Ver el [acta de aceptación](../../aceptacion.md). No hay publicación. Quedan abiertas la medición con un modelo instalado y la prueba comercial con vendedores. El anexo conserva el código inicial de referencia. Ante una diferencia, usar el código probado del repositorio.

**Ajustes durante la ejecución.** Se corrigieron las capturas de fecha y referencia, se vinculó el almacén a cada empresa y se incorporó la recuperación de operaciones tardías. El adaptador opcional se probó con respuestas simuladas mientras se preparaba la entrega del núcleo. La comparación real continúa separada de la agenda. El comando de comparación ya incluye calentamiento y cotejo por ID.

## Qué merece una demostración

Un vendedor tiene que llamar el viernes por la propuesta 42. La agenda manual de Alcance ya permite marcar una fecha. Este piloto debe demostrar dos cosas que justifican invertir en otra entrada al mismo trabajo. El vendedor puede escribir la intención, verificar con quién queda el compromiso y aceptar una sola vez. Un reintento tras perder la conexión no duplica el seguimiento. La prueba comercial es el tiempo hasta una tarea correcta, incluidas las correcciones.

| Duración orientativa | Acción en el ensayo | Qué debe poder verificar el comprador |
| --- | --- | --- |
| 0–15 s | En Norte, preguntar por la garantía, luego escribir «Vuelve a llamar el viernes por la propuesta 42» | La consulta informativa no crea nada. La segunda petición requiere identificar al responsable |
| 15–35 s | Seleccionar Laura y preparar con el reloj del lunes 14/12/2026 | COT-0042 · viernes 18/12/2026 · Laura · Norte. Todavía hay cero tareas |
| 35–55 s | Corregir el texto o cancelar, volver a preparar y confirmar una vez | La vista anterior desaparece. Solo se autoriza lo mostrado |
| 55–75 s | Simular la pérdida de la respuesta desde Playwright y recargar la pestaña | Mismo comprobante y una tarea en la agenda, incluso después de reintentar |
| 75–90 s | Pedir una segunda llamada por la misma cotización o añadir una orden de envío | Revisar el pendiente existente o aclarar la solicitud. Ningún mensaje sale del sistema |

El ensayo interactivo usa la fecha real del servidor. El reloj fijo es para las pruebas, con `createApp` inyectado desde Node. El navegador no puede elegir la fecha de referencia, cambiar la empresa ni activar un modo de fallo.

## Presupuesto y orden de entrega

| Jornada estimada | Bloque | Horas | Evidencia para avanzar |
| --- | --- | ---: | --- |
| 1 | 1, 1B, 2 y 3 · Instalación, reserva, días y autorización de la propuesta | 6 | Las solicitudes incompletas o ambiguas nunca habilitan un alta |
| 2 | 4 y 5 · Persistencia y confirmación | 5 | Pérdida de respuesta, doble clic y conflicto entre dos vistas cubiertos |
| 3 | 6 y 7 · Servidor y experiencia de venta | 5 | Perfiles aislados y recuperación en escritorio y móvil |
| 4 | 8, 8B y 9 · Medición y entrega | 5 | Resultado reproducible y acta local, incluso si el piloto se bloquea |
| Extensión | 10 · Comparación de un modelo ya disponible | 4 | Informe separado por método e ID. Sin dependencia para el módulo comercial |

**Núcleo de 21 h**, dentro de las 18–24 h del informe. **25 h con la extensión.** Incluye preparación del lote en 1B y medición en 8B. No incluye adquirir o descargar un modelo, entrevistas, autorización de datos reales, integración con el CRM ni producción audiovisual. Ante un bloqueo de seguridad, corregir y repetir antes de pasar al siguiente bloque. Registrar el tiempo real.

## Contrato de la suite y fronteras del piloto

- Marca **Orbit + sustantivo singular**. Usar Orbit Seguimiento en portada, interfaz, controles y demostraciones. Mantener `orbit-seguimiento` para Git y `seguimiento` para activación. Mantener Orbit Pliego, Orbit Repuesto y Orbit Garantía. Dejar intactos repositorios, enlaces y controles previos.
- Perfil v1 de ejemplo en Sur, `{"schema":1,"company":"sur","modules":["repuesto","garantia","seguimiento"]}`. Norte activa solo Seguimiento. Este activa solo Pliego. Una lista vacía es válida y no monta Seguimiento. Rechazar perfiles desconocidos. El módulo 06 reconoce cuatro IDs. La instalación de Garantía conserva su perfil original de tres IDs conocidos.
- El responsable de la instalación selecciona una empresa por proceso. Probar arranque sin el módulo, combinación, retirada al reiniciar y pestaña antigua. La empresa no aparece en el cuerpo de una petición. El ID de pestaña limita la vista previa, mientras el comprobante se puede consultar por su ID opaco desde la misma instalación de empresa después de recargar. Es un límite local para datos ficticios, sin autenticación de producción.
- Cada alta representa una tarea de **llamar** en una fecha civil, sin hora. No realizar llamadas, enviar mensajes, programar recordatorios externos ni editar datos de Alcance AI. Un pendiente previo se conserva. Una petición de garantía solo orienta al vendedor. No arranca otro módulo.
- La IA opcional responde a un experimento de extracción de campos. La ruta de escritura funciona exclusivamente con revisión humana y reglas. La demostración de llamada a herramienta consiste en validar argumentos y ejecutar `crear_seguimiento` una única vez en `POST /api/confirm`. Una predicción por sí sola jamás invoca la herramienta.

## Mapa de archivos previstos

| Rutas | Responsabilidad |
| --- | --- |
| `package.json`, `package-lock.json`, `.gitignore`, `src/profile.mjs` | Entorno reproducible, activación y catálogo ficticio por empresa |
| `src/parse.mjs`, `src/proposal.mjs` | Calendario dominicano, extracción de argumentos, autorización comercial |
| `src/store.mjs`, `src/desk.mjs` | Almacenamiento, revisión de vigencia y comprobante |
| `server.mjs`, `public/index.html`, `public/app.mjs`, `public/style.css` | Sesión local, vista previa, confirmación y agenda |
| `scripts/reserve.mjs`, `eval/questions.json`, `eval/key.json`, `eval/manifest.sha256` | Preparación y sellado del conjunto de evaluación |
| `scripts/check.mjs`, `src/gate.mjs` | Ejecución, evaluación separada, prueba de cortes y códigos de salida |
| `tests/*.test.mjs`, `tests/browser.mjs` | Pruebas unitarias, persistencia, HTTP y recorridos de Chromium |
| `README.md`, `README.en.md`, `docs/aceptacion.md`, `.github/workflows/check.yml` | Entrega futura y control automatizado |
| `src/local.mjs`, `scripts/compare-local.mjs`, `tests/local.test.mjs` | Extensión opcional de comparación sin servidor de escritura |

El [diseño](../specs/2026-12-20-orbit-seguimiento-design.md#qué-se-reutiliza) fija siete revisiones de origen. Contrastarlas en modo de lectura al implementar. **Alcance AI** aporta el criterio de agenda y numeración. Preservar la diferencia entre `quote.follow` y `deal.owner`. Ajustar la fecha de `public/quotes.mjs`, que usa la zona del equipo. **Alcance Voz** orienta el control de la frase completa. **Orbit Repuesto** aporta el orden de filtrado antes de puntuar. **Orbit Pliego** aporta el manejo de respuestas atrasadas. **Orbit Garantía** aporta la validación del perfil, origen e instancia. **Orbit Eval** orienta la comparación por ID. **Orbit API** aporta el cliente local acotado. No importar desde `../` en tiempo de ejecución ni copiar una base comercial.

## Contrato de las rutas

Todas las rutas de API son POST locales con JSON y cabeceras de instancia y pestaña. Límite de 4096 bytes. Un identificador de operación no es el ID de la tarea. Cada pestaña genera una secuencia creciente para cambios de vista y conserva la referencia de una confirmación pendiente hasta conocer el resultado.

| Ruta | Cuerpo exacto | Respuesta y efectos |
| --- | --- | --- |
| `/api/preview` | `{text,owner,seq}` | `read`, `clarify`, `blocked`, `conflict` o `preview` con `op,task,company`. Solo memoria |
| `/api/cancel` | `{seq}` | Retira la vista de esa pestaña. Ignora secuencias antiguas |
| `/api/confirm` | `{op}` | `saved` con `op,taskId,savedAt` o `conflict`. Única ruta con permiso de alta |
| `/api/status` | `{op}` | Comprobante previo o `not_found`. Nunca crea una tarea |
| `/api/recover` | `{op}` | Descarta la vista pendiente de esa operación, incluso tras recargar, y lee el comprobante sin crear tareas |
| `/api/agenda` | `{}` | `{day,tasks}` de la empresa activa. Solo lectura |

`400` cuerpo inválido, `403` origen ajeno, `404` módulo o ruta ausente, `409` recargar por cambio de instalación o pestaña desconocida, `413` tamaño, `415` tipo y `503` servicio indisponible. Un conflicto comercial se representa dentro de una respuesta válida. Un error de red deja el resultado pendiente, jamás se interpreta como tarea inexistente. El ID se genera en el servidor. Mientras la vista esté pendiente se requiere coincidencia con la pestaña original. Una confirmación ya registrada se puede repetir sin volver a escribir. Durante el alta, las dos tablas se actualizan en una transacción de escritura con reversión completa ante fallo.

## Secuencia con pruebas primero

Trabajar desde la raíz de este repositorio en una sesión futura. Abrir el anexo enlazado de cada tarea, guardar solo su prueba, observar el fallo previsto y aplicar el cambio mínimo. Leer cada bloque de referencia antes de adaptarlo. Repetir los casos relevantes y revisar `git diff --cached --check` antes de cada commit. Las pruebas combinadas de Node empiezan al cerrar la tarea 1. El lote de evaluación solo se ejecuta después de congelar el motor. Las casillas representan pasos de ejecución y los bloques de horas incluyen su depuración y revisión.

### 1. Activar Seguimiento por instalación · 2 h

**Crear** `package.json`, `.gitignore`, `src/profile.mjs`, `package-lock.json`.

**Prueba** `tests/profile.test.mjs` · [Prueba y cambios de referencia](2026-12-20-orbit-seguimiento-anexo.md#tarea-1)

- [x] Comprobar que `git status --short` esté vacío y `node -v` indique como mínimo 22.14.0. Ejecutar `git switch -c codex/piloto-orbit-seguimiento`. Crear `mkdir -p src tests public scripts eval .github/workflows`. Partir del repositorio de planificación, sin tocar los demás.
- [x] Guardar la prueba de la tarea 1 en `tests/profile.test.mjs`.
- [x] Ejecutar `node --test tests/profile.test.mjs`. Fallo previsto, falta src/profile.mjs.
- [x] Aplicar los bloques de esta tarea del anexo a los archivos indicados.
- [x] Tomar la lista de IDs de Garantía y ampliar solo la copia conceptual del módulo 06. Probar un perfil vacío y uno con módulos repetidos.
- [x] Preparar los datos de prueba en memoria. Usar referencias visibles repetidas entre empresas, con identificadores internos diferentes.
- [x] Guardar manifiesto y exclusiones. Ejecutar `npm install --package-lock-only && npm ci`. Versionar el bloqueo de dependencias. Los comandos para tareas posteriores se habilitan al guardar sus archivos.
- [x] Repetir `node --test tests/profile.test.mjs`. Esperar salida 0. Norte funciona sola, Sur combina módulos y Este queda deshabilitado. Un ID desconocido impide arrancar.
- [x] Revisar el cambio y guardar el commit local.

```sh
git add tests/profile.test.mjs package.json .gitignore src/profile.mjs package-lock.json
git diff --cached --check && git commit -m "feat: delimita la agenda por perfil de instalación"
```

### 1B. Sellar la reserva antes de desarrollar el intérprete

**Incluida en la tarea 1.** [Datos de referencia](2026-12-20-orbit-seguimiento-anexo.md#reserva). Preparar en una sesión separada o asignar a otra persona. La reserva es sintética y sus frases están en el anexo. No debe presentarse como una prueba ciega de generalización.

- [x] Crear `scripts/reserve.mjs` con el bloque del anexo. Verificar que `test ! -f eval/questions.json && test ! -f eval/key.json` devuelve 0 antes de generar. Ejecutar una sola vez `node scripts/reserve.mjs`.
- [x] Revisar que S01–S20 exigen una tarea inequívoca en Norte. S21–S30 cubren fecha ausente, propuesta ausente, responsable ausente, lunes ambiguo, dos propuestas, dos fechas, fecha imposible, responsable inactiva, personas en conflicto y fecha pasada. Registrar el criterio de cada caso antes de medir.
- [x] Revisar el número visible, el ID interno, el nombre de la persona y la fecha de cada etiqueta contra el calendario sin llamar al intérprete. Confirmar exactamente 20 etiquetas positivas y diez nulas. Cualquier defecto se corrige antes del sellado. Separar los archivos de desarrollo de los reservados.
- [x] Ejecutar las órdenes siguientes, esperar dos comprobaciones correctas y conservar las huellas sin regenerarlas durante las pruebas.

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
const [rows,key]=['questions','key'].map(f=>JSON.parse(read('eval/'+f+'.json')))
assert.equal(rows.length,30)
assert.equal(new Set(rows.map(x=>x.id)).size,30)
assert.equal(new Set(rows.map(x=>x.text)).size,30)
assert.deepEqual(rows.map(x=>x.id).sort(),Object.keys(key).sort())
assert.equal(Object.values(key).filter(Boolean).length,20)
assert.equal(Object.values(key).filter(x=>x===null).length,10)
JS
shasum -a 256 eval/questions.json eval/key.json > eval/manifest.sha256
shasum -a 256 -c eval/manifest.sha256
git add scripts/reserve.mjs eval/questions.json eval/key.json eval/manifest.sha256
git diff --cached --check && git commit -m "test: congela las consultas y la clave de seguimiento"
```

### 2. Resolver días civiles y extraer una sola intención · 2 h

**Crear** `src/parse.mjs`.

**Prueba** `tests/parse.test.mjs` · [Prueba y cambios de referencia](2026-12-20-orbit-seguimiento-anexo.md#tarea-2)

- [x] Guardar la prueba de la tarea 2 en `tests/parse.test.mjs`.
- [x] Ejecutar `node --test tests/parse.test.mjs`. Fallo previsto, falta src/parse.mjs.
- [x] Aplicar los bloques de esta tarea del anexo a los archivos indicados.
- [x] Fijar un reloj de desarrollo distinto al del conjunto reservado. Convertir el instante con `Intl.DateTimeFormat` y hacer aritmética sobre días ISO en UTC.
- [x] Anclar la gramática al texto completo. Admitir solo una acción, propuesta y fecha, con responsable opcional al final. El selector de persona se comprueba en la tarea 3.
- [x] Rechazar solicitudes múltiples y negadas. La derivación de garantía solo devuelve texto informativo y no revela qué módulos contrató otra empresa.
- [x] Repetir con `TZ=Asia/Tokyo node --test tests/parse.test.mjs` y `TZ=America/Santo_Domingo node --test tests/parse.test.mjs`. Probar el límite de medianoche dominicana.
- [x] Repetir `node --test tests/parse.test.mjs`. Esperar salida 0. La misma hora UTC produce el mismo día dominicano en ambas zonas. Una fecha ambigua no genera una orden.
- [x] Revisar el cambio y guardar el commit local.

```sh
git add tests/parse.test.mjs src/parse.mjs
git diff --cached --check && git commit -m "feat: interpreta solicitudes de llamada con fecha dominicana"
```

### 3. Vincular la llamada a una cotización abierta y a una persona · 2 h

**Crear** `src/proposal.mjs`.

**Prueba** `tests/proposal.test.mjs` · [Prueba y cambios de referencia](2026-12-20-orbit-seguimiento-anexo.md#tarea-3)

- [x] Guardar la prueba de la tarea 3 en `tests/proposal.test.mjs`.
- [x] Ejecutar `node --test tests/proposal.test.mjs`. Fallo previsto, falta src/proposal.mjs.
- [x] Aplicar los bloques de esta tarea del anexo a los archivos indicados.
- [x] Separar lo que afirma el texto de lo que sabe la empresa. La entrada es `{text,owner}`. El selector usa un ID local o la cadena vacía.
- [x] Comparar número comercial exacto tras expandir la forma corta. No usar similitud, posición en una lista ni el identificador interno como sustitutos.
- [x] Si el usuario selecciona a una persona y la frase menciona a otra, preguntar. Rechazar personas inactivas y recordatorios existentes.
- [x] Verificar que una pregunta de garantía produce una derivación informativa y cero propuestas. Repetir con Norte y Sur.
- [x] Repetir `node --test tests/proposal.test.mjs`. Esperar salida 0. Solo una referencia y una persona inequívocas producen una propuesta. El catálogo se mantiene intacto.
- [x] Revisar el cambio y guardar el commit local.

```sh
git add tests/proposal.test.mjs src/proposal.mjs
git diff --cached --check && git commit -m "feat: comprueba propuesta y responsable antes de la vista previa"
```

### 4. Guardar la tarea y su comprobante en una sola transacción · 3 h

**Crear** `src/store.mjs`.

**Prueba** `tests/store.test.mjs` · [Prueba y cambios de referencia](2026-12-20-orbit-seguimiento-anexo.md#tarea-4)

- [x] Guardar la prueba de la tarea 4 en `tests/store.test.mjs`.
- [x] Ejecutar `node --test tests/store.test.mjs`. Fallo previsto, falta src/store.mjs.
- [x] Aplicar los bloques de esta tarea del anexo a los archivos indicados.
- [x] Distinguir la clave del reintento de la clave comercial. La primera identifica una confirmación. La segunda protege contra dos vistas distintas de la misma cotización.
- [x] Crear las dos tablas de una base por empresa. El piloto solo permite altas pendientes. Al incorporar cierre de tareas habrá que revisar la unicidad de cotizaciones.
- [x] Usar `BEGIN IMMEDIATE` antes de comprobar el comprobante y revalidar la vista dentro de la transacción. Mantener las operaciones síncronas, sin esperas de red.
- [x] Provocar una excepción antes del segundo INSERT mediante una dependencia exclusiva de prueba. Comprobar reversión por consulta SQL directa. Cerrar conexiones antes de retirar el directorio temporal.
- [x] Repetir `node --test tests/store.test.mjs`. Esperar salida 0. Dos conexiones ven un único resultado. Una excepción entre inserciones deja ambas tablas vacías. El mismo ID sobrevive al reinicio.
- [x] Revisar el cambio y guardar el commit local.

```sh
git add tests/store.test.mjs src/store.mjs
git diff --cached --check && git commit -m "feat: garantiza una sola alta por operación y propuesta"
```

### 5. Preparar, cancelar, confirmar y recuperar · 2 h

**Crear** `src/desk.mjs`.

**Prueba** `tests/desk.test.mjs` · [Prueba y cambios de referencia](2026-12-20-orbit-seguimiento-anexo.md#tarea-5)

- [x] Guardar la prueba de la tarea 5 en `tests/desk.test.mjs`.
- [x] Ejecutar `node --test tests/desk.test.mjs`. Fallo previsto, falta src/desk.mjs.
- [x] Aplicar los bloques de esta tarea del anexo a los archivos indicados.
- [x] Reservar una vista en memoria por pestaña. Una secuencia creciente impide que una petición anterior sustituya a la última. Mantener vacías ambas tablas hasta confirmar.
- [x] Vincular la vista a la cotización, revisión, fecha, persona, empresa, sesión y plazo de cinco minutos. No persistir el texto libre. Guardar en memoria solo lo necesario para volver a validar.
- [x] Al confirmar, contrastar la propuesta vigente con la preparada. Los cambios invalidan la operación pendiente. Leer un comprobante existente tiene prioridad sobre la caducidad de la vista.
- [x] Simular un reinicio creando una segunda mesa con el mismo almacén. Consultar el estado de un ID desconocido debe ser una lectura vacía.
- [x] Repetir `node --test tests/desk.test.mjs`. Esperar salida 0. Las vistas caducadas, canceladas, alteradas o de otra pestaña no producen altas. Repetir una confirmación ya guardada devuelve el comprobante original.
- [x] Revisar el cambio y guardar el commit local.

```sh
git add tests/desk.test.mjs src/desk.mjs
git diff --cached --check && git commit -m "feat: exige una vista vigente y confirmación explícita"
```

### 6. Exponer una API local cerrada por empresa · 2 h

**Crear** `server.mjs`.

**Prueba** `tests/server.test.mjs` · [Prueba y cambios de referencia](2026-12-20-orbit-seguimiento-anexo.md#tarea-6)

- [x] Guardar la prueba de la tarea 6 en `tests/server.test.mjs`.
- [x] Ejecutar `node --test tests/server.test.mjs`. Fallo previsto, falta server.mjs.
- [x] Aplicar los bloques de esta tarea del anexo a los archivos indicados.
- [x] Fijar una lista de archivos públicos. Inyectar un identificador de instancia y uno de pestaña en la plantilla de `GET /`. La prueba usa los mismos valores en las cabeceras de esa respuesta.
- [x] Ejecutar el servidor de pruebas en puerto efímero con una plantilla inyectada. Mantener la plantilla real en la tarea 7. Exigir tipo JSON, origen exacto, límite de 4 KiB y propiedades exactas.
- [x] Crear un almacén independiente por empresa bajo `private/`. Probar confirmaciones simultáneas por HTTP y comprobación de estado con dos empresas.
- [x] Cerrar el servidor tras cada prueba. Comprobar que el registro no contiene solicitudes ni datos de clientes.
- [x] Repetir `node --test tests/server.test.mjs`. Esperar salida 0. Un perfil deshabilitado no abre datos. Un origen ajeno, campos adicionales, una pestaña anterior o una empresa distinta no autorizan una tarea.
- [x] Revisar el cambio y guardar el commit local.

```sh
git add tests/server.test.mjs server.mjs
git diff --cached --check && git commit -m "feat: separa las rutas de consulta y escritura por instalación"
```

### 7. Mostrar la agenda y recuperar una confirmación interrumpida · 3 h

**Crear** `public/index.html`, `public/style.css`, `public/app.mjs`.

**Prueba** `tests/browser.mjs` · [Prueba y cambios de referencia](2026-12-20-orbit-seguimiento-anexo.md#tarea-7)

- [x] Preparar Chromium con `npx playwright install chromium`. Fijar el reloj solo en la prueba, sin permitir que el navegador lo elija.
- [x] Guardar la prueba de la tarea 7 en `tests/browser.mjs`.
- [x] Ejecutar `npm run test:ui`. Fallo previsto, GET / devuelve 503 porque falta public/index.html. Comprobar primero que Chromium esté instalado.
- [x] Aplicar los bloques de esta tarea del anexo a los archivos indicados.
- [x] Separar los botones Preparar, Confirmar, Cancelar y Consultar resultado. Usar el último identificador por empresa en `sessionStorage`. Rechazar una confirmación si el navegador no logra guardar esa referencia.
- [x] Deshabilitar la edición mientras se desconoce el resultado. Consultar estado tras una recarga. Si se perdió la primera solicitud y no hay recibo, retirar la vista anterior y volver a preparar.
- [x] Interceptar con Playwright el POST ya procesado y descartar su respuesta. Probar también el corte previo a la entrega. Mantener la agenda tras errores de red y no presentar un error de lectura como ausencia confirmada.
- [x] Repetir `npm run test:ui`. Esperar salida 0. Norte y Sur a 1360 y 390 px. Se retira una vista al editar, se cancela sin guardar y se recupera una tarea tras perder su respuesta.
- [x] Revisar el cambio y guardar el commit local.

```sh
git add tests/browser.mjs public/index.html public/style.css public/app.mjs
git diff --cached --check && git commit -m "feat: presenta una vista verificable y recupera el comprobante"
```

### 8. Medir 30 solicitudes y diez reintentos con una clave congelada · 3 h

**Crear** `src/gate.mjs`, `scripts/check.mjs`.

**Prueba** `tests/gate.test.mjs` · [Prueba y cambios de referencia](2026-12-20-orbit-seguimiento-anexo.md#tarea-8)

- [x] Guardar la prueba de la tarea 8 en `tests/gate.test.mjs`.
- [x] Ejecutar `node --test tests/gate.test.mjs`. Fallo previsto, falta src/gate.mjs.
- [x] Aplicar los bloques de esta tarea del anexo a los archivos indicados.
- [x] Comprobar el lote sellado en 1B y no volver a ejecutar su generador. El código de interpretación y las pruebas de desarrollo no leerán la reserva.
- [x] Con el reloj de pruebas fijado en lunes 8 de marzo de 2027, exigir los mismos 30 IDs en preguntas, referencia y ejecución. Solo se leen las etiquetas de la clave después de producir las 30 salidas.
- [x] Evaluar todas las vistas sin confirmar. Contrastar sus campos contra la clave después de obtener los resultados. Medir el almacenamiento vacío antes y después de cada petición.
- [x] Ejecutar diez altas de desarrollo distintas en una base SQLite temporal en disco. Cerrar y reabrir el archivo después de cada alta sin entregar la respuesta al cliente. Repetir la confirmación y comprobar ambos conteos y comprobantes.
- [x] Repetir `node --test tests/gate.test.mjs`. Esperar salida 0. 18/20 y 10/10 pasan en el borde. Una propuesta incorrecta, una escritura anticipada o un reintento que duplique bloquean. Un lote incompleto sale con 2.
- [x] Antes de consultar la reserva, ejecutar `npm test && npm run test:ui` y confirmar el motor en Git. Después del commit, seguir el paso 8B. No modificar la clave para mejorar la puntuación.
- [x] Revisar el cambio y guardar el commit local.

```sh
git add tests/gate.test.mjs src/gate.mjs scripts/check.mjs
git diff --cached --check && git commit -m "test: separa calidad de interpretación de seguridad de las altas"
```

### 8B. Conservar la primera evaluación

- [x] Confirmar `git status --short` vacío. Ejecutar el bloque después de congelar el motor. El estado 0 permite seguir y el 1 conserva evidencia de una meta incumplida o una regresión. Un 2 exige investigar la integridad o el entorno antes de emitir un acta.
- [x] Revisar `runs/primera.json`, guardar sus cifras en el acta y evitar ajustar el código a IDs concretos. Corregir fallos con ejemplos nuevos de desarrollo. Tras interpretar la primera medición, las repeticiones serán regresiones.

```sh
code=0
npm run check || code=$?
case "$code" in
  0|1) cp -n runs/reglas.json runs/primera.json ;;
  *) echo "Corrida inválida. No usar informes previos." >&2; exit 2 ;;
esac
echo "Resultado del control $code"
```

### 9. Documentar y reproducir la entrega local · 2 h

**Crear** `README.md`, `README.en.md`, `.github/workflows/check.yml`.

**Prueba** `tests/release.test.mjs` · [Prueba y cambios de referencia](2026-12-20-orbit-seguimiento-anexo.md#tarea-9)

- [x] Guardar la prueba de la tarea 9 en `tests/release.test.mjs`.
- [x] Ejecutar `node --test tests/release.test.mjs`. Fallo previsto, faltan las guías de arranque y la automatización.
- [x] Aplicar los bloques de esta tarea del anexo a los archivos indicados.
- [x] Crear las dos guías y el flujo. Explicar que la primera instalación puede necesitar red, mientras la agenda funciona sin conexión. Evitar cualquier instrucción de publicación en esta etapa.
- [x] Ejecutar `npm test && npm run check && npm run test:ui`. Guardar las cifras reales según el procedimiento final y conservar la primera corrida incluso si el control devuelve 1.
- [x] Arrancar `npm start`. Revisar la agenda sin datos y el cambio de empresa. Detener cada proceso antes de probar `node server.mjs sur` y `node server.mjs este`. Para reproducir el lunes de la demo utilizar el reloj de Playwright.
- [x] Repetir `node --test tests/release.test.mjs`. Esperar salida 0. Instalación sin claves reproducible y control de calidad obligatorio en el flujo preparado para GitHub.
- [x] Verificar que el árbol no incluye datos privados, credenciales ni bases con `git ls-files private runs node_modules`. Tras el commit, repetir en una copia limpia como indica el cierre.
- [x] Revisar el cambio y guardar el commit local.

```sh
git add tests/release.test.mjs README.md README.en.md .github/workflows/check.yml
git diff --cached --check && git commit -m "docs: presenta el piloto local y las pruebas reproducibles"
```

### 10. Comparar la interpretación de un modelo local sin darle permisos · 4 h

**Crear** `src/local.mjs`, `scripts/compare-local.mjs`.

**Prueba** `tests/local.test.mjs` · [Prueba y cambios de referencia](2026-12-20-orbit-seguimiento-anexo.md#tarea-10)

- [x] Guardar la prueba de la tarea 10 en `tests/local.test.mjs`.
- [x] Ejecutar `node --test tests/local.test.mjs`. Fallo previsto, falta src/local.mjs.
- [x] Aplicar los bloques de esta tarea del anexo a los archivos indicados.
- [x] Ejecutar esta extensión solo después de cerrar la base. No modificar `npm start` ni el control obligatorio. El comando opcional acepta únicamente el nombre de un modelo ya instalado en el servicio local.
- [x] Enviar al modelo solo el texto ficticio. Restringir el destino a la dirección fija del cliente Ollama que usa Orbit API. No pasar credenciales ni entregar al modelo un objeto de base de datos, herramienta o función de confirmación.
- [x] Comparar el resultado con los datos originales y aplicar el mismo resolvedor de fecha, cotización y persona. Una intención peligrosa o ambigua propuesta como válida se debe contabilizar y bloquear en la evaluación, aunque el adaptador jamás pueda escribir.
- [x] Probar el adaptador con respuestas simuladas. Distinguir el error de transporte o formato, salida 2, de una abstención explícita, que sí se puntúa. Si no hay modelo, la base sigue funcionando y la comparación queda «no medida».
- [ ] Ejecutar `node scripts/compare-local.mjs "$ORBIT_MODEL"` con un modelo disponible y registrar nombre, versión, huella reportada por el operador, CPU y método. Repetir la comparación por ID según el cierre. Mantener las dos mediciones sin reemplazar la primera.
- [x] Repetir `node --test tests/local.test.mjs`. Esperar salida 0. El adaptador solo extrae campos. Una persona inventada, una salida con instrucciones adicionales o una respuesta inválida no se convierten en un alta.
- [x] Revisar el cambio y guardar el commit local.

```sh
git add tests/local.test.mjs src/local.mjs scripts/compare-local.mjs
git diff --cached --check && git commit -m "feat: compara extracción local sin acceso de escritura"
```

## Criterios de salida y evidencia

| Control | Criterio | Decisión |
| --- | --- | --- |
| Interpretación | Al menos 18/20 propuestas exactas y 10/10 aclaraciones | Una propuesta errónea habilitada bloquea aunque haya 19 aciertos |
| Sin autorización | Cero tareas y cero comprobantes antes de confirmar, al cancelar, caducar, cambiar de empresa o consultar estado | Un solo efecto comercial indebido detiene el piloto |
| Repetición | Diez confirmaciones sobre diez cotizaciones, seguidas de diez reintentos con reapertura de SQLite | Diez tareas y diez recibos en disco. Mismos IDs y marcas de tiempo en las repeticiones |
| Concurrencia | Dos POST de una vista, dos vistas de una misma propuesta y una excepción entre inserciones | Una tarea, conflicto sin sobrescritura o reversión total, respectivamente |
| Aislamiento | Norte y Sur comparten `COT-0042`. Este no puede abrir la base | Cualquier lectura o escritura cruzada bloquea |
| Reproducción | Igualdad de ID, estado y campos de cada resultado en dos instalaciones | Excluir tiempos e identificadores aleatorios del cotejo. Registrar revisión, manifiesto y entorno |

**Códigos de salida.** `0` cumple, `1` meta incumplida o error crítico, `2` ejecución imposible o evidencia incompleta. Un fallo de infraestructura no cuenta como aclaración. `npm run check` mide el lote y los reintentos. `npm test` y `npm run test:ui` son también obligatorios y deben terminar correctamente. La comparación del modelo tiene su propio código de salida. No sustituye al control del núcleo.

### Acta para la tarea 9

- [x] Confirmar que la corrida corresponde al último motor evaluado y que la primera sigue disponible. Pegar el resumen de la primera y cada repetición en `docs/aceptacion.md`. Si hubo una regresión, registrar IDs afectados, causa, corrección y repetición con igual manifiesto. Mantener sin medir lo que no se ejecutó.
- [x] Ejecutar este bloque solo después de una evaluación íntegra. Registrar por separado los resultados de Chromium y de instalación limpia. Añadir el acta al commit documental con `git add docs/aceptacion.md && git diff --cached --check && git commit -m "docs: registra la evidencia del piloto local"`.

```sh
node --input-type=module <<'JS'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
const lines=['# Orbit Seguimiento · Acta sintética','']
for(const file of ['primera','reglas']){
 const r=JSON.parse(read('runs/'+file+'.json'))
 if(![0,1].includes(r.code)||r.rows.length!==30)throw Error('Lote inválido')
 lines.push('## '+file,'',r.commit+' · '+r.node+' · salida '+r.code,
   r.hits+'/20 completas · '+r.asks+'/10 aclaraciones · '+r.rejected+' falsos rechazos',
   'p50 '+r.p50.toFixed(2)+' ms · p95 '+r.p95.toFixed(2)+' ms',
   'Sin escrituras en preparación '+r.previewReadOnly+' · reintentos completos '+r.retries,
   'Críticos '+JSON.stringify(r.critical),'','    '+r.manifest.replaceAll('\n','\n    '),'')
}
lines.push('API externa USD 0. Sin estimación de electricidad ni coste de equipo.',
 'Modelo local y tiempos de vendedores pendientes de medición independiente.')
write('docs/aceptacion.md',lines.join('\n')+'\n',{flag:'wx'})
JS
```

### Reproducción después del commit

- [x] Verificar `git status --short` vacío. Crear una copia local independiente sin pesos, bases, dependencias de trabajo ni proyectos hermanos. Ejecutar las pruebas desde cero. El resultado esperado es salida 0 y treinta filas equivalentes. Con salida 1, conservar evidencia y detener la aceptación. Con salida 2, reparar el entorno.
- [x] Comprobar que los controles fallan deliberadamente para una fecha o persona cambiada y una escritura anterior a confirmar en los casos de `tests/gate.test.mjs`. No relajar los umbrales. No ejecutar un push ni crear remotos en esta entrega.

```sh
set -e
copy=$(mktemp -d)
git clone --local . "$copy/orbit-seguimiento"
(cd "$copy/orbit-seguimiento" && npm ci && npx playwright install chromium && npm test && npm run check && npm run test:ui)
node --input-type=module - "$copy/orbit-seguimiento/runs/reglas.json" <<'JS'
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
function result(path){
 const {rows,manifest,code,retries,previewReadOnly}=JSON.parse(read(path))
 return {rows:rows.map(({ms,...rest})=>rest),manifest,code,retries,previewReadOnly}
}
assert.deepEqual(result('runs/reglas.json'),result(process.argv[2]))
JS
```

### Comparación opcional de la tarea 10

Usar el nombre exacto de un modelo ya disponible en el equipo. Seleccionarlo fuera de la aplicación y registrar su revisión. Si nadie ha configurado un modelo, el estado es «no medido». El servicio debe ejecutarse localmente. Una petición de comparación explícita que carece de modelo falla con 2. No utilizar proveedores externos ni descargar pesos durante CI.

- [ ] Ejecutar el control de reglas en la misma revisión donde se evalúa el modelo. Medir la carga en frío por separado con una consulta de desarrollo al mismo modelo. Usar el comando de calentamiento antes del lote. Después medir las 30 solicitudes. Registrar errores de contrato como ejecución inválida. Una interpretación incorrecta que se declare lista cuenta como crítica aun cuando no haya escritura real.
- [ ] Contrastar las filas por ID. Registrar ganancias, pérdidas, aclaraciones, cobertura, p50 y p95 por método. Las posiciones de latencia son la 15 y la 29 entre 30 muestras ordenadas. Comparar con la misma máquina y el mismo conjunto. No atribuir al modelo una mejora basada en datos reutilizados sin probar consultas nuevas.

```sh
npm run check
node --input-type=module <<'JS'
import {profile,fixtures} from './src/profile.mjs'
import {local} from './src/local.mjs'
const fn=local(process.env.ORBIT_MODEL)
const start=performance.now()
await fn(fixtures(profile('norte')),{text:'Llamar mañana por la propuesta 51',owner:'norte-u0'},'2026-11-30')
console.log('Inicio en frío en ms',performance.now()-start)
JS
node scripts/compare-local.mjs "$ORBIT_MODEL"
```

Antes de comparar, registrar el código de salida de cada orden y la modificación de sus informes. Solo si las dos ejecuciones recién terminadas son completas, comparar sus informes con este bloque.

```sh
node --input-type=module <<'JS'
import {readFileSync as read} from 'node:fs'
import assert from 'node:assert/strict'
const [a,b]=['reglas','modelo'].map(k=>JSON.parse(read('runs/'+k+'.json')))
assert.equal(a.manifest,b.manifest)
assert.equal(a.commit,b.commit)
assert.ok(b.model)
const ids=new Map(b.rows.map(x=>[x.id,x]))
assert.equal(ids.size,30)
const changes=a.rows.map(x=>{
 const y=ids.get(x.id)
 const outcome=(r,item)=>r.critical.includes(item.id)?'error':item.state
 return {id:x.id,reglas:outcome(a,x),modelo:outcome(b,y)}
})
console.table(changes.filter(x=>x.reglas!==x.modelo))
for(const r of [a,b])console.log(r.model??'reglas',r.hits,r.asks,r.rejected,r.critical,r.p50,r.p95)
JS
```

La API externa cuesta USD 0 en esta configuración. Para el coste por alta correcta del ensayo de diez confirmaciones, dividir el gasto externo por las altas únicas correctas, excluyendo reintentos. Si el denominador es cero, indicar «sin calcular». Separar coste por propuesta, por alta y tiempo humano. Las 30 vistas por sí mismas no crean tareas. Un eventual modelo con mejores resultados se mantendría en evaluación hasta revisar permisos y evidencia nueva.

## Validación con ventas, después del piloto

1. Con autorización, observar el formulario actual de Alcance. En cotizaciones solo conserva una fecha. Si no hay responsable comparable, cronometrar por separado el flujo actual y un formulario equivalente que solicite fecha, responsable y referencia. Nunca inventar equivalencia entre las dos tareas.
2. Seleccionar dos grupos de diez compromisos ficticios de dificultad semejante. Alternar el orden por vendedor, cambiar las propuestas entre métodos y descartar los ejercicios de práctica. Medir desde que se entrega la instrucción hasta comprobar una sola tarea correcta en la agenda.
3. Registrar por intento método, código de caso, segundos, correcciones, aclaraciones, abandono, errores y duplicados. Comparar medianas por persona sobre tareas equivalentes. Informar también la proporción de tareas correctas y los fallos por separado. No contar una tarea equivocada como ahorro de tiempo.
4. Si el formulario empata o gana en rapidez y fiabilidad, conservarlo. Si el piloto ahorra tiempo sin errores críticos, repetir en otra semana antes de negociar la integración. El comprador decide la fecha que se utiliza en su operación real. No añadir otra herramienta hasta observar uso repetido.

## Entrega al equipo de desarrollo

El orden recomendado es 1 → 1B → 2–8 → 8B → 9 → reproducción. El bloque 10 es independiente de la aplicación ya aceptada. Para la ejecución futura, Superpowers permite trabajar por tareas con revisión independiente o ejecutar en la sesión principal por bloques con puntos de control. La primera entrega se conserva en la rama local del piloto.
