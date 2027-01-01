# B-014-T02: reinstall the MCP service

Done 2026-12-22 (`build 4db148d`). The steps stay here for the next time the LaunchAgent must be written again (docs/mcp-tools.md).

Fifteen minutes, on the Mac that runs `com.voidbrain.fpvbuddy-mcp`. Do not restart the service any other way before this: its LaunchAgent names a Node that is no longer on the disk, so a plain restart leaves it down. The data in `~/.fpvbuddy/data` is not touched.

Step 1 can be done at any time. Do steps 2 to 4 in one go, without a break: step 2 already replaces the running service's packages and build.

1. Go to the service's checkout and bring it to main. Paste:

   ```sh
   cd "$(plutil -extract WorkingDirectory raw ~/Library/LaunchAgents/com.voidbrain.fpvbuddy-mcp.plist)" && git status --short && git fetch && git merge --ff-only origin/main && git log -1 --format=%h
   ```

   Expected: no changed files are listed, and the last line is main's newest commit. If files are listed or the merge is refused, stop and tell the agent.

2. Build. Paste:

   ```sh
   npm ci && npm run mcp:build && cat dist/mcp/build.json
   ```

   Expected: no error; the last line names the commit of step 1.

   On an error here, close and restart nothing: paste the output to the agent and wait. The old service has not been stopped.

3. Keep a copy of the old LaunchAgent file, then write it again (same host name, current Node, backup folder). Paste:

   ```sh
   { [ -e ~/fpvbuddy-mcp.plist.before-b-014 ] || cp ~/Library/LaunchAgents/com.voidbrain.fpvbuddy-mcp.plist ~/fpvbuddy-mcp.plist.before-b-014; } && FPVBUDDY_MCP_HOST="$(plutil -extract EnvironmentVariables.FPVBUDDY_MCP_HOST raw ~/Library/LaunchAgents/com.voidbrain.fpvbuddy-mcp.plist)" /opt/homebrew/bin/node tools/install-mcp-service.mjs && ls "$(plutil -extract ProgramArguments.0 raw ~/Library/LaunchAgents/com.voidbrain.fpvbuddy-mcp.plist)" && plutil -extract EnvironmentVariables.FPVBUDDY_BACKUP_DIRS raw ~/Library/LaunchAgents/com.voidbrain.fpvbuddy-mcp.plist
   ```

   Expected: `Wrote …plist`, then `/opt/homebrew/opt/node/bin/node` (not `No such file or directory`), then the `NERV-backups/fpvbuddy` folder. The copy is `~/fpvbuddy-mcp.plist.before-b-014`; pasting again does not overwrite it.

   Go on to step 4 only if the path is exactly `/opt/homebrew/opt/node/bin/node`. Otherwise stop here and paste the output to the agent: the old service has not been stopped.

4. Load it. `kickstart` alone does not read the new file, so it is unloaded first. Paste:

   ```sh
   launchctl bootout "gui/$(id -u)/com.voidbrain.fpvbuddy-mcp"; sleep 3; launchctl bootstrap "gui/$(id -u)" ~/Library/LaunchAgents/com.voidbrain.fpvbuddy-mcp.plist; sleep 5; tail -1 ~/Library/Logs/fpvbuddy-mcp.log; tail -3 ~/Library/Logs/fpvbuddy-mcp-error.log
   ```

   Expected: `FPVBuddy MCP listening …` with `build <commit of step 1>`. If `bootstrap` says `Input/output error`, wait ten seconds and paste the same line again; `No such process` from `bootout` on that second paste is harmless.

   If no line with `build <commit>` appears, the service is down but the data is untouched: paste the output to the agent and wait. A `listening` line without `build` is an old one from the log: the new service did not start.

Then tell the agent in an FPVBuddy session: `B-014-T02 done`, with the last output. While the home backup drive is not connected, a log line about the missing backup folder is normal.

That Node path is Homebrew's own link, so a later Node upgrade needs nothing here. If step 3 printed a path with `Cellar` in it, step 1 did not reach the main that has B-014-T01: start again from step 1.
