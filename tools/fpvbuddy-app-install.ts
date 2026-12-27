/*
 * FPVBuddy as an installed app (F-114-T02), following NERV's app contract (nerv:F-265-T02): a built copy in
 * ~/.fpvbuddy that launchd starts on demand, without a terminal, npm or this checkout. The store stays where
 * tools/fpvbuddy-store.ts resolves it (default ~/.fpvbuddy/data); nothing here writes or deletes it, and the
 * MCP service com.voidbrain.fpvbuddy-mcp on port 8787 is never touched.
 */
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:net';
import { basename, dirname, isAbsolute, join, resolve, sep } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { APP_ID, APP_PORT } from './fpvbuddy-app-server.js';
import { blueprintsCommand } from './fpvbuddy-drawing.js';

export { APP_ID, APP_PORT };
export const APP_LABEL = 'com.voidbrain.fpvbuddy';

const MCP_LABEL = 'com.voidbrain.fpvbuddy-mcp';
const RESERVED_PORTS = new Set([4200, 8787]);

/** What launchd starts, inside a version folder. */
const PROGRAM = 'server/tools/fpvbuddy-serve.js';

export interface AppOptions {
  /** The checkout the copy is made from. */
  repo: string;
  /** The user's home: `.fpvbuddy/` lives in it. */
  home: string;
  /** The durable store folder (resolved by tools/fpvbuddy-store.ts); never written or deleted here. */
  dataDir: string;
  label: string;
  port: number;
  /** FPVBUDDY_BLUEPRINTS (fpvbuddy-drawing.ts); unset, an update keeps the one before, and an empty one takes it away. */
  blueprints?: string;
  node: string;
  run: (command: string, args: string[], cwd?: string) => { status: number | null; stdout: string };
  /** How long launchd and the page may take to answer. */
  patienceMs: number;
}

const pathsOf = (home: string) => {
  const base = join(home, `.${APP_ID}`);
  return {
    base,
    first: join(base, 'app'),
    versions: join(base, 'versions'),
    // What launchd starts: it only ever names a version that has answered, so a killed install changes nothing.
    agent: join(base, 'agent.plist'),
    // The version an install is trying.
    trial: join(base, 'agent.trial.plist'),
  };
};

const escapeXml = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

const unescapeXml = (text: string) =>
  text.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');

const labelOf = (label: string) => `<key>Label</key><string>${escapeXml(label)}</string>`;

// Finder's file, or a launchd file a kill left half-written.
const isLitter = (name: string) =>
  name === '.DS_Store' || /^agent\.(?:trial\.)?plist\.\d+\.tmp$/.test(name);

const namesIn = (folder: string) =>
  existsSync(folder) ? readdirSync(folder).filter((name) => !isLitter(name)) : [];

function resolveExisting(targetPath: string): string {
  let current = resolve(targetPath);
  const tail: string[] = [];
  while (!existsSync(current)) {
    const parent = dirname(current);
    if (parent === current) break;
    tail.unshift(basename(current));
    current = parent;
  }
  return join(existsSync(current) ? realpathSync.native(current) : current, ...tail);
}

const overlaps = (a: string, b: string) =>
  a === b || a.startsWith(`${b}${sep}`) || b.startsWith(`${a}${sep}`);

// Something in ~/.fpvbuddy that is not this app's, or undefined. Whoever writes or deletes there asks this first.
// A copy is proven by its own app.json, or by this app's launchd file running from it; its place alone proves nothing.
function foreign({ home, label }: AppOptions): string | undefined {
  const { base, first, versions, agent, trial } = pathsOf(home);
  // lstat: a link is neither a file nor a folder here, whatever it leads to.
  const isFolder = (path: string) => lstatSync(path).isDirectory();
  if (lstatSync(base, { throwIfNoEntry: false })?.isDirectory() === false) return base;
  const isAgent = (path: string) =>
    lstatSync(path).isFile() && readFileSync(path, 'utf8').includes(labelOf(label));
  const runs = [agent, trial]
    .filter((path) => existsSync(path) && isAgent(path))
    .map((path) => versionIn(home, path));
  const isCopy = (folder: string) => {
    if (!isFolder(folder)) return false;
    if (runs.includes(folder) || readdirSync(folder).length === 0) return true;
    try {
      return appFile(folder).id === APP_ID;
    } catch {
      return false;
    }
  };
  const isOurs = (name: string): boolean => {
    const path = join(base, name);
    if (path === agent || path === trial) return isAgent(path);
    if (path === first || path === `${first}.new`) return isCopy(path);
    if (!isFolder(path)) return false;
    // The MCP service's default store and the owner's inbox lie here too: never touched.
    if (name === 'data' || name === 'inbox') return true;
    if (path === versions) {
      return namesIn(path).every(
        (commit) => /^[0-9a-f]{40}(?:\.new)?$/.test(commit) && isCopy(join(path, commit)),
      );
    }
    return (
      name === 'logs' &&
      namesIn(path).every((log) => log === 'app.log' && lstatSync(join(path, log)).isFile())
    );
  };
  const name = namesIn(base).find((entry) => !isOurs(entry));
  return name && join(base, name);
}

function refuseForeign(options: AppOptions): void {
  const { base, first, versions } = pathsOf(options.home);
  if (!isAbsolute(options.dataDir)) {
    throw new Error('FPVBUDDY_DATA_DIR must be an absolute path.');
  }
  // An update or an uninstall deletes app, versions and logs; refuse a data folder that overlaps them.
  const realData = resolveExisting(options.dataDir);
  for (const managed of [first, `${first}.new`, versions, join(base, 'logs')]) {
    if (overlaps(realData, resolveExisting(managed))) {
      throw new Error(`${options.dataDir} would be deleted with ${managed}: move it first`);
    }
  }
  const path = foreign(options);
  if (path) throw new Error(`${base} exists and is not this app's: look at ${path} first`);
}

function refuseReserved(options: AppOptions): void {
  if (options.label === MCP_LABEL) {
    throw new Error(`Label ${MCP_LABEL} belongs to the MCP service and cannot be used here`);
  }
  if (!Number.isInteger(options.port) || options.port < 1 || options.port > 65535 || RESERVED_PORTS.has(options.port)) {
    throw new Error(`Invalid or reserved port ${options.port}`);
  }
}

/** Writes beside the target and renames, so that a kill never leaves half a file under its name. */
function writeAtomic(file: string, text: string): void {
  const temp = `${file}.${process.pid}.tmp`;
  writeFileSync(temp, text, { mode: 0o600 });
  renameSync(temp, file);
}

// Homebrew removes Cellar/node/<version> at an upgrade; its opt/node link moves to the new one.
function stableNode(node: string): string {
  const link = node.replace(/\/Cellar\/([^/]+)\/[^/]+\/bin\/node$/, '/opt/$1/bin/node');
  return existsSync(link) ? link : node;
}

function agentOf(options: AppOptions, version: string): string {
  const { base } = pathsOf(options.home);
  const text = (value: string) => `<string>${escapeXml(value)}</string>`;
  const env = {
    FPVBUDDY_DATA_DIR: options.dataDir,
    FPVBUDDY_PAGE: join(version, 'page'),
    FPVBUDDY_PORT: String(options.port),
    ...(options.blueprints ? { FPVBUDDY_BLUEPRINTS: options.blueprints } : {}),
  };
  const variables = Object.entries(env).map(([key, value]) => `<key>${key}</key>${text(value)}`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  ${labelOf(options.label)}
  <key>ProgramArguments</key><array>${text(stableNode(options.node))}${text(join(version, PROGRAM))}</array>
  <key>WorkingDirectory</key>${text(base)}
  <key>EnvironmentVariables</key><dict>${variables.join('')}</dict>
  <key>RunAtLoad</key><true/>
  <key>StandardOutPath</key>${text(join(base, 'logs/app.log'))}
  <key>StandardErrorPath</key>${text(join(base, 'logs/app.log'))}
</dict></plist>
`;
}

// What the installed launchd file says about Blueprints.
function blueprintsIn(home: string): string | undefined {
  const { agent } = pathsOf(home);
  if (!existsSync(agent)) return undefined;
  const value = /<key>FPVBUDDY_BLUEPRINTS<\/key><string>(.*?)<\/string>/.exec(readFileSync(agent, 'utf8'))?.[1];
  return value && unescapeXml(value);
}

type AppFile = { id: string; version: string; source: { commit: string } };
const appFile = (version: string): AppFile =>
  JSON.parse(readFileSync(join(version, 'app.json'), 'utf8')) as AppFile;

// The version folder the installed launchd file starts.
function currentVersion(home: string): string | undefined {
  const { agent } = pathsOf(home);
  return existsSync(agent) ? versionIn(home, agent) : undefined;
}

// The app's own folder that a launchd file runs from; undefined when it runs something else.
function versionIn(home: string, agent: string): string | undefined {
  const { first, versions } = pathsOf(home);
  const text = readFileSync(agent, 'utf8');
  const commit = /\/versions\/([0-9a-f]{40})\/server\/tools\/fpvbuddy-serve\.js</.exec(text)?.[1];
  const folder = commit ? join(versions, commit) : first;
  return text.includes(`<string>${escapeXml(join(folder, PROGRAM))}</string>`) ? folder : undefined;
}

// app.json goes last, so that a copy half deleted by a kill still says whose it is.
function removeCopy(folder: string): void {
  if (!lstatSync(folder, { throwIfNoEntry: false })?.isDirectory()) return;
  for (const name of readdirSync(folder)) {
    if (name !== 'app.json') rmSync(join(folder, name), { recursive: true, force: true });
  }
  rmSync(folder, { recursive: true });
}

function isComplete(version: string): boolean {
  try {
    return typeof appFile(version).source.commit === 'string';
  } catch {
    return false;
  }
}

function copy({ repo, port }: AppOptions, folder: string, commit: string): void {
  const next = `${folder}.new`;
  removeCopy(next);
  mkdirSync(next, { recursive: true });
  const { version } = JSON.parse(readFileSync(join(repo, 'package.json'), 'utf8')) as {
    version: string;
  };
  const app = {
    contract: 1,
    id: APP_ID,
    name: 'FPVBuddy',
    icon: '🚁',
    what: { en: 'Batteries, drones and spare parts', it: 'Batterie, droni e ricambi' },
    version: `${version}+${commit.slice(0, 7)}`,
    source: { checkout: repo, commit },
    address: `http://127.0.0.1:${port}`,
    runs: 'on-demand',
    data: 'elsewhere',
  };
  // First: it says whose folder this is if the copy is killed.
  writeFileSync(join(next, 'app.json'), `${JSON.stringify(app, null, 2)}\n`);
  cpSync(join(repo, 'dist/app'), join(next, 'server'), {
    recursive: true,
    filter: (src) => !/\.test\.js(?:\.map)?$/.test(src),
  });
  cpSync(join(repo, 'dist/FPVBuddy/browser'), join(next, 'page'), { recursive: true });
  removeCopy(folder);
  renameSync(next, folder);
}

const target = (label: string) => `gui/${process.getuid!()}/${label}`;
const isLoaded = ({ run, label }: AppOptions) =>
  run('launchctl', ['print', target(label)]).status === 0;

const portFree = (port: number) =>
  new Promise<boolean>((resolvePort) => {
    const probe = createServer();
    probe.once('error', () => resolvePort(false));
    probe.listen(port, '127.0.0.1', () => probe.close(() => resolvePort(true)));
  });

/** Another program holds the port: nothing is loaded into launchd then, because it could not listen. */
async function refuseTakenPort(options: AppOptions): Promise<void> {
  if (!isLoaded(options) && !(await portFree(options.port))) {
    throw new Error(`port ${options.port} is used by another program`);
  }
}

async function answers(port: number, version: string): Promise<boolean> {
  try {
    const reply = await fetch(`http://127.0.0.1:${port}/app/health`, {
      signal: AbortSignal.timeout(2000),
    });
    if (!reply.ok) return false;
    const health = (await reply.json()) as { app?: unknown; version?: unknown };
    return health.app === APP_ID && health.version === version;
  } catch {
    return false;
  }
}

// launchd answers before a change is complete, so each result is waited for.
async function eventually(
  { patienceMs }: AppOptions,
  attempt: () => boolean | Promise<boolean>,
  failure: string,
): Promise<void> {
  const end = Date.now() + patienceMs;
  while (!(await attempt())) {
    if (Date.now() > end) throw new Error(failure);
    await wait(100);
  }
}

export async function stop(options: AppOptions): Promise<void> {
  refuseReserved(options);
  if (!isLoaded(options)) return;
  options.run('launchctl', ['bootout', target(options.label)]);
  await eventually(options, () => !isLoaded(options), `launchd did not stop ${options.label}`);
  await eventually(options, () => portFree(options.port), `port ${options.port} still answers`);
}

export async function start(options: AppOptions): Promise<void> {
  refuseReserved(options);
  const version = currentVersion(options.home);
  if (!version) throw new Error('FPVBuddy is not installed');
  if (!isComplete(version)) throw new Error('The installed copy is not complete: install it again');
  await startFrom(options, pathsOf(options.home).agent, version);
}

async function startFrom(options: AppOptions, agent: string, version: string): Promise<void> {
  const { base } = pathsOf(options.home);
  // An app that ended by itself stays loaded without a process.
  if (!(await answers(options.port, appFile(version).version))) await stop(options);
  await refuseTakenPort(options);
  if (!isLoaded(options)) {
    options.run('launchctl', ['bootstrap', `gui/${process.getuid!()}`, agent]);
  }
  const failure = `FPVBuddy did not answer on port ${options.port}; what went wrong: ${join(base, 'logs/app.log')}`;
  await eventually(options, () => answers(options.port, appFile(version).version), failure);
}

async function check(options: AppOptions): Promise<string> {
  const { repo, run } = options;
  refuseReserved(options);
  refuseForeign(options);
  // The copy names its commit, so it is made from that commit only.
  if (run('git', ['status', '--porcelain'], repo).stdout.trim() !== '') {
    throw new Error(`${repo} has changes that are not committed`);
  }
  const commit = run('git', ['rev-parse', 'HEAD'], repo).stdout.trim();
  if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error(`${repo} is not a Git checkout`);
  await refuseTakenPort(options);
  return commit;
}

const versionFolders = (versions: string) => namesIn(versions).map((name) => join(versions, name));

/** Installs FPVBuddy, or updates it to this checkout. A version that does not answer is taken away again. */
export async function install(asked: AppOptions): Promise<{ version: string; running: boolean }> {
  const options = { ...asked, blueprints: asked.blueprints ?? blueprintsIn(asked.home) };
  // A wrong setting would end the installed program at its start.
  blueprintsCommand(options.blueprints);
  const paths = pathsOf(options.home);
  const commit = await check(options);
  const installed = currentVersion(options.home);
  const old = installed && isComplete(installed) ? installed : undefined;
  const same = old !== undefined && appFile(old).source.commit === commit;
  const next = same ? old : old ? join(paths.versions, commit) : paths.first;
  if (!same && options.run('npm', ['run', 'build:app'], options.repo).status !== 0) {
    throw new Error('npm run build:app failed');
  }
  mkdirSync(paths.base, { recursive: true, mode: 0o700 });
  // First of all, so that whatever a kill leaves here is known as this app's.
  writeAtomic(paths.trial, agentOf(options, next));
  mkdirSync(join(paths.base, 'logs'), { recursive: true, mode: 0o700 });
  if (!same) copy(options, next, commit);

  const oldAgent = old && readFileSync(paths.agent, 'utf8');
  const wasRunning = isLoaded(options);
  try {
    await stop(options);
    await startFrom(options, paths.trial, next);
    renameSync(paths.trial, paths.agent);
    // Once more if it stays on, so that launchd has it from the file that stays.
    await stop(options);
    if (!old || wasRunning) await start(options);
  } catch (error) {
    // The files first: the port may be another program's by now, and then neither a stop nor a start succeeds.
    if (oldAgent) writeAtomic(paths.agent, oldAgent);
    else rmSync(paths.agent, { force: true });
    let now = oldAgent
      ? 'The version before is installed again, and off as it was'
      : 'Nothing is installed';
    try {
      await stop(options);
      if (oldAgent && wasRunning) {
        await start(options);
        now = 'The version before runs again';
      }
    } catch (failure) {
      if (oldAgent && wasRunning) {
        now = `The version before is installed again, but does not run: ${(failure as Error).message}`;
      }
    }
    if (!same) removeCopy(next);
    rmSync(paths.trial, { force: true });
    throw new Error(`${(error as Error).message}. ${now}.`, { cause: error });
  }
  // The version before stays beside the new one; older ones go.
  if (!same) {
    for (const folder of [paths.first, ...versionFolders(paths.versions)]) {
      if (folder !== next && folder !== old) removeCopy(folder);
    }
  }
  return { version: appFile(next).version, running: !old || wasRunning };
}

/** Stops FPVBuddy and removes its copy, its launchd file and its log. The owner's store stays as it is. */
export async function uninstall(options: AppOptions): Promise<void> {
  const { base, first, versions, agent, trial } = pathsOf(options.home);
  refuseReserved(options);
  refuseForeign(options);
  await stop(options);
  if (!existsSync(base)) return;
  // The launchd file first: should this end halfway, nothing starts a copy that is half gone.
  for (const file of [agent, trial]) rmSync(file, { force: true });
  for (const folder of [first, `${first}.new`, ...versionFolders(versions)]) removeCopy(folder);
  for (const name of ['versions', 'logs']) {
    rmSync(join(base, name), { recursive: true, force: true });
  }
  for (const name of readdirSync(base)) {
    if (isLitter(name)) rmSync(join(base, name));
  }
  // Keep ~/.fpvbuddy if the store (~/.fpvbuddy/data) lives inside it.
  if (readdirSync(base).length === 0) rmdirSync(base);
}
