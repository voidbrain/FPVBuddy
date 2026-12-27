/*
 * npm run app -- install | start | stop | uninstall: FPVBuddy as an installed app (fpvbuddy-app-install.ts).
 */
import { spawnSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join } from 'node:path';
import {
  APP_LABEL,
  APP_PORT,
  install,
  start,
  stop,
  uninstall,
  type AppOptions,
} from './fpvbuddy-app-install.js';
import { resolveDataDir } from './fpvbuddy-store.js';

const home = homedir();
const dataDir = resolveDataDir(process.env, home);
const options: AppOptions = {
  // Compiled file lives at <repo>/dist/app/tools/fpvbuddy-app.js.
  repo: join(import.meta.dirname, '..', '..', '..'),
  home,
  dataDir,
  label: APP_LABEL,
  port: APP_PORT,
  blueprints: process.env['FPVBUDDY_BLUEPRINTS'],
  node: process.execPath,
  run: (program, args, cwd) => {
    const { status, stdout } = spawnSync(program, args, { cwd, encoding: 'utf8' });
    return { status, stdout: stdout ?? '' };
  },
  patienceMs: 30_000,
};
const address = `http://127.0.0.1:${APP_PORT}`;

try {
  switch (process.argv[2]) {
    case 'install': {
      const { version, running } = await install(options);
      console.log(
        `FPVBuddy ${version} is installed and ${running ? `runs on ${address}` : 'off, as before'}`,
      );
      console.log(`It reads the store in ${dataDir}`);
      break;
    }
    case 'start':
      await start(options);
      console.log(`FPVBuddy runs on ${address}`);
      break;
    case 'stop':
      await stop(options);
      console.log('FPVBuddy is off');
      break;
    case 'uninstall':
      await uninstall(options);
      console.log('FPVBuddy is removed; your store is as it was');
      break;
    default:
      console.error('Usage: npm run app -- install | start | stop | uninstall');
      process.exitCode = 2;
  }
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
}
