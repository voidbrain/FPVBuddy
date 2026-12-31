import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkWorkItems } from './work-items.mjs';

const here = fileURLToPath(new URL('..', import.meta.url));

// A copy of the record and step sources, so a test breaks the copy and never this repository. The copy is its own main:
// check:work asks its questions of the steps a branch changes, and none is changed until a test changes one.
function copy() {
  const root = mkdtempSync(join(tmpdir(), 'work-source-'));
  cpSync(join(here, 'docs'), join(root, 'docs'), { recursive: true });
  for (const file of ['.gitignore', '.harness.json']) cpSync(join(here, file), join(root, file));
  const git = (...args) => {
    const who = ['-c', 'user.name=t', '-c', 'user.email=t@example.org', '-c', 'commit.gpgsign=false'];
    const r = spawnSync('git', [...who, ...args], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    assert.equal(r.status, 0, r.stderr);
  };
  git('init', '-q');
  git('add', '-A');
  git('commit', '-q', '--no-verify', '-m', 'main');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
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
