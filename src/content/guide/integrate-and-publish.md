# Integrate and publish

How the work leaves your machine: pushed, checked by the CI, and published as a version.

## Before the first time

1. **A GitHub token for `ploid ci`.** It reads your CI's results through GitHub's API. It finds a token by itself if any of these holds:
   - `gh auth login` was done on this machine (`gh auth status` says so), or
   - git stores your GitHub credential (you push over HTTPS without typing it), or
   - `GH_TOKEN` is set in your environment.

   Over SSH without `gh`, create a fine-grained token with read access to the repository's Actions, commit statuses and checks, and put it in your shell's profile: `export GH_TOKEN=<token>`. Without a token, the push still happens; only the CI report is missing.
2. **Where work goes.** The first run asks you, once, and writes it in `docs/PROJECT.md`:

   ```yaml
   branches:
     work: main        # where you commit and push
     release: main     # what you publish; the same branch for one person
   images:             # e.g. ghcr.io/you, if the services' images are published; empty: none
   ```

3. **Images, only if you publish them:** `docker login ghcr.io` (or your registry) once. Ploidkit never handles that password.

## Integrate

When a feature or a change is done, in Claude Code, in the project's folder:

```
/ploid:project-integrate
```

Claude Code asks to run `git push`: answer yes. Ploidkit never allows a push without asking.

It tells you what went (by feature and change), then waits for the CI and reports it:

```
ploid ci 9f8e7d6 (you/shop): PASSED — 4 checks, 4 passed
```

When the CI is red, it says what failed in plain words, tries it on your machine, and records a change. Then:

```
/ploid:change-dev C-031
/ploid:project-integrate
```

## Publish

When you want a version:

```
/ploid:project-publish
```

It checks that the CI is green, works out the version and the CHANGELOG from what was done since the last one, runs every suite and acceptance script, and looks for secrets in the files. Then it shows you everything and asks once:

```
v0.4.0 (features → minor)

## v0.4.0 — 2026-12-13
### Features
- F-04 Inspection log
### Fixes and changes
- C-014 Session expired after 5 minutes (bug)

Gate: green — 4 suites, 31 integration scenarios, 4 acceptance scripts.
Next: push main and the tag v0.4.0; build and push ghcr.io/you/shop-api:0.4.0 and :latest.
Publish?
```

Answer yes. To use another number: `/ploid:project-publish --version v1.0.0`.

If anything fails, nothing is tagged: the failures become changes, as with a red CI.

## Check

```bash
ploid status
git tag --list 'v*'
```

`ploid status` confirms Ploidkit is current; the tag list shows the version you just published.
