# Playwright tests

The test site is a temporary JupyterLite build. It includes the Pi persona
(`@jupyter-ai/pi-lite`, from the pinned `jupyter-ai-pi-lite` wheel), the SDK
notebooks, the JavaScript (IFrame) kernel, and a test-only browser bundle of Pi
SDK 1.9.1. The tests check the following, and none of them call a model:

- `jupyter_ai_pi_kernel.spec.js` and `pi_sdk_examples.spec.js` open the kernel SDK
  playground, initialize an in-memory Pi session, and check the credential prompt.
- `pi_lite_console.spec.js` opens JupyterLab and checks that the Pi settings load
  without the `pi: cannot load the settings` console warning.

From the repository root, build the wheels and install them with the shared
site requirements (see the root README, "Build and test"), then run:

```bash
cd ui-tests
jlpm install
jlpm test
```

`jlpm build` builds the site without running the tests, and `jlpm start` serves
it at `http://127.0.0.1:8888/lab/`.

The SDK bundle is generated from the exact npm packages in this workspace.
Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` if Chromium is installed outside
Playwright's browser cache.
