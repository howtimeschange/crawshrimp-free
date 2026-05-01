# crawshrimp-free Development Notes

`crawshrimp-free` is the public, desensitized edition of Crawshrimp. It keeps the current desktop runtime, adapter SDK, dev harness, probe APIs, Excel/JSON export, and update/build plumbing. Built-in adapters are intentionally reduced to one generic `page_snapshot` task per platform.

## Repository Shape

```
core/       FastAPI runtime, CDP bridge, JS runner, adapter loader, data/export services
app/        Electron + Vue desktop application
adapters/   Desensitized built-in adapters, one page snapshot script each
sdk/        Adapter authoring guide, schema, and starter template
scripts/    Dev harness and probe CLI wrappers
tests/      Core and renderer regression tests
```

Each bundled adapter should contain only:

```
manifest.yaml
auth_check.js
page-snapshot.js
```

Do not add internal notes, probe bundles, templates, business workflow scripts, handover files, or platform-specific regression fixtures to the free repository.

## Quick Dev Start

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r core/requirements.txt

cd app
npm install
cd ..
```

Start Chrome with CDP enabled:

```bash
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome \
  --remote-debugging-port=9222 \
  --user-data-dir=/tmp/chrome-crawshrimp
```

Run the app:

```bash
bash dev.sh
# in another terminal
cd app && npm run dev
```

## Adapter Dev Loop

Use `link` mode while developing so the runtime reads the files you are editing:

```bash
curl -X POST http://127.0.0.1:18765/adapters/install \
  -H 'Content-Type: application/json' \
  -d '{"path": "/absolute/path/to/repo/adapters/<adapter_id>", "install_mode": "link"}'
```

Probe or evaluate the current page through the dev harness:

```bash
./venv/bin/python scripts/crawshrimp_dev_harness.py snapshot \
  --adapter temu \
  --task page_snapshot

./venv/bin/python scripts/crawshrimp_dev_harness.py eval \
  --adapter temu \
  --task page_snapshot \
  --file /tmp/check.js
```

Runtime truth:

- `link` mode: `~/.crawshrimp/adapters/<adapter_id>` points at the source directory.
- `copy` mode: Crawshrimp copies files into `~/.crawshrimp/adapters/<adapter_id>/`.
- If `CRAWSHRIMP_DATA` is set, runtime files live under `$CRAWSHRIMP_DATA/adapters/<adapter_id>/`.

## Progress UI

The free edition uses the classic progress UI for all bundled tasks. Shared progress helpers still understand standard live fields emitted by scripts:

- `total_rows`
- `current_exec_no`
- `current_row_no`
- `batch_no`
- `total_batches`
- `current_buyer_id`
- `current_store`

Enhanced per-task progress is a product-specific desktop policy and is not enabled in this public edition.

## Build

```bash
cd app
npm run build
```

GitHub Actions builds desktop packages from the free repository and publishes to the `desktop-latest` release.

## API Reference

When running locally, the FastAPI service is at `http://127.0.0.1:18765`.

Key endpoints:

```
GET    /health
GET    /adapters
POST   /adapters/install
DELETE /adapters/{id}
PATCH  /adapters/{id}/enable
GET    /tasks
POST   /tasks/{adapter}/{task}/run
GET    /tasks/{adapter}/{task}/status
GET    /tasks/{adapter}/{task}/logs
DELETE /tasks/{adapter}/{task}/logs
GET    /data/{adapter}/{task}/export
POST   /files/read-excel
POST   /dev-harness/snapshot
POST   /dev-harness/eval
POST   /dev-harness/capture
POST   /probe/run
GET    /knowledge/search
```
