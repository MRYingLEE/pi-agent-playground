const { expect, test } = require('@playwright/test');

test('the Pi persona loads its settings without a console warning', async ({
  page
}) => {
  const settingsWarnings = [];

  page.on('console', message => {
    if (
      message.type() === 'warning' &&
      message.text().includes('pi: cannot load the settings')
    ) {
      settingsWarnings.push(message.text());
    }
  });

  await page.goto('/lab/');
  await page.locator('.jp-Launcher').first().waitFor();
  await page.waitForLoadState('networkidle');

  expect(settingsWarnings).toEqual([]);
});
