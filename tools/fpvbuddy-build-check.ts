import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// B-012-T01: the service ran a 12-day-old build because nothing rebuilt it after merges. `npm run mcp:build`
// stamps dist/mcp/build.json with the checkout's commit; the running service fetches main every hour and logs
// (stderr: ~/Library/Logs/fpvbuddy-mcp-error.log) when main has changes to src or tools its build lacks.
export const BUILD_STAMP = 'dist/mcp/build.json';
export const BUILD_CHECK_INTERVAL_MS = 60 * 60_000;

export interface BuildStamp {
  commit: string;
  builtAt: string;
}

const git = (repository: string, ...args: string[]) =>
  execFileSync('git', ['-C', repository, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 30_000 }).trim();

export function writeBuildStamp(repository: string, file: string, now = new Date()): BuildStamp {
  const stamp = { commit: git(repository, 'rev-parse', 'HEAD'), builtAt: now.toISOString() };
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(stamp)}\n`);
  return stamp;
}

export function readBuildStamp(file: string): BuildStamp | undefined {
  try {
    return JSON.parse(readFileSync(file, 'utf8')) as BuildStamp;
  } catch {
    return undefined;
  }
}

/** Every interval: fetch main, and log a line when what the build lacks changes (nothing while it is current). */
export function createBuildCheck(options: { repository: string; stamp: BuildStamp | undefined; log: (line: string) => void }): (now: Date) => void {
  let lastCheck = -Infinity;
  let reported = '';
  return (now) => {
    if (now.getTime() - lastCheck < BUILD_CHECK_INTERVAL_MS) return;
    lastCheck = now.getTime();
    const { stamp, repository } = options;
    let line = '';
    if (!stamp) {
      line = `stale build: no build stamp (${BUILD_STAMP}); run npm run mcp:build in ${repository} and restart the service`;
    } else {
      try {
        git(repository, 'fetch', '--quiet', 'origin', 'main');
        const missing = git(repository, 'rev-list', '--first-parent', `${stamp.commit}..origin/main`, '--', 'src', 'tools').split('\n').filter(Boolean);
        if (missing.length > 0) {
          const count = `${missing.length} change${missing.length === 1 ? '' : 's'}`;
          line = `stale build: ${count} on main to src or tools since the running build (${stamp.commit.slice(0, 7)}, built ${stamp.builtAt}), newest ${missing[0]!.slice(0, 7)}; fast-forward ${repository} to main, run npm run mcp:build and restart the service`;
        }
      } catch (error) {
        line = `build check failed: ${(error as Error).message.split('\n')[0]}`;
      }
    }
    if (line && line !== reported) options.log(line);
    reported = line;
  };
}

// `node dist/mcp/tools/fpvbuddy-build-check.js` (the end of `npm run mcp:build`) stamps the build of this checkout.
if (process.argv[1]?.endsWith('/fpvbuddy-build-check.js')) {
  const repository = resolve(fileURLToPath(new URL('../../..', import.meta.url)));
  writeBuildStamp(repository, join(repository, BUILD_STAMP));
}
