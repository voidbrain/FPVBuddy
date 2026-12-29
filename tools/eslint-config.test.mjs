import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';

const root = fileURLToPath(new URL('..', import.meta.url));
const eslint = new ESLint({ cwd: root });
const rules = async (code, filePath) =>
  (await eslint.lintText(code, { filePath: `${root}${filePath}` }))[0].messages.map((m) => m.ruleId);

test('a TypeScript breach is refused: any, an unused variable, a constructor injection', async () => {
  const found = await rules(
    "import { Component } from '@angular/core';\n@Component({ selector: 'app-x', template: '' })\nexport class X {\n  constructor(private readonly y: Date) {}\n  value: any = 1;\n}\nconst unused = 1;\n",
    'src/app/x.ts',
  );
  assert.ok(found.includes('@typescript-eslint/no-explicit-any'));
  assert.ok(found.includes('@typescript-eslint/no-unused-vars'));
  assert.ok(found.includes('@angular-eslint/prefer-inject'));
});

test('a template accessibility breach is refused: an image with no alternative text', async () => {
  const found = await rules('<img src="a.png" />\n', 'src/app/x.html');
  assert.ok(found.includes('@angular-eslint/template/alt-text'));
});

test('the project’s own tools are linted; the harness’s copied tools are not', async () => {
  for (const path of ['tools/fpvbuddy-store.ts', 'tools/install-mcp-service.mjs', 'tools/plain-controls.test.mjs'])
    assert.equal(await eslint.isPathIgnored(`${root}${path}`), false, path);
  for (const path of ['tools/check-rules.mjs', 'tools/work-items.mjs'])
    assert.equal(await eslint.isPathIgnored(`${root}${path}`), true, path);
});
