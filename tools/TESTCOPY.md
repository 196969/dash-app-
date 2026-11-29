# Test copies and the screen audit (Item 498)

**A test copy is never delivered.** It exists only on the machine or runner that builds it, and its title starts "TEST COPY".

## Why a test copy
Dash runs as a bundled page whose app instance is not reachable from outside. An audit needs two things the delivered page does not give:
- **The instance.** `window.__dc` is the app instance, so a test can read `__dc.state.view` and open a screen with `__dc.setState({ view })`.
- **Navigation held.** With `--dry`, while `window.__dry` is true, every state change is held. A requested screen is recorded in `window.__hits` instead of opened. A crawler can then click every control without leaving the screen it is auditing.

## Build one
```
python3 tools/testcopy.py index.html /tmp/tc/index.html --dry
cd /tmp/tc && python3 -m http.server 8814
```

## Run the screen audit
- **On a machine:** `node tools/crawl.js http://localhost:8814/index.html ids.json 0 620 shard.json`
- **On GitHub:** Actions → "Screen audit" → Run workflow. It runs in eight parallel shards and uploads `crawl-report.json`.
- **Merge:** `python3 tools/crawl-merge.py index.html shard-*.json > crawl-report.json`

## Limits
- Only controls visible when a screen first opens are clicked. Item 498's deeper pass also opened expanders and inner tabs; see the build record.
- Clicks that would delete, reset, send, post, lock or import are skipped by label.
- Held state means a click that only changes a panel shows nothing new. The deeper pass opens panels for real first.
- A machine with little memory may crash the browser. The crawler restarts its page every 20 screens and retries a crashed screen once.
