const { expect, test } = require('@playwright/test');

test('Pi can create and run a JavaScript (IFrame) cell through Jupyter AI commands', async ({
  page
}) => {
  const integrationErrors = [];
  page.on('console', message => {
    if (
      message.type() === 'error' &&
      /duplicate.*singleton|singleton.*duplicate|plugin.*id.*(duplicate|already)|already.*plugin.*id/i.test(
        message.text()
      )
    ) {
      integrationErrors.push(message.text());
    }
  });
  page.on('pageerror', error => {
    if (
      /duplicate.*singleton|singleton.*duplicate|plugin.*id.*(duplicate|already)|already.*plugin.*id/i.test(
        error.message
      )
    ) {
      integrationErrors.push(error.message);
    }
  });

  await page.goto('/lab/');
  await page.waitForFunction(() => Boolean(window.jupyterapp?.restored));
  await page.evaluate(() => window.jupyterapp.restored);

  const piPluginsLoaded = await page.evaluate(() => {
    const app = window.jupyterapp;
    return [
      '@jupyter-ai/pi-lite:agent',
      '@jupyter-ai/pi-lite:persona',
      '@jupyter-ai/pi-lite:providerRegistry'
    ].every(pluginId => app.hasPlugin(pluginId));
  });
  expect(piPluginsLoaded).toBe(true);

  await page.locator('li[title="Jupyter Chat"]').click();
  await page.getByRole('button', { name: 'New chat' }).first().click();
  await expect(
    page.locator('[title="Choose which persona to message"]')
  ).toContainText('Pi');

  await page.getByRole('menuitem', { name: 'File', exact: true }).click();
  await page
    .locator('.lm-Menu')
    .last()
    .getByText('New', { exact: true })
    .hover();
  await page
    .locator('.lm-Menu')
    .last()
    .getByRole('menuitem', { name: 'Notebook', exact: true })
    .click();
  const kernelSelector = page.locator('.jp-Dialog select');
  await kernelSelector.waitFor();
  await kernelSelector.selectOption('{"name":"javascript"}');
  await page.locator('.jp-Dialog .jp-mod-accept').click();
  await page.locator('.jp-NotebookPanel').waitFor();

  const kernelName = await page.evaluate(() => {
    const notebook = window.jupyterapp.shell.currentWidget;
    return notebook.context.sessionContext.kernelDisplayName;
  });
  expect(kernelName).toBe('JavaScript (IFrame)');

  const commandResults = await page.evaluate(async () => {
    const app = window.jupyterapp;
    const registry = app.pluginRegistry._plugins.get(
      '@jupyter-ai/agent-lite:tool-registry'
    ).service;
    const discoverCommands = registry.get('discover_commands');
    const executeCommand = registry.get('execute_command');
    const discovered = await discoverCommands.execute(
      { query: 'add-cell' },
      { toolCallId: 'pi-kernel-smoke-discover' }
    );

    if (
      !discovered.commands.some(
        command => command.id === 'jupyterlab-ai-commands:add-cell'
      )
    ) {
      throw new Error('Pi command tools did not discover the add-cell command');
    }

    const added = await executeCommand.execute(
      {
        commandId: 'jupyterlab-ai-commands:add-cell',
        args: { content: '6 * 7', cellType: 'code' }
      },
      { toolCallId: 'pi-kernel-smoke-add-cell' }
    );
    if (!added.success) {
      throw new Error(JSON.stringify(added));
    }

    const ran = await executeCommand.execute(
      {
        commandId: 'jupyterlab-ai-commands:run-cell',
        args: { cellId: added.result.cellId, background: false }
      },
      { toolCallId: 'pi-kernel-smoke-run-cell' }
    );
    if (!ran.success) {
      throw new Error(JSON.stringify(ran));
    }
    return { added, ran };
  });

  expect(commandResults.added.result.cellId).toBeTruthy();
  expect(commandResults.ran.result.outputs[0].data['text/plain']).toBe('42');
  await expect(page.getByText('42', { exact: true })).toBeVisible();
  expect(integrationErrors).toEqual([]);
});
