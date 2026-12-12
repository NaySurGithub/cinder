# How Cinder works

The desktop app runs in Electron. React renders the interface. Four worker pools handle usage, tool calls, account limits and Cursor billing. Each starts when it has work to do. The packaged app needs no local HTTP server.

## From a log file to a chart

1. [Source paths](../main/source-paths.js) locate each tool's history. [Readers](../main/sources) turn different file formats into usage records.
2. The [collector](../main/normalize.js) removes duplicates and applies [pricing rules](../main/pricing.js). It groups compatible records by minute and keeps the original request count.
3. The [scan service](../main/scan-service.js) saves the last complete result. The UI can show a partial scan with warnings without replacing that saved copy.
4. The [renderer](../src/lib/aggregate.ts) filters the records and groups them by local day or hour. The [chart](../src/components/charts/UsageChart.tsx) uses those same totals for its labels.

The [repeated-hour test](../test/aggregate.test.mts) shows why local time matters. Two records an hour apart can both land in the 02:00 bar when the clocks go back.

## Code map

| Location                                     | Responsibility                                             |
| -------------------------------------------- | ---------------------------------------------------------- |
| `main.js`, `preload.js`                      | Window lifecycle, native controls and the fixed IPC bridge |
| `main/worker-pool.js`, `main/scan-worker.js` | Worker ownership, job dispatch and cancellation            |
| `main/scan-service.js`, `main/snapshot.js`   | Coalescing scans and keeping saved results                 |
| `main/source-paths.js`, `main/sources/`      | History discovery and native format readers                |
| `main/normalize.js`, `main/pricing*.js`      | Deduplication, token categories, costs and price rules     |
| `main/limits/`, `main/limits-service.js`     | Account discovery, provider APIs, caching and resets       |
| `main/contracts.js`                          | Validation of saved usage, calls and quotas                |
| `src/`                                       | Views, components, state hooks and aggregation             |
| `src/styles/`                                | Styles grouped by responsibility                           |
| `test/`, `tools/`                            | Fixtures, checks, diagnostics and packaging                |

## Refresh and cancellation

File caches hold raw usage records so price changes can recalculate cached history. Signatures include file size, modification time and relevant companion files. Files that change during a read are parsed again on the next scan.

Repeated requests share a pending scan. Cancelling it retires the worker and settles its pending jobs. Late results cannot replace a newer process. Cinder writes snapshots to a temporary file and renames it once the write completes.

Long lists initially render five rows. Choice menus above 200 items are virtualized. Session grouping and provider summaries are memoized by their input data.

## Storage

Electron stores the following files in its `userData` directory.

| File                                  | Contents                              |
| ------------------------------------- | ------------------------------------- |
| `scan-snapshot.json`                  | Last saved usage and calls            |
| `scan-cache.json`, `calls-cache.json` | Parsed file caches                    |
| `limits-snapshot.json`                | Last account quotas                   |
| `limits-profiles.json`                | Additional account directories        |
| `limits-reset-intent.json`            | Reset request and grant identifiers   |
| `pricing-rules.json`                  | Custom prices, aliases and exclusions |
| `window-state.json`                   | Window bounds and background          |

Renderer preferences use `cinder-` localStorage keys and still read the old `au-` prefix. Cache versions invalidate old parser output. Snapshots include account labels and local paths, without native login tokens. Cursor billing has a bounded in-memory cache.

## Process boundaries

The renderer is sandboxed, with context isolation and Node integration disabled. IPC accepts calls from the current window's main frame. Navigation, webviews and permission requests are blocked; external HTTP(S) links open in the system browser.

Provider credentials are read in workers. Quota requests do not create a conversation or inference turn. Reset intents are saved before the consuming request, and retries use the same key and grant. Source history is never edited by these readers.
