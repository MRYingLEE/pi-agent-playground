import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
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

// Build-time guard (SOLUTION_DESIGN.md §9, P2): the site must ship the pi-lite
// agent schema from the installed jupyter-ai-pi-lite wheel, and must not contain
// the retired wrapper extension.
const agentSchema = resolve(
  siteDir,
  'extensions/@jupyter-ai/pi-lite/schemas/@jupyter-ai/pi-lite/agent.json'
);
if (!existsSync(agentSchema)) {
  throw new Error(`missing pi-lite schema: ${agentSchema}`);
}
const siteConfig = JSON.parse(
  readFileSync(resolve(siteDir, 'jupyter-lite.json'), 'utf8')
)['jupyter-config-data'];
const federatedNames = siteConfig.federated_extensions.map(ext => ext.name);
if (!federatedNames.includes('@jupyter-ai/pi-lite')) {
  throw new Error('@jupyter-ai/pi-lite is not a federated extension of the site');
}
if (federatedNames.includes('jupyter-ai-pi-kernel')) {
  throw new Error('the retired jupyter-ai-pi-kernel wrapper is in the site');
}

const sdkDestination = resolve(
  siteDir,
  'files/pi-coding-agent/dist'
);
mkdirSync(sdkDestination, { recursive: true });
cpSync(bundleDir, sdkDestination, { recursive: true });
