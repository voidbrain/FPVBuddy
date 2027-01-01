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

describe('install-mcp-service: the folders of the off-host copies (F-016-T05)', () => {
  let home;
  let target;
  beforeEach(() => {
    home = realpathSync(mkdtempSync(join(tmpdir(), 'fpvbuddy-install-')));
    target = join(home, 'Library/LaunchAgents/com.voidbrain.fpvbuddy-mcp.plist');
  });
  afterEach(() => rmSync(home, { recursive: true, force: true }));

  /** Runs the real installer with a throwaway HOME and returns what it prints; `dirs` is FPVBUDDY_BACKUP_DIRS. */
  const install = (dirs) => {
    const env = { ...process.env, HOME: home, FPVBUDDY_MCP_HOST: 'fpv-mac.example-tailnet.ts.net' };
    delete env.FPVBUDDY_BACKUP_DIRS;
    if (dirs) env.FPVBUDDY_BACKUP_DIRS = dirs;
    return execFileSync(process.execPath, [installer], { env, encoding: 'utf8' });
  };
  const named = () => readFileSync(target, 'utf8').match(/<key>FPVBUDDY_BACKUP_DIRS<\/key>\s*<string>([^<]*)</)?.[1];

  it('a reinstall keeps the folders the installed service file names', () => {
    install('/drives/a & b/NERV-backups/fpvbuddy:/drives/c/fpvbuddy');
    const before = named();
    assert.equal(before, '/drives/a &amp; b/NERV-backups/fpvbuddy:/drives/c/fpvbuddy');
    install();
    assert.equal(named(), before);
  });

  it('keeps them too when macOS has written the service file again on separate lines', () => {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, '<dict>\n\t<key>FPVBUDDY_BACKUP_DIRS</key>\n\t<string>/drives/c/fpvbuddy</string>\n</dict>\n');
    install();
    assert.equal(named(), '/drives/c/fpvbuddy');
  });

  it('folders given at the install replace the installed ones', () => {
    install('/drives/old/fpvbuddy');
    install('/drives/new/fpvbuddy');
    assert.equal(named(), '/drives/new/fpvbuddy');
  });

  it('with none installed and none given it names no folder and says so', () => {
    const printed = install();
    assert.equal(named(), undefined);
    assert.match(printed, /No backup folder is set/);
  });
});
