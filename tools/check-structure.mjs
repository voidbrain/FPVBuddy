#!/usr/bin/env node
// Project rules of AGENTS.md that a machine can refuse (F-117-T02):
//   - a page or shared UI folder holding a component has a *.spec.ts of its own, and every route loads its page lazily
//     (AGENTS, "Adding things");
//   - no literal colour (hex, rgb(), hsl()) in src/ outside src/fpvbuddy-theme.css (AGENTS, "Style guide");
//   - each folder of src/app/shared/UI, each --fb-* theme token and each @theme token of src/styles.css stands in
//     docs/STYLE-GUIDE.md or docs/style-guide/entries/ (AGENTS, "Style guide").
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const THEME = 'src/fpvbuddy-theme.css';
const files = (dir, keep) =>
  existsSync(dir)
    ? readdirSync(dir).flatMap((name) => {
        const path = join(dir, name);
        return statSync(path).isDirectory() ? files(path, keep) : keep(path) ? [path] : [];
      })
    : [];
const read = (root, path) => readFileSync(join(root, path), 'utf8');
const rel = (root, path) => relative(root, path).replaceAll('\\', '/');

/** A folder with a component and no spec of its own. */
function specs(root) {
  const problems = [];
  for (const base of ['src/app/pages', 'src/app/shared/UI']) {
    const dir = join(root, base);
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir).sort()) {
      const folder = join(dir, name);
      if (!statSync(folder).isDirectory()) continue;
      const sources = files(folder, (p) => p.endsWith('.ts') && !p.endsWith('.spec.ts'));
      const hasComponent = sources.some((p) => /@Component\s*\(/.test(readFileSync(p, 'utf8')));
      if (hasComponent && !files(folder, (p) => p.endsWith('.spec.ts')).length)
        problems.push(`${base}/${name}: a component with no *.spec.ts (Vitest) beside it`);
    }
  }
  return problems;
}

/** A route that names its component, so its page is in the first bundle. */
function eagerRoutes(root) {
  const path = 'src/app/app.routes.ts';
  if (!existsSync(join(root, path))) return [];
  const text = read(root, path);
  return [...text.matchAll(/[{,]\s*component\s*:/g)].map(
    (m) => `${path}:${text.slice(0, m.index).split('\n').length}: a route loads its page eagerly: use loadComponent`,
  );
}

/** A colour written out where a token should be read. */
function colours(root) {
  const problems = [];
  const literal = /(?<![\w&/-])#[0-9a-fA-F]{3,8}\b(?![\w-])|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(/;
  for (const file of files(join(root, 'src'), (p) => /\.(?:ts|html|css)$/.test(p) && !p.endsWith('.spec.ts'))) {
    const path = rel(root, file);
    if (path === THEME) continue;
    readFileSync(file, 'utf8')
      .split('\n')
      .forEach((line, i) => {
        // an anchor to a fragment (href="#top") is no colour; the browser's theme-color meta cannot read a CSS variable
        const text = line.replace(/\b(?:href|routerLink|fragment)\s*=\s*["']#[^"']*["']/g, '');
        if (!/<meta\s+name="theme-color"/.test(text) && literal.test(text))
          problems.push(`${path}:${i + 1}: a literal colour: read a token of ${THEME} instead`);
      });
  }
  return problems;
}

/** A shared component or a token that the style guide does not name. */
function guide(root) {
  const guideFiles = ['docs/STYLE-GUIDE.md', ...files(join(root, 'docs/style-guide'), (p) => p.endsWith('.md')).map((p) => rel(root, p))];
  const text = guideFiles.filter((p) => existsSync(join(root, p))).map((p) => read(root, p)).join('\n');
  const problems = [];
  const ui = join(root, 'src/app/shared/UI');
  if (existsSync(ui))
    for (const name of readdirSync(ui).sort())
      if (statSync(join(ui, name)).isDirectory() && !text.includes(`shared/UI/${name}`))
        problems.push(`src/app/shared/UI/${name}: not in the style guide (docs/STYLE-GUIDE.md, "shared/UI/${name}")`);
  if (existsSync(join(root, THEME)))
    for (const [, token] of read(root, THEME).matchAll(/^\s*(--fb-[\w-]+)\s*:/gm))
      if (!text.includes(token)) problems.push(`${THEME}: ${token} is not in the style guide`);
  if (existsSync(join(root, 'src/styles.css'))) {
    const theme = read(root, 'src/styles.css').match(/@theme\s*\{([\s\S]*?)\n\}/)?.[1] ?? '';
    for (const [, token] of theme.matchAll(/^\s*(--[\w-]+)\s*:/gm)) {
      const [, kind, name] = token.match(/^--(color|font|radius)-(.+)$/) ?? [];
      const names = [token, kind === 'radius' ? `rounded-${name}` : kind === 'font' ? `font-${name}` : `\`${name}\``];
      if (kind && !names.some((n) => text.includes(n)))
        problems.push(`src/styles.css: @theme ${token} is not in the style guide`);
    }
  }
  return problems;
}

export const structureProblems = (root) => [...specs(root), ...eagerRoutes(root), ...colours(root), ...guide(root)];

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const problems = structureProblems(fileURLToPath(new URL('..', import.meta.url)));
  if (problems.length) {
    console.error(problems.join('\n'));
    console.error(`${problems.length} structure problem(s); see AGENTS.md, "Adding things" and "Style guide".`);
    process.exit(1);
  }
  console.log('Structure: every page and shared component has a spec, the routes load lazily, no literal colour, the style guide names each part and token.');
}
