# Orbit Seguimiento

[Español](README.md) · [Mobile receipt](docs/comprobante-movil.png) · [Evaluation report in Spanish](docs/aceptacion.md)

**“Call again on Friday about quote 42.”** This local sales pilot interprets a short Spanish request, resolves the quote, date and assignee, and waits for explicit confirmation. If a response is lost, the clerk can recover the original receipt.

![Preview of Laura's call before the task is saved](docs/vista-previa.png)

## Try it

Use Git, Node.js 22.14+ and npm from the repository root. Installation may require a connection. The app works offline without API keys or AI services. Node 22 may warn about experimental SQLite support.

```sh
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

The rules resolved 20/20 complete requests and requested clarification for 10/10 incomplete ones. Ten retries across database reopenings left ten unique tasks and matching receipts. These are synthetic regression fixtures written alongside the grammar. They do not establish real-world accuracy or time savings.

The check requires 18/20 correct proposals, all ten clarifications and zero critical errors. It writes `runs/reglas.json`. Exit codes are 0 for success, 1 for missed targets or critical errors, and 2 for invalid evidence. Playwright exercises the desktop and mobile flows for two companies.

## Optional local comparison

With an installed model served by Ollama on `127.0.0.1:11434`, set `ORBIT_MODEL` to its exact name. Run `npm run check` and then `node scripts/compare-local.mjs "$ORBIT_MODEL"` on the same commit. The evaluator warms up the model and compares structured outputs by case ID. It cannot authorize tasks. The adapter was tested with simulated responses. No model benchmark was run.
