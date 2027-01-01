import { existsSync, readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const host = process.env['FPVBUDDY_MCP_HOST']?.trim().toLowerCase();
if (!host || !/^[a-z0-9.-]+$/.test(host) || host.startsWith('.') || host.endsWith('.')) {
  throw new Error('Set FPVBUDDY_MCP_HOST to this Mac’s tailnet DNS name, without scheme or path.');
}

const repository = resolve(fileURLToPath(new URL('..', import.meta.url)));
// B-014-T01: Homebrew removes Cellar/node/<version> on an upgrade; its opt/node link moves to the new one.
const link = process.execPath.replace(/\/Cellar\/([^/]+)\/[^/]+\/bin\/node$/, '/opt/$1/bin/node');
const node = existsSync(link) ? link : process.execPath;
const program = join(repository, 'dist/mcp/tools/fpvbuddy-mcp.js');
const label = 'com.voidbrain.fpvbuddy-mcp';
const escapeXml = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');
const launchAgents = join(homedir(), 'Library/LaunchAgents');
const target = join(launchAgents, `${label}.plist`);
// F-016-T05: the nightly snapshots are also copied to these folders. Without FPVBUDDY_BACKUP_DIRS a reinstall keeps the
// ones the installed file names (already escaped there); it never guesses one.
const installed = existsSync(target) ? readFileSync(target, 'utf8') : '';
const backupDirs = process.env['FPVBUDDY_BACKUP_DIRS']
  ? escapeXml(process.env['FPVBUDDY_BACKUP_DIRS'])
  : installed.match(/<key>FPVBUDDY_BACKUP_DIRS<\/key>\s*<string>([^<]+)<\/string>/)?.[1];
const backupEntry = backupDirs ? `<key>FPVBUDDY_BACKUP_DIRS</key><string>${backupDirs}</string>` : '';
const plist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>${label}</string>
  <key>ProgramArguments</key><array><string>${escapeXml(node)}</string><string>${escapeXml(program)}</string></array>
  <key>WorkingDirectory</key><string>${escapeXml(repository)}</string>
  <key>EnvironmentVariables</key><dict><key>FPVBUDDY_MCP_HOST</key><string>${escapeXml(host)}</string><key>FPVBUDDY_MCP_PORT</key><string>8787</string>${backupEntry}</dict>
  <key>RunAtLoad</key><true/><key>KeepAlive</key><true/>
  <key>StandardOutPath</key><string>${escapeXml(join(homedir(), 'Library/Logs/fpvbuddy-mcp.log'))}</string>
  <key>StandardErrorPath</key><string>${escapeXml(join(homedir(), 'Library/Logs/fpvbuddy-mcp-error.log'))}</string>
</dict></plist>
`;
await mkdir(launchAgents, { recursive: true });
await writeFile(target, plist, { mode: 0o600 });
process.stdout.write(`Wrote ${target}\n`);
if (!backupDirs) {
  process.stdout.write('No backup folder is set: the nightly snapshots stay on this Mac only. Set FPVBUDDY_BACKUP_DIRS and install again.\n');
}
