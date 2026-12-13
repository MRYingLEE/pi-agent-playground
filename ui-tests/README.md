# Playwright smoke test

The test site is a temporary JupyterLite build that includes the published
`@jupyter-ai/pi-lite` composition, migrated SDK notebooks, the JavaScript
(IFrame) kernel, and a test-only browser bundle of Pi SDK 1.9.1. The Playwright
test opens the kernel SDK playground, initializes an in-memory Pi session, and
does not open Jupyter Chat or call a model.

Install the Python test dependencies and Node workspace dependencies, then run:

```bash
python -m pip install '.[test]'
jlpm install
cd ui-tests
jlpm test
```

The SDK bundle is generated from the exact npm packages in this workspace.
Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` if Chromium is installed outside
Playwright's browser cache.
