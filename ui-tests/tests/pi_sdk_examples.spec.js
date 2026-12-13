const fs = require('node:fs');
const path = require('node:path');
const { transformSync } = require('esbuild');
const { expect, test } = require('@playwright/test');

const examplesDirectory = path.resolve(__dirname, '../../examples/pi-sdk');

function readNotebook(name) {
  return JSON.parse(
    fs.readFileSync(path.join(examplesDirectory, name), 'utf8')
  );
}

test('SDK notebooks parse and bind the browser process shim', () => {
  for (const name of [
    '02-custom-model.ipynb',
    '03-custom-prompt.ipynb',
    '06-extensions.ipynb',
    '12-full-control.ipynb',
    '14-codemode-mcp.ipynb'
  ]) {
    const notebook = readNotebook(name);
    const codeCells = notebook.cells.filter(cell => cell.cell_type === 'code');

    for (const cell of codeCells) {
      const source = Array.isArray(cell.source)
        ? cell.source.join('')
        : cell.source;
      transformSync(source, { loader: 'js', target: 'es2022' });
    }

    const exampleCell = codeCells.find(
      cell => cell.id === `${name.slice(0, 2)}-example`
    );
    expect(exampleCell).toBeTruthy();
    const source = Array.isArray(exampleCell.source)
      ? exampleCell.source.join('')
      : exampleCell.source;
    expect(source).toContain('process');
  }
});

test('Pi SDK initializer provides the browser process shim used by examples', () => {
  const initializer = fs.readFileSync(
    path.join(examplesDirectory, 'pi-init.js'),
    'utf8'
  );

  expect(initializer).toContain('cwd: () => cwd');
  expect(initializer).toContain('stdout');
  expect(initializer).toMatch(/export default \{[\s\S]*?\bprocess\b/);
});
