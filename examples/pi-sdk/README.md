# Pi SDK kernel playground

These notebooks preserve the Pi coding-agent SDK examples and run inside the
JavaScript (IFrame) kernel. Their initializer loads the repo-local SDK bundle
from the kernel document's base URL; it does not read page globals, use
`JupyterKernelHost`, open Pi Chat, or call JupyterLab commands.

## Examples

| File                          | Playground topic                  |
| ----------------------------- | --------------------------------- |
| `01-minimal.ipynb`            | Default SDK session and discovery |
| `02-custom-model.ipynb`       | Custom model selection            |
| `03-custom-prompt.ipynb`      | System prompts                    |
| `04-skills.ipynb`             | Skills configuration              |
| `05-tools.ipynb`              | Tool selection                    |
| `06-extensions.ipynb`         | Extensions and custom tools       |
| `07-context-files.ipynb`      | Context files                     |
| `08-prompt-templates.ipynb`   | Prompt templates                  |
| `09-api-keys-and-oauth.ipynb` | API keys and OAuth                |
| `10-settings.ipynb`           | Settings                          |
| `11-sessions.ipynb`           | Session management                |
| `12-full-control.ipynb`       | Explicit SDK configuration        |
| `13-session-runtime.ipynb`    | Session lifecycle                 |
| `14-codemode-mcp.ipynb`       | Codemode, tool search, and MCP    |

## Run locally

Build and serve the JupyterLite test site as described in the root
[README](../../README.md). Open a notebook from `pi-sdk/` and run its first
initialization code cell before the example. The cell loads the locally built
Pi SDK 1.9.1 bundle from the test site and creates `pi` in the kernel realm.
Each initializer selects Agnes `agnes-3.0-flash`; `01-minimal.ipynb` also has
a no-request session check that the Playwright smoke test uses.

Selecting the model does not require credentials or contact the model. A live
request prompts for an Agnes API key if the kernel runtime has none; the key
is kept in memory and is not written to notebook source or the workspace.
Pi Chat's model and credentials are page-side state and are not shared with
this separate IFrame kernel, so configure them independently here.

## Runtime boundaries

- Pi Chat, JupyterLab commands, and a kernel-to-host bridge are not part of
  this playground.
- The kernel does not expose a Jupyter workspace filesystem or shell bridge.
  SDK examples that discover file-based resources or invoke built-in file or
  shell tools may need adaptation; use in-memory resources and custom tools
  for browser-safe experiments.
- Sessions, settings, and credentials are in memory and do not persist across
  kernel restarts.
- MCP, `codemode`, and `tool_search` are not connected to a host in this
  playground.
