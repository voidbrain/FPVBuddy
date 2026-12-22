import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';

const installer = join(import.meta.dirname, 'install-mcp-service.mjs');

describe('install-mcp-service: the Node the LaunchAgent runs (B-014-T01)', () => {
  let home;
  beforeEach(() => {
    home = realpathSync(mkdtempSync(join(tmpdir(), 'fpvbuddy-install-')));
  });
  afterEach(() => rmSync(home, { recursive: true, force: true }));

  const fakeNode = (path) => {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, '');
    return path;
  };
  /** Runs the real installer with a throwaway HOME, as if `node` were the Node running it. */
  const installedNode = (node) => {
    const as = `data:text/javascript,process.execPath=${encodeURIComponent(JSON.stringify(node))}`;
    execFileSync(process.execPath, ['--import', as, installer], {
      env: { ...process.env, HOME: home, FPVBUDDY_MCP_HOST: 'fpv-mac.example-tailnet.ts.net' },
    });
    const plist = readFileSync(join(home, 'Library/LaunchAgents/com.voidbrain.fpvbuddy-mcp.plist'), 'utf8');
    return plist.match(/<key>ProgramArguments<\/key><array><string>([^<]*)</)[1];
  };

  it('names the link Homebrew moves on an upgrade, not the versioned folder it removes', () => {
    const node = fakeNode(join(home, 'brew/Cellar/node/1.0.0_1/bin/node'));
    mkdirSync(join(home, 'brew/opt'));
    symlinkSync('../Cellar/node/1.0.0_1', join(home, 'brew/opt/node'));
    assert.equal(installedNode(node), join(home, 'brew/opt/node/bin/node'));
  });

  it('keeps the running Node when there is no such link, or it is not from Homebrew', () => {
    const unlinked = fakeNode(join(home, 'brew/Cellar/node/1.0.0_1/bin/node'));
    assert.equal(installedNode(unlinked), unlinked);
    const other = fakeNode(join(home, '.nvm/versions/node/v1.0.0/bin/node'));
    assert.equal(installedNode(other), other);
  });
});
