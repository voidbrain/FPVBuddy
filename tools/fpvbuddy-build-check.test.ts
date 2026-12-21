import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BUILD_CHECK_INTERVAL_MS, createBuildCheck, readBuildStamp, writeBuildStamp } from './fpvbuddy-build-check.js';

const dirs: string[] = [];
const tempDir = () => {
  const dir = mkdtempSync(join(tmpdir(), 'fpvbuddy-build-'));
  dirs.push(dir);
  return dir;
};
const git = (cwd: string, ...args: string[]) =>
  execFileSync('git', ['-c', 'user.name=Example', '-c', 'user.email=example@example.invalid', '-c', 'init.defaultBranch=main', ...args], {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  }).trim();
const commit = (cwd: string, file: string, message: string) => {
  mkdirSync(dirname(join(cwd, file)), { recursive: true });
  writeFileSync(join(cwd, file), `${message}\n`);
  git(cwd, 'add', '.');
  git(cwd, 'commit', '-q', '-m', message);
  return git(cwd, 'rev-parse', 'HEAD');
};

/** A bare origin, a clone where merges land on main, and the service's checkout cloned before them. */
function repositories() {
  const origin = join(tempDir(), 'origin.git');
  git(tempDir(), 'init', '-q', '--bare', origin);
  const work = join(tempDir(), 'work');
  git(tempDir(), 'clone', '-q', origin, work);
  const built = commit(work, 'src/app.ts', 'first');
  git(work, 'push', '-q', 'origin', 'main');
  const service = join(tempDir(), 'service');
  git(tempDir(), 'clone', '-q', origin, service);
  return { work, service, built };
}

describe('the MCP service flags a build older than main (B-012-T01)', () => {
  afterEach(() => dirs.splice(0).forEach((dir) => rmSync(dir, { recursive: true, force: true })));

  it('stamps the build with the checkout commit and reads it back', () => {
    const { service, built } = repositories();
    const file = join(service, 'dist/mcp/build.json');
    const stamp = writeBuildStamp(service, file, new Date('2026-12-01T10:00:00.000Z'));
    assert.deepEqual(stamp, { commit: built, builtAt: '2026-12-01T10:00:00.000Z' });
    assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')), stamp);
    assert.deepEqual(readBuildStamp(file), stamp);
    assert.equal(readBuildStamp(join(service, 'dist/mcp/missing.json')), undefined);
  });

  it('logs once when main gains a change to src or tools the build lacks, after fetching main', () => {
    const { work, service, built } = repositories();
    const lines: string[] = [];
    const check = createBuildCheck({ repository: service, stamp: { commit: built, builtAt: '2026-12-01T10:00:00.000Z' }, log: (line) => lines.push(line) });
    const t0 = new Date('2026-12-02T10:00:00.000Z');

    check(t0);
    assert.equal(lines.length, 0, 'a build of main is current');

    commit(work, 'docs/notes.md', 'docs only');
    git(work, 'push', '-q', 'origin', 'main');
    check(new Date(t0.getTime() + BUILD_CHECK_INTERVAL_MS));
    assert.equal(lines.length, 0, 'a change outside src and tools needs no rebuild');

    const merged = commit(work, 'tools/fpvbuddy-mcp.ts', 'new tool');
    git(work, 'push', '-q', 'origin', 'main');
    check(new Date(t0.getTime() + BUILD_CHECK_INTERVAL_MS + 60_000));
    assert.equal(lines.length, 0, 'checks at most once an interval');

    check(new Date(t0.getTime() + 2 * BUILD_CHECK_INTERVAL_MS));
    assert.equal(lines.length, 1);
    assert.match(lines[0]!, /stale build/);
    assert.match(lines[0]!, /1 change on main to src or tools/);
    assert.ok(lines[0]!.includes(built.slice(0, 7)), 'names the built commit');
    assert.ok(lines[0]!.includes(merged.slice(0, 7)), 'names main’s newest change');
    assert.match(lines[0]!, /npm run mcp:build/);

    check(new Date(t0.getTime() + 3 * BUILD_CHECK_INTERVAL_MS));
    assert.equal(lines.length, 1, 'the same stale state is logged once');

    commit(work, 'src/other.ts', 'another change');
    git(work, 'push', '-q', 'origin', 'main');
    check(new Date(t0.getTime() + 4 * BUILD_CHECK_INTERVAL_MS));
    assert.equal(lines.length, 2);
    assert.match(lines[1]!, /2 changes on main to src or tools/);
  });

  it('flags a build with no stamp, and logs a failed check once', () => {
    const { service } = repositories();
    const lines: string[] = [];
    const t0 = new Date('2026-12-02T10:00:00.000Z');
    createBuildCheck({ repository: service, stamp: undefined, log: (line) => lines.push(line) })(t0);
    assert.equal(lines.length, 1);
    assert.match(lines[0]!, /no build stamp/);

    const failing: string[] = [];
    const check = createBuildCheck({ repository: join(tempDir(), 'not-a-repository'), stamp: { commit: 'abc1234', builtAt: '2026-12-01T10:00:00.000Z' }, log: (line) => failing.push(line) });
    check(t0);
    check(new Date(t0.getTime() + BUILD_CHECK_INTERVAL_MS));
    assert.equal(failing.length, 1);
    assert.match(failing[0]!, /build check failed/);
  });
});
