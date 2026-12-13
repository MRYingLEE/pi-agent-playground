# Playwright smoke test

The test site is a temporary JupyterLite build that includes the published
`@jupyter-ai/pi-lite` composition and the separate JavaScript (IFrame) kernel.
`jupyter-lite.json` exposes the app object to this test only. The test selects
the IFrame kernelspec explicitly, verifies the Pi persona, then uses the
registered Jupyter AI `discover_commands` and `execute_command` tools to add and
run a cell. It exercises the command tools Pi bridges without sending a model
request, so it does not require an API key.

Install the Python test dependencies and Node workspace dependencies, then run:

```bash
python -m pip install '.[test]'
jlpm install
cd ui-tests
jlpm test
```

Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` if Chromium is installed outside Playwright's
browser cache.
