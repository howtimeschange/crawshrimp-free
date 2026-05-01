# crawshrimp-free SPEC

> Status: public edition | Updated: 2026-05-01

## 1. Overview

`crawshrimp-free` is a desktop web automation runtime and adapter SDK. It demonstrates how Crawshrimp connects to a user-controlled Chrome session, reuses login state, executes adapter JavaScript in the page, and exports structured results.

The repository deliberately excludes private business workflows. Bundled adapters are desensitized examples with one `page_snapshot` task per platform.

## 2. Tech Stack

| Layer | Tech | Notes |
|-------|------|-------|
| GUI | Electron + Vue 3 + Vite | Desktop shell and renderer |
| Core | Python 3.12 + FastAPI | Local HTTP API on port `18765` |
| Browser | Chrome CDP | JS injection through `Runtime.evaluate` |
| Scheduler | APScheduler | Manual, interval, and cron triggers |
| Storage | SQLite + filesystem | Task state, logs, exports, artifacts |
| Adapter install | Local directory or zip | `copy` and `link` directory modes |

## 3. Directory Structure

```
crawshrimp-free/
  core/
    api_server.py
    cdp_bridge.py
    js_runner.py
    adapter_loader.py
    scheduler.py
    data_sink.py
    notifier.py
    config.py
    models.py
    requirements.txt
  app/
    src/
      main.js
      preload.js
      renderer/
        App.vue
        views/
        utils/
    build.yml
    package.json
    vite.config.js
  adapters/
    temu/
      manifest.yaml
      auth_check.js
      page-snapshot.js
    shopee-plus-v2/
      manifest.yaml
      auth_check.js
      page-snapshot.js
    ...
  sdk/
    ADAPTER_GUIDE.md
    manifest.schema.json
    template/
      manifest.yaml
      example-task.js
```

## 4. Adapter Manifest

```yaml
id: my-adapter
name: My Adapter
version: 1.0.0
entry_url: https://example.com
tab_match_prefixes:
  - https://example.com

auth:
  check_script: auth_check.js
  login_url: https://example.com/login

tasks:
  - id: page_snapshot
    name: Page Snapshot
    script: page-snapshot.js
    params:
      - id: mode
        type: radio
        default: current
        options:
          - value: current
            label: Use current tab
          - value: new
            label: Open new tab
    trigger:
      type: manual
    output:
      - type: excel
        filename: "page_snapshot_{timestamp}.xlsx"
```

## 5. JS Script Protocol

Task scripts are async IIFEs that return:

```js
;(async () => {
  return {
    success: true,
    data: [],
    meta: {
      has_more: false,
    },
  }
})()
```

The runtime injects:

- `window.__CRAWSHRIMP_PARAMS__`
- `window.__CRAWSHRIMP_PAGE__`
- `window.__CRAWSHRIMP_SHARED__`
- `window.__CRAWSHRIMP_STATE__`

`meta.has_more = true` asks the runner to execute the script again for the next page.

## 6. API Surface

```
GET    /health
GET    /adapters
POST   /adapters/install
DELETE /adapters/{adapter_id}
PATCH  /adapters/{adapter_id}/enable
GET    /tasks
POST   /tasks/{adapter_id}/{task_id}/run
POST   /tasks/{adapter_id}/{task_id}/pause
POST   /tasks/{adapter_id}/{task_id}/resume
POST   /tasks/{adapter_id}/{task_id}/stop
GET    /tasks/{adapter_id}/{task_id}/status
GET    /tasks/{adapter_id}/{task_id}/logs
DELETE /tasks/{adapter_id}/{task_id}/logs
GET    /data/{adapter_id}/{task_id}
GET    /data/{adapter_id}/{task_id}/export
POST   /files/read-excel
POST   /dev-harness/snapshot
POST   /dev-harness/eval
POST   /dev-harness/capture
POST   /probe/run
GET    /knowledge/search
```

## 7. Public Edition Boundary

Free-edition adapters should remain safe examples:

- Keep one task per bundled adapter.
- Use generic page reading/export examples.
- Do not include private templates, notes, probe bundles, handover files, or business workflow scripts.
- Do not add adapter-specific post-processing to the core runtime unless it is generic and documented in the SDK.
