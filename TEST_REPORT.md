# Test report

Initial core logic: 18 assertions passed in JavaScript isolate (parsing, input validation, capacity/deadline/dependency handling, elapsed time, deduplication, mastery, review and calendar dates). Persisted tests/core.cjs contains 16 assertions; not executed using Node in repository yet. Subsequent changes require rerun. No existing CI runs found for baseline.

Local git clone blocked by unavailable network/DNS in execution container; connector provides source reads and commits but not a shell. Baseline smoke and integrated browser tests not executed. No claim of lint/build/migration/accessibility/security verification.

Run on a checkout: node tests/core.cjs; node --check app.js; node --check orbit-workspace.js; python -m http.server 4173 --bind 127.0.0.1 (separate terminal); python tests/smoke.py. Install Playwright and Chromium as README specifies. Add end-to-end workspace tests before merging.