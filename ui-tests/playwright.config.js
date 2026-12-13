const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: {
    timeout: 15_000
  },
  use: {
    baseURL: 'http://127.0.0.1:8888',
    browserName: 'chromium',
    launchOptions: {
      ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
        ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE }
        : {}),
      args: ['--no-sandbox']
    }
  },
  webServer: {
    command: 'python -m http.server 8888 --bind 127.0.0.1 --directory _output',
    cwd: __dirname,
    url: 'http://127.0.0.1:8888/lab/',
    timeout: 120_000,
    reuseExistingServer: !process.env.CI
  }
});
