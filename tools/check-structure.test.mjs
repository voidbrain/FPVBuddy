import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { structureProblems } from './check-structure.mjs';

const put = (root, path, text) => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
};
// a small project that follows every rule; each test breaks one of them
const project = () => {
  const root = mkdtempSync(join(tmpdir(), 'structure-'));
  put(root, 'src/fpvbuddy-theme.css', ':root {\n  --bx-surface: #121416;\n  --fb-outline: #8a919f;\n}\n');
  put(root, 'src/styles.css', '@theme {\n  --color-outline: var(--fb-outline);\n  --radius-lg: var(--bx-radius);\n}\n.x { color: var(--bx-text); }\n');
  put(root, 'src/app/app.routes.ts', "export const routes = [{ path: 'a', loadComponent: () => import('./pages/a/a') }];\n");
  put(root, 'src/app/pages/a/a.ts', '@Component({ selector: "app-a" })\nexport class A {}\n');
  put(root, 'src/app/pages/a/a.spec.ts', 'it("a", () => {});\n');
  put(root, 'src/app/shared/UI/nav/nav.ts', '@Component({ selector: "app-nav" })\nexport class Nav {}\n');
  put(root, 'src/app/shared/UI/nav/nav.spec.ts', 'it("nav", () => {});\n');
  put(root, 'docs/STYLE-GUIDE.md', 'Parts: `shared/UI/nav`. Tokens: `--fb-outline`, `--color-outline`, `rounded-lg`.\n');
  return root;
};
const refused = (root, part) => structureProblems(root).filter((p) => p.includes(part));

test('a project that follows the rules has no problem', () => {
  const root = project();
  assert.deepEqual(structureProblems(root), []);
  rmSync(root, { recursive: true });
});

test('this repository follows the rules', () => {
  assert.deepEqual(structureProblems(fileURLToPath(new URL('..', import.meta.url))), []);
});

test('a page or shared component with no spec is refused', () => {
  const root = project();
  put(root, 'src/app/pages/b/b.ts', '@Component({ selector: "app-b" })\nexport class B {}\n');
  put(root, 'docs/STYLE-GUIDE.md', 'Parts: `shared/UI/nav`. `--fb-outline`, `--color-outline`, `rounded-lg`.\n');
  assert.equal(refused(root, 'src/app/pages/b').length, 1);
  rmSync(root, { recursive: true });
});

test('an eager route is refused', () => {
  const root = project();
  put(root, 'src/app/app.routes.ts', "export const routes = [{ path: 'a', component: A }];\n");
  assert.equal(refused(root, 'loads its page eagerly').length, 1);
  rmSync(root, { recursive: true });
});

test('a literal colour is refused outside the theme, in css, templates and code', () => {
  const root = project();
  put(root, 'src/app/pages/a/a.html', '<p style="color: #ff0000">x</p>\n<a href="#top">top</a>\n');
  put(root, 'src/app/pages/a/a.css', '.x { background: rgba(0, 0, 0, 0.5); }\n');
  put(root, 'src/app/pages/a/a.ts', "export const c = 'hsl(10 20% 30%)';\n@Component({})\nclass A {}\n");
  assert.equal(refused(root, 'a literal colour').length, 3);
  assert.deepEqual(refused(root, 'a.html:2'), []);
  rmSync(root, { recursive: true });
});

test('a shared component or a token the style guide does not name is refused', () => {
  const root = project();
  put(root, 'src/app/shared/UI/chip/chip.ts', '@Component({ selector: "app-chip" })\nexport class Chip {}\n');
  put(root, 'src/app/shared/UI/chip/chip.spec.ts', 'it("chip", () => {});\n');
  put(root, 'src/fpvbuddy-theme.css', ':root {\n  --fb-outline: #8a919f;\n  --fb-glow: #ffffff;\n}\n');
  put(root, 'src/styles.css', '@theme {\n  --color-outline: var(--fb-outline);\n  --color-glow: var(--fb-glow);\n}\n');
  assert.equal(refused(root, 'shared/UI/chip').length, 1);
  assert.equal(refused(root, '--fb-glow').length, 1);
  assert.equal(refused(root, '--color-glow').length, 1);
  rmSync(root, { recursive: true });
});
