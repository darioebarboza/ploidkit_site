# Install

Once per machine. The host needs only **Docker** and **Claude Code** (2.1.323 or later); `ploid` is a single binary that carries the Claude Code plugin.

## 1. The binary and the plugin

**Linux and macOS:**

```bash
curl -fsSL https://ploidkit.com/install.sh | sh
```

**Windows** (PowerShell):

```powershell
irm https://ploidkit.com/install.ps1 | iex
```

The script downloads the binary for your system, checks it against the version's `SHA256SUMS` (nothing is installed if they differ), puts it in `~/.local/bin` (on Windows, `%LOCALAPPDATA%\Programs\ploid`, added to your `PATH`), then runs `ploid setup`.

`ploid setup` extracts the `ploid` plugin into Ploidkit's folder (`~/.config/ploidkit/` on Linux), registers it in Claude Code as the `ploidkit` marketplace, and installs the plugin turned off. If `claude` is not on the `PATH` yet, it prints the commands for you to run later. The plugin turns on only in the projects where you run `ploid init`: `/plugin` in any other project shows it installed and disabled.

The folder of the binary must be on the `PATH`, because the plugin's hooks call `ploid`. If it is not, the script prints the line to add to your shell's configuration. Check it in a new terminal: `ploid version`.

Settings for the script, as environment variables:

| Variable | What it does |
|---|---|
| `PLOID_VERSION=v0.1.0` | installs that version instead of the latest |
| `PLOID_INSTALL_DIR=<folder>` | puts the binary there |
| `PLOID_NO_SETUP=1` | installs the binary only; run `ploid setup` yourself |

For example: `curl -fsSL https://ploidkit.com/install.sh | PLOID_VERSION=v0.1.0 sh`.

### By hand

[Downloads](https://ploidkit.com/download/) lists each version's files: `ploid_<version>_<system>_<processor>.tar.gz` (`.zip` on Windows) and `SHA256SUMS`. Check the archive, put `ploid` on your `PATH`, then run `ploid setup`:

```bash
grep linux_amd64.tar.gz SHA256SUMS | sha256sum -c -     # macOS: shasum -a 256 -c -
tar -xzf ploid_v0.1.0_linux_amd64.tar.gz ploid
install -m 755 ploid ~/.local/bin/ploid
ploid setup
```

### The plugin as a zip

`ploid-plugin_<version>.zip`, on the same page, is the plugin alone, for an app that installs Claude Code plugins from a zip. `ploid setup --zip <file>` writes the same zip from the binary. The plugin's hooks still call `ploid`, so the binary must be installed too.

## 2. Docker's build cache

Every task rebuilds images, and without a limit BuildKit's cache grew 2 to 4 GB an hour during a sweep. `ploid clean` handles containers, images and volumes; the build cache is the Docker daemon's job. Add this block to `/etc/docker/daemon.json` once (on Docker Desktop: Settings → Docker Engine):

```json
{
  "builder": {
    "gc": {
      "enabled": true,
      "defaultReservedSpace": "5GB",
      "policy": [
        { "maxUsedSpace": "1GB", "keepDuration": "48h", "filter": ["type=source.local"] },
        { "reservedSpace": "5GB", "maxUsedSpace": "15GB", "keepDuration": "168h" },
        { "reservedSpace": "5GB", "minFreeSpace": "30GB", "maxUsedSpace": "25GB", "all": true }
      ]
    }
  }
}
```

1. Build contexts, sent again on every build, are kept up to 1 GB and 48 hours.
2. Cache unused for a week is trimmed down to 15 GB.
3. The whole cache never passes 25 GB, and is trimmed further while the disk has less than 30 GB free; 5 GB are always kept so builds stay fast.

Scale the numbers to the disk: the cap at about 10% of it, the free-space floor at about 15%. Check the file with `sudo dockerd --validate --config-file /etc/docker/daemon.json`, then `sudo systemctl restart docker`, which stops running containers: do it when no sweep or manual test is running. `docker builder prune` frees the cache at once.

## 3. Code intelligence (optional, recommended)

A language server lets agents find code by symbol and see the type errors of their own edits at once, instead of rereading files. It is the one thing Ploidkit installs outside Docker, because Claude Code starts it on the host, and it only reads code. Once per machine, for each language your projects use:

| Language | Binary on the host | Plugin |
|---|---|---|
| Go | `go install golang.org/x/tools/gopls@latest` | `gopls-lsp` |
| TypeScript, JavaScript | `npm install -g typescript-language-server typescript` | `typescript-lsp` |
| Python | `npm install -g pyright` | `pyright-lsp` |
| Rust | `rustup component add rust-analyzer` | `rust-analyzer-lsp` |
| Java | `jdtls`, from Eclipse JDT.LS | `jdtls-lsp` |

Check that the binary is on the `PATH` (`which gopls`), then, inside Claude Code, one line per language:

```
/plugin install gopls-lsp@claude-plugins-official
```

To check it works, ask Claude to introduce a type error in a file of that language and fix it: a line `Found N new diagnostic issues` under the edit means the server started; otherwise `/plugin`, tab **Errors**, names the missing binary. `/ploid:arch-define` and `/ploid:project-onboard` tell you which ones a project needs. More in Claude Code's [code intelligence guide](https://code.claude.com/docs/en/plugins/code-intelligence).

## Updating

Run the install command again: it replaces the binary with the latest version. Then run `ploid update` in each project. The plugin refreshes itself: the next Claude Code session extracts the new one and tells you to run `/reload-plugins`.

## Uninstalling

```bash
claude plugin uninstall ploid@ploidkit --scope user
claude plugin marketplace remove ploidkit
rm ~/.local/bin/ploid
rm -rf ~/.config/ploidkit      # macOS: ~/Library/Application\ Support/ploidkit; Windows: %AppData%\ploidkit
```

The projects keep their documents; `.claude/ploid/` and Ploidkit's block in `CLAUDE.md` can be deleted by hand.

## Check

`ploid status`, in a project, shows the binary's version, whether the plugin on this machine is current, whether Claude Code has it on in that folder, the project's installed version, and any Ploidkit file modified by hand.

## License

Installing or using Ploidkit means accepting its [license](https://ploidkit.com/license/): free to use for your own projects, personal or commercial; not to be copied, redistributed or modified, except the files it installs in your projects, which are yours to change.
