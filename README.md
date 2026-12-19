# Pi Agent Playground

This repository brings together a JupyterLab extension and a browser-based
playground for Pi developers. The playground uses JupyterLite and the
JavaScript (IFrame) kernel to explore the Pi Coding Agent SDK. CI publishes it
to GitHub Pages on pushes to `main`.

The extension composes the published
[`@jupyter-ai/pi-lite`](https://www.npmjs.com/package/@jupyter-ai/pi-lite)
plugins to provide Pi as a Jupyter AI persona. Pi runs in the JupyterLab page
context; notebook cells continue to use normal Jupyter kernel APIs. The
JavaScript (IFrame) kernel is the baseline. Its code runs on the browser's main
thread in a separate iframe global realm, so the extension does not rely on
shared globals or access the iframe directly.

The SDK playground notebooks are separate from the page-context Pi persona.
They run a test-only browser bundle of the Pi SDK in the IFrame kernel and do
not use Jupyter Chat, `JupyterKernelHost`, workspace files, shell commands, or
JupyterLab commands.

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

This builds and installs the labextension and its Python runtime dependencies.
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

For Playwright integration tests, install the shared site environment, the
UI-test workspace dependencies, then run the test suite:

```bash
python -m pip install -r site/requirements.txt
python -m pip install .
jlpm install
cd ui-tests
jlpm test
```

The integration test selects JavaScript (IFrame) explicitly and initializes
the Pi SDK in the kernel without opening Jupyter Chat. The JupyterLite,
JavaScript kernel, and SDK bundle dependencies are test-only; the Python
package does not depend on them. They are listed in `site/requirements.txt`,
which is the only place the site pins are defined.

## Pi SDK developer playground

The notebooks from `examples/pi-sdk/` and
`examples/pi-agent-tools-manual-test.ipynb` are included in the JupyterLite test
site. See the [Pi SDK notebook guide](./examples/pi-sdk/README.md) for what each
example covers and its runtime boundaries. A test-only browser ESM bundle of
`@earendil-works/pi-coding-agent@1.9.1` is generated locally for the JavaScript
(IFrame) kernel. These SDK sessions are separate from the page-context Pi
persona and do not use Jupyter Chat, `JupyterKernelHost`, workspace files,
shell commands, or JupyterLab commands. Built-in filesystem and shell tools
are disabled by default; use custom in-memory tools for kernel experiments.
The optional Agnes key prompt stores its key only in the in-memory credential
store and never in notebook source or files.

To build and serve the site with the migrated notebooks:

```bash
python -m pip install -r site/requirements.txt
python -m pip install .
jlpm install
cd ui-tests
jlpm build
jlpm start
```

Open `http://127.0.0.1:8888/lab/` while `jlpm start` is running.

## Python dependencies

The wheel depends on the shared Jupyter AI libraries used by the published
Pi Lite extension. It intentionally does not depend on the `jupyter-ai-pi-lite`
Python distribution.

## License and attribution

This project is distributed under the BSD-3-Clause license; see [LICENSE](./LICENSE).
The bundled JavaScript dependency `@jupyter-ai/pi-lite@0.2.4` is also licensed
under BSD-3-Clause and retains its upstream copyright notices. See [NOTICE](./NOTICE).
