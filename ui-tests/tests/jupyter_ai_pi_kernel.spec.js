const { expect, test } = require('@playwright/test');

test('Pi SDK prompts for Agnes credentials before a live request', async ({
  page
}) => {
  const integrationErrors = [];
  const duplicatePluginError =
    /duplicate.*singleton|singleton.*duplicate|plugin.*id.*(duplicate|already)|already.*plugin.*id/i;

  page.on('console', message => {
    if (
      message.type() === 'error' &&
      duplicatePluginError.test(message.text())
    ) {
      integrationErrors.push(message.text());
    }
  });
  page.on('pageerror', error => {
    if (duplicatePluginError.test(error.message)) {
      integrationErrors.push(error.message);
    }
  });

  await page.goto('/lab/');
  await page.getByRole('button', { name: 'pi-sdk', exact: true }).dblclick();
  await page
    .getByRole('button', { name: '01-minimal.ipynb', exact: true })
    .dblclick();
  await page.locator('.jp-NotebookPanel').waitFor();
  const kernelSelector = page
    .getByRole('button', { name: 'JavaScript (IFrame)', exact: true })
    .last();
  await kernelSelector.click();
  const kernelDialog = page.getByRole('dialog');
  await kernelDialog
    .getByRole('combobox')
    .selectOption({ label: 'JavaScript (IFrame)' });
  await kernelDialog.getByRole('button', { name: 'Select Kernel' }).click();
  await expect(kernelDialog).toBeHidden();
  await expect(kernelSelector).toBeVisible();

  const codeCells = page.locator('.jp-CodeCell');

  await codeCells.nth(0).locator('.jp-InputArea-editor').click();
  await page.keyboard.press('Shift+Enter');
  await expect(
    codeCells
      .nth(0)
      .locator('.jp-OutputArea')
      .getByText('PI_SDK_INIT_OK', { exact: false })
  ).toBeVisible();
  await expect(
    codeCells
      .nth(0)
      .locator('.jp-OutputArea')
      .getByText('PI_SDK_MODEL Agnes agnes-3.0-flash', { exact: false })
  ).toBeVisible();
  await expect(
    codeCells
      .nth(0)
      .locator('.jp-OutputArea')
      .getByText('PI_SDK_STDOUT_OK', { exact: false })
  ).toBeVisible();

  await codeCells.nth(1).locator('.jp-InputArea-editor').click();
  await page.keyboard.press('Shift+Enter');
  await expect(
    codeCells
      .nth(1)
      .locator('.jp-OutputArea')
      .getByText('PI_SDK_SESSION_MODEL Agnes agnes-3.0-flash', {
        exact: false
      })
  ).toBeVisible();
  await expect(
    codeCells
      .nth(1)
      .locator('.jp-OutputArea')
      .getByText('PI_SDK_SESSION_READY', { exact: false })
  ).toBeVisible();

  let credentialPrompt;
  page.once('dialog', async dialog => {
    credentialPrompt = dialog.message();
    await dialog.dismiss();
  });
  await codeCells.nth(2).locator('.jp-InputArea-editor').click();
  await page.keyboard.press('Shift+Enter');
  await expect
    .poll(() => credentialPrompt, { timeout: 3000 })
    .toContain('Agnes API key');
  await expect(codeCells.nth(2).locator('.jp-OutputArea')).toContainText(
    'An Agnes API key is required'
  );

  expect(integrationErrors).toEqual([]);
});
