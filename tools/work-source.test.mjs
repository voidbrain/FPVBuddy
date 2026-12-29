import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkWorkItems } from './work-items.mjs';

const here = fileURLToPath(new URL('..', import.meta.url));

// a copy of the record and step sources, so a test breaks the copy and never this repository
function copy() {
  const root = mkdtempSync(join(tmpdir(), 'work-source-'));
  cpSync(join(here, 'docs'), join(root, 'docs'), { recursive: true });
  cpSync(join(here, '.harness.json'), join(root, '.harness.json'));
  return root;
}

test('the record and step sources of this repository pass check:work', () => {
  const root = copy();
  try {
    assert.doesNotThrow(() => checkWorkItems(root));
  } finally {
    rmSync(root, { recursive: true });
  }
});

test('a step source with a status the rules do not know is refused', () => {
  const root = copy();
  try {
    const path = join(root, 'docs/work/tasks/F-117-T02.json');
    writeFileSync(path, readFileSync(path, 'utf8').replace(/"status": "[^"]*"/, '"status": "invented"'));
    assert.throws(() => checkWorkItems(root));
  } finally {
    rmSync(root, { recursive: true });
  }
});

test('a record with no source behind a step is refused', () => {
  const root = copy();
  try {
    rmSync(join(root, 'docs/work/records/F-117.md'));
    assert.throws(() => checkWorkItems(root));
  } finally {
    rmSync(root, { recursive: true });
  }
});
