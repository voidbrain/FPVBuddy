// F-030-T02: plain HTML form controls and tables under src/app stay at or below the known list, which only goes down.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const APP_DIR = join(REPO_ROOT, 'src', 'app');
const ts = createRequire(join(REPO_ROOT, 'package.json'))('typescript');

// A comment is matched as a whole, so that a tag inside it is never seen.
const COMMENT_OR_CONTROL = /<!--[\s\S]*?(?:-->|$)|<(button|input|select|textarea|table)(?=[\s>/])/gi;
const BRICKS_PART = {
  button: 'bx-button',
  input: 'bx-input',
  select: 'bx-select',
  textarea: 'the textarea part',
  table: 'bx-data-table',
};

// Known plain controls left under src/app: { 'src/app/...': { button: 1 } }. Empty today; only goes down.
const ALLOWED = {};

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

function stringText(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isTemplateExpression(node)) {
    return [node.head.text, ...node.templateSpans.map((span) => span.literal.text)].join(' ');
  }
  if (ts.isParenthesizedExpression(node)) return stringText(node.expression);
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    const left = stringText(node.left);
    const right = stringText(node.right);
    return left !== null && right !== null ? left + right : null;
  }
  return null;
}

function inlineTemplates(file, text) {
  if (!/\btemplate\b/.test(text)) return [];
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const templates = [];
  const visit = (node) => {
    if (
      ts.isPropertyAssignment(node) &&
      (ts.isIdentifier(node.name) || ts.isStringLiteral(node.name)) &&
      node.name.text === 'template'
    ) {
      const value = stringText(node.initializer);
      if (value !== null) templates.push(value);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return templates;
}

function countControls(markup) {
  const counts = {};
  for (const match of markup.matchAll(COMMENT_OR_CONTROL)) {
    const element = match[1]?.toLowerCase();
    if (!element) continue;
    counts[element] = (counts[element] ?? 0) + 1;
  }
  return counts;
}

function countPlainControls(appDir, rootDir) {
  const found = {};
  for (const full of walk(appDir)) {
    let templates = [];
    if (full.endsWith('.html')) {
      templates = [readFileSync(full, 'utf8')];
    } else if (full.endsWith('.ts') && !full.endsWith('.spec.ts')) {
      templates = inlineTemplates(full, readFileSync(full, 'utf8'));
    } else {
      continue;
    }
    const counts = countControls(templates.join('\n'));
    if (Object.keys(counts).length > 0) {
      found[relative(rootDir, full).replaceAll('\\', '/')] = counts;
    }
  }
  return found;
}

function checkPlainControls(actual, allowed) {
  const problems = [];
  const files = [...new Set([...Object.keys(actual), ...Object.keys(allowed)])].sort();
  for (const file of files) {
    const got = actual[file] ?? {};
    const limit = allowed[file] ?? {};
    const elements = [...new Set([...Object.keys(got), ...Object.keys(limit)])].sort();
    for (const element of elements) {
      const count = got[element] ?? 0;
      const expected = limit[element] ?? 0;
      if (count > expected) {
        problems.push(
          `${file}: ${count} plain <${element}> (allowed ${expected}): use ${BRICKS_PART[element]} from @voidbrain/bricks instead`,
        );
      } else if (count < expected) {
        problems.push(
          `${file}: ${count} plain <${element}>, below allowed ${expected}: lower the list in this test`,
        );
      }
    }
  }
  return problems;
}

function makeTempApp(t, files) {
  const root = mkdtempSync(join(tmpdir(), 'fpvbuddy-plain-controls-'));
  const appDir = join(root, 'src', 'app');
  mkdirSync(appDir, { recursive: true });
  for (const [relPath, content] of Object.entries(files)) {
    const full = join(root, relPath);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content, 'utf8');
  }
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return { root, appDir };
}

describe('plain HTML controls in src/app templates (F-030-T02)', () => {
  it('has no plain button, input, select, textarea or table beyond the allowed list', () => {
    const problems = checkPlainControls(countPlainControls(APP_DIR, REPO_ROOT), ALLOWED);
    assert.equal(problems.length, 0, problems.join('\n'));
  });

  it('counts plain controls in html and inline ts templates, including multiline tags, and ignores comments and specs', (t) => {
    const { root, appDir } = makeTempApp(t, {
      'src/app/example.html': [
        '<!-- <button>ignored</button> -->',
        '<bx-button>Bricks</bx-button>',
        '<button',
        '  type="button"',
        '>Plain</button>',
        '<input/>',
        '<table><tr><td>1</td></tr></table>',
      ].join('\n'),
      'src/app/inline.ts': [
        "import { Component } from '@angular/core';",
        '@Component({',
        "  selector: 'app-inline',",
        '  template: `',
        '    <!-- <textarea></textarea> -->',
        '    <select name="pick"></select>',
        '    <textarea',
        '      rows="2"',
        '    ></textarea>',
        '  `,',
        '})',
        'export class Inline {}',
      ].join('\n'),
      'src/app/inline.spec.ts': "const fixture = '<button>spec</button>';\n",
      'src/app/helper.ts': "export const note = '<button>not a template</button>';\n",
    });

    const found = countPlainControls(appDir, root);
    assert.deepEqual(found, {
      'src/app/example.html': { button: 1, input: 1, table: 1 },
      'src/app/inline.ts': { select: 1, textarea: 1 },
    });

    const risen = checkPlainControls(found, {});
    assert.equal(risen.length, 5);
    assert.ok(risen.every((line) => line.includes('@voidbrain/bricks')));
  });

  it('fails when a count rises above the allowed list, or falls below it', () => {
    const risen = checkPlainControls(
      { 'src/app/example.html': { button: 2 } },
      { 'src/app/example.html': { button: 1 } },
    );
    assert.equal(risen.length, 1);
    assert.match(risen[0], /src\/app\/example\.html.*<button>.*@voidbrain\/bricks/);

    const lowered = checkPlainControls(
      { 'src/app/example.html': { button: 1 } },
      { 'src/app/example.html': { button: 2 } },
    );
    assert.equal(lowered.length, 1);
    assert.match(lowered[0], /below allowed 2/);

    const gone = checkPlainControls({}, { 'src/app/example.html': { input: 1 } });
    assert.equal(gone.length, 1);
    assert.match(gone[0], /below allowed 1/);
  });
});
