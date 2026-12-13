# Jupyter AI Pi Kernel

A JupyterLab extension that composes the published
[`@jupyter-ai/pi-lite`](https://www.npmjs.com/package/@jupyter-ai/pi-lite)
plugins to provide Pi as a Jupyter AI persona. Pi runs in the JupyterLab page
context; notebook cells continue to use normal Jupyter kernel APIs. The
JavaScript (IFrame) kernel is the baseline. Its code runs on the browser's main
thread in a separate iframe global realm, so the extension does not rely on
shared globals or access the iframe directly.

## Relationship to `@jupyter-ai/pi-lite`

This project depends on the published `@jupyter-ai/pi-lite` **0.2.4** package
and re-exports its plugin array unchanged. It does not fork, patch, or vendor
that package's source. The npm dependency is pinned to exactly `0.2.4`; change
the pin only as a deliberate upgrade after reviewing upstream compatibility.

Do not install this extension alongside the `jupyter-ai-pi-lite` Python
package. Both register the same `@jupyter-ai/pi-lite:*` plugin IDs, and JupyterLab
requires plugin IDs to be unique.

## Install from source

The Python package is not published. From a clone of this repository, with
Python 3.11 or newer and Node.js installed, run:

```bash
python -m pip install .
```

This installs the prebuilt labextension and its Python runtime dependencies.
To build a wheel:

```bash
python -m pip install build
python -m build
```

## Development

```bash
python -m pip install -e '.[dev]'
jlpm install
jlpm lint:check
jlpm build:prod
```

For Playwright integration tests, install the UI-test workspace dependencies
and test-only JupyterLite/kernel dependencies, then run the test suite:

```bash
python -m pip install '.[test]'
jlpm install
cd ui-tests
jlpm playwright install chromium
jlpm test
```

The integration test selects JavaScript (IFrame) explicitly and exercises cell
creation and execution through the registered Jupyter AI command tools. The
JupyterLite and JavaScript kernel packages are test-only dependencies; the
Python package does not depend on either one.

## Python dependencies

The wheel depends on the shared Jupyter AI libraries used by the published
Pi Lite extension. It intentionally does not depend on the `jupyter-ai-pi-lite`
Python distribution.

## License and attribution

This project is distributed under the BSD-3-Clause license; see [LICENSE](./LICENSE).
The bundled JavaScript dependency `@jupyter-ai/pi-lite@0.2.4` is also licensed
under BSD-3-Clause and retains its upstream copyright notices. See [NOTICE](./NOTICE).
