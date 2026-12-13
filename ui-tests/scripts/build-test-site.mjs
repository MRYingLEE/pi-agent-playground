import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const uiTestsDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const bundleDir = resolve(uiTestsDir, 'scripts/pi-sdk-bundle/dist');
const siteDir = resolve(uiTestsDir, '_output');

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: uiTestsDir,
    stdio: 'inherit'
  });
  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    throw new Error(`${command} exited with status ${result.status}`);
  }
}

run(process.execPath, [
  resolve(uiTestsDir, 'scripts/pi-sdk-bundle/build.mjs')
]);
rmSync(resolve(uiTestsDir, '.jupyterlite.doit.db'), { force: true });
run('jupyter', [
  'lite',
  'build',
  '--lite-dir',
  '.',
  '--output-dir',
  '_output',
  '--apps',
  'lab',
  '--force',
  '--contents=../examples'
]);

const sdkDestination = resolve(
  siteDir,
  'files/pi-coding-agent/dist'
);
mkdirSync(sdkDestination, { recursive: true });
cpSync(bundleDir, sdkDestination, { recursive: true });
