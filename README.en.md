# Orbit Seguimiento

## Web pilot 1.0

[Try in English](https://orbit-seguimiento-dc.vercel.app/?lang=en) · [Demo en español](https://orbit-seguimiento-dc.vercel.app/?lang=es) · [Open in the Orbi Suite service case](https://orbi-suite-dc.vercel.app/tools/orbit-seguimiento/?lang=en)

Enter “Call tomorrow about quote 42”, choose an assignee and confirm. A second confirmation keeps the original pending call. Mark it done in the schedule. Dates use Santo Domingo time.

Use fictional data. Each domain keeps its own results in the browser. To combine all six summaries and download the case as JSON, open the tool inside Orbi Suite.

Build with Node.js 22.23.4, `npm ci` and `npm run build:web`. Deploy only `dist-web/`. Run `npm test` to verify the rules. The guide below covers the full local installation.

<img src="docs/web-1-en.png" alt="Orbit Seguimiento web pilot" width="340">

[![GitHub Actions](https://github.com/Deividc47/orbit-seguimiento/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/Deividc47/orbit-seguimiento/actions/workflows/check.yml) · [Español](README.md) · [Mobile receipt](docs/comprobante-movil.png) · [Evaluation report in Spanish](docs/aceptacion.md)

**“Vuelve a llamar el viernes por la propuesta 42.”** (Call again on Friday about quote 42.) This local sales pilot interprets a short Spanish request, resolves the quote, date and assignee, and waits for explicit confirmation. If a response is lost, the clerk can recover the original receipt.

![Preview of Laura's call before the task is saved](docs/vista-previa.png)

## What the pilot verifies

This Orbit module runs on Node.js and SQLite. Spanish rules interpret the request. The [preview](src/desk.mjs) expires after five minutes or at the local date change, whichever comes first. A [single transaction](src/store.mjs) revalidates the task and saves it with its receipt. Unique constraints prevent duplicate operations and competing tasks for the same quote.

| Scenario | Rules baseline |
| --- | ---: |
| Complete requests with every field correct | **20/20** |
| Ambiguous or incomplete requests that required clarification | **10/10** |
| Retries returning the original receipt after reopening SQLite | **10/10** |
| Premature writes, duplicates or critical errors | **0** |

The [30 synthetic requests](eval/questions.json) were written alongside the grammar. The ten retries are a separate test. These results measure regression coverage. Real-world accuracy and time savings remain unmeasured.

## Try it

Use Git, Node.js 22.14+ and npm from the repository root. Installation may require a connection. The app works offline without API keys or AI services. Node 22 may warn about experimental SQLite support.

```sh
git clone https://github.com/Deividc47/orbit-seguimiento.git
cd orbit-seguimiento
npm ci
npm start
```

Open [Norte](http://127.0.0.1:4322). Choose Laura and click **Preparar seguimiento**. If today is Friday, choose **Mañana** first. Edit or cancel to remove a preview. Click **Confirmar y crear tarea** to save one call. Try the same quote twice. **Consultar resultado** reconciles an interrupted confirmation and invalidates any unsaved preview for that operation.

The app accepts today, tomorrow, unambiguous weekdays and ISO dates in Spanish. It uses Santo Domingo time. The screenshot uses a fixed test clock. Try “Llama mañana por la propuesta 47, responsable Luis” with the assignee selector empty. Synthetic quotes 42–51 are open. Existing tasks persist in company-specific SQLite files under `private/`. Rescheduling and deletion are outside the pilot.

Stop the server with Ctrl+C and reload after changing profiles. Run `node server.mjs sur` for another company's agenda or `node server.mjs este` to confirm HTTP 404 when the module is disabled. Profiles illustrate module selection on one local machine. The app has no production user authentication and never calls customers, sends messages or modifies Alcance AI.

## Reproduce the checks

```sh
npm test
npm run check
npx playwright install chromium
npm run test:ui
```

[GitHub Actions](.github/workflows/check.yml) runs the suite on pull requests targeting `main` and pushes to that branch. The [evaluator](src/gate.mjs) distinguishes a missed proposal from an incorrect one. A wrong date fails the check even if the other 19 proposals are correct.

The check requires 18/20 correct proposals, all ten clarifications and zero critical errors. It writes `runs/reglas.json`. Exit codes are 0 for success, 1 for missed targets or critical errors, and 2 for invalid evidence. Playwright exercises the desktop and mobile flows for two companies.

### A regression that passed the Node tests

[Pull request #1](https://github.com/Deividc47/orbit-seguimiento/pull/1) deliberately moved the follow-up for quote 49 from March 15 to March 16, 2027. All 18 Node tests passed and 19/20 proposals were correct. The [required check](https://github.com/Deividc47/orbit-seguimiento/actions/runs/50688829145/job/156411067798) flagged `S08` and GitHub blocked the merge. The test PR was closed without changing the [passing baseline](https://github.com/Deividc47/orbit-seguimiento/actions/runs/50688764418). Branch protection also applies to administrators.

## Optional local comparison

With an installed model served by Ollama on `127.0.0.1:11434`, set `ORBIT_MODEL` to its exact name. Run `npm run check` and then `node scripts/compare-local.mjs "$ORBIT_MODEL"` on the same commit. The evaluator warms up the model and compares structured outputs by case ID. It cannot authorize tasks. The adapter was tested with simulated responses. No model benchmark was run.
