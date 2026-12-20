# Pi Agent Playground

A JupyterLite playground for the Pi coding agent. It runs the
[`@jupyter-ai/pi-lite`](https://github.com/jupyter-ai-contrib/jupyter-ai-pi-lite)
persona of Jupyter AI in the browser and includes notebooks that use the Pi SDK
in the JavaScript (IFrame) kernel. CI publishes it to GitHub Pages on pushes to
`main`: https://mryinglee.github.io/pi-agent-playground/lab/

This repository no longer has a JupyterLab extension of its own, and nothing is
released. The site is built from Python wheels of two forks, pinned to commit
SHAs (see [Pinned sources](#pinned-sources)).

Pi runs in the JupyterLab page context. Notebook cells continue to use normal
Jupyter kernel APIs. The JavaScript (IFrame) kernel is the baseline: its code
runs on the browser's main thread in a separate iframe global realm, so the
playground does not rely on shared globals or access the iframe directly.

The SDK notebooks in `examples/` are separate from the page-context Pi persona.
They run a test-only browser bundle of the Pi SDK in the IFrame kernel and do
not use Jupyter Chat, `JupyterKernelHost`, workspace files, shell commands, or
JupyterLab commands.

## Pinned sources

| File | Pins | Used for |
| --- | --- | --- |
| `integration.lock` | `MRYingLEE/jupyter-ai-pi-lite` at `ffeb96144b4f89c114e77d6fbba0916b118294b7` (`xeus-x-integration`) | the `jupyter-ai-pi-lite` wheel (`@jupyter-ai/pi-lite`) |
| `site/integration.lock` | `MRYingLEE/ai` (the `jupyter-ai-lite` fork) at `e1210fdb270dfa35e639ce5937c08c41cedb083b` (`xeus-x-integration`) | the `jupyter-ai-agent-lite` wheel (`@jupyter-ai/agent-lite`) |
| `site/requirements.txt` | the shared JupyterLite environment: JupyterLab, JupyterLite, and the other Jupyter AI packages | the site's Python dependencies |

The `jupyter-ai-lite` pin in `site/integration.lock` is **shared with
`ai-agent-playground`**. That repository has no copy of it: it reads
`site/integration.lock` and `site/build-wheels.sh` from this repository at the
commit pinned in its `shared-env.lock`. Both playgrounds therefore load one
identical `@jupyter-ai/agent-lite` build. After you change anything in `site/`,
bump `shared-env.lock` in `ai-agent-playground`; its drift job warns until you
do.

The lock files hold full commit SHAs only, and they are read by shell. Bumping
a pin is a deliberate commit. To bump one:

1. Set the new full SHA in the lock file. Use a commit that exists on the fork's
   `xeus-x-integration` branch.
2. Rebuild the wheels and run the tests (see [Build and test](#build-and-test)).
3. Commit the change. For `site/integration.lock`, then bump
   `ai-agent-playground/shared-env.lock` to the new commit.

The shared `site/requirements.txt` pins `jupyterlab` and `jupyterlite-core`
exactly, so that a fresh resolve does not change the published site. Bump them
only on purpose.

## Build and test

Build the two wheels from the pinned commits, install them with the shared
requirements in one pip call, then run the tests from the repository root. The
wheels are built with upstream's own commands (`jlpm install`, then
`python -m build`), so Node.js and `jlpm` must be available.

```bash
python -m pip install build jupyterlab
set -a; . ./site/integration.lock; . ./integration.lock; set +a
site/build-wheels.sh "https://github.com/${JUPYTER_AI_LITE_REPO}.git" "$JUPYTER_AI_LITE_REF" wheels python/jupyter-ai-agent-lite
site/build-wheels.sh "https://github.com/${JUPYTER_AI_PI_LITE_REPO}.git" "$JUPYTER_AI_PI_LITE_REF" wheels python/jupyter-ai-pi-lite
python -m pip install -r site/requirements.txt wheels/*.whl
jlpm install
cd ui-tests
jlpm test
```

`site/build-wheels.sh` takes `<repo-url> <sha> <outdir> <pkg-subdir>...`. To
build from a local checkout instead of GitHub, set `JUPYTER_SRC_DIR` to its path.
The script then warns if that checkout is not at the pinned SHA, and it does not
fetch anything.

Without `JUPYTER_SRC_DIR`, the script checks out each SHA under the fixed path
`/tmp/jupyter-ai-build/<repo>-<sha>` (override with `JUPYTER_BUILD_ROOT`).
webpack bakes the absolute source path into module IDs, so the
`remoteEntry.<hash>.js` names depend on that path. A fixed path gives the same
build in this repository and in `ai-agent-playground`, so both sites ship the
same `@jupyter-ai/agent-lite` files. A local checkout or another build root gives
other hashes.

`jlpm test` builds the site into `ui-tests/_output` and runs the Playwright
tests against it. The build fails if the pi-lite agent schema is missing, or if
the retired `jupyter-ai-pi-kernel` wrapper is in the site. Serve the built site
locally with `cd ui-tests && jlpm start`, then open
`http://127.0.0.1:8888/lab/`.

Install only `jupyter-ai-pi-lite` and `jupyter-ai-agent-lite`, through the
wheels above. Do not also install `jupyter-ai-pi-lite-terminal` or the
`jupyter-ai-lite` meta package. They would change the shared environment, and
installing a second copy of a plugin ID fails at load time.

## Continuous integration

`.github/workflows/build-publish.yml` runs on pushes to `main`, pull requests,
a weekly schedule, and on demand:

1. **build-wheels** builds the two wheels from the pinned SHAs and uploads them.
2. **integration-tests** installs the shared requirements and the wheels in one
   pass. It checks that `@jupyter-ai/pi-lite` and `@jupyter-ai/agent-lite` each
   appear once as `OK` in `jupyter labextension list`, and that the retired
   wrapper is absent. It runs the browser-bundle check and `jlpm test`.
3. **check_links** checks the links in the repository.
4. **publish-pages** deploys `ui-tests/_output` to GitHub Pages. Only on `main`.
5. **drift** runs `scripts/check-drift.sh`. It is non-blocking, and it warns when
   a pinned SHA is not the head of its fork's `xeus-x-integration` branch, or
   when that branch is not based on the upstream `main` head.

The drift warning currently reports one known state, which is expected. The
`jupyter-ai-pi-lite` fork branch `xeus-x-integration` is based on upstream
commit `db734e3`, not on the current upstream `main` head `8dbfdf8` (0.2.6). It
is pinned as it is, and it is not rebased (see SOLUTION_DESIGN.md §9, P6).

## Attribution

The site includes the built code of `@jupyter-ai/pi-lite` and
`@jupyter-ai/agent-lite`, both BSD-3-Clause. See [NOTICE](./NOTICE).
This project is distributed under the BSD-3-Clause license; see [LICENSE](./LICENSE).

## Pi SDK playground

The notebooks in [`examples/pi-sdk/`](./examples/pi-sdk/README.md) and
`examples/pi-agent-tools-manual-test.ipynb` are included in the test site. A
test-only browser ESM bundle of `@earendil-works/pi-coding-agent@1.9.1` is built
locally for the JavaScript (IFrame) kernel by `ui-tests/scripts/pi-sdk-bundle`.
Built-in filesystem and shell tools are disabled by default; use custom
in-memory tools for kernel experiments. The optional Agnes key prompt stores its
key only in the in-memory credential store, never in notebook source or files.
