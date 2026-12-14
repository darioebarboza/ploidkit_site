# Problems and what to do

Each problem with what you see and the exact steps. When nothing here fits, `/ploid:project-compass` reads the project's state and says what is wrong.

## The sweep stopped halfway

**You see:** Claude Code was closed, the machine slept, or a usage limit was reached in the middle of `/ploid:feature-dev`.

Run the same command again:

```
/ploid:feature-dev F-03
```

It resumes from the first task that is not built. A task that was halfway may come back `blocked` as stuck, with what was left: answer as in "A task is blocked".

## The budget was reached

**You see:** `■ F-03 stopped: 3000000 of 3000000 output tokens spent`, and the tasks that did not start.

The budget stops a runaway feature. Look at what it spent first: `ploid report --feature F-03`. If the feature is just big, raise its budget in its `feature.md`:

```yaml
budget: 5M
```

and run `/ploid:feature-dev F-03` again.

## A task is blocked

**You see:** a task with `status: blocked` in the report, with `hard-stop` or `stuck`.

- **Hard stop** — it needs your answer (a decision, a credential, data that would be deleted). Answer the question in the task file's Blocked section, or tell the session, then: `/ploid:task-dev F-03-T-07`.
- **Stuck** — it could not solve something. Give a hint and retry on Sonnet: `/ploid:task-dev F-03-T-07` with your hint; or retry on a stronger model: `/ploid:task-dev F-03-T-07 --model opus`. Nothing is retried before you say so.

The same for a change: `/ploid:change-dev C-014`.

## A task cannot prove its criteria

**You see:** `ploid prove F-03-T-02: NOT PROVEN` in the task's result, or the task blocked as stuck after several proof rounds.

```bash
ploid prove F-03-T-02
```

prints the last proof: which criterion has no test, which test fails, and which already passed before the task (it does not test the change). Usually the criterion asks for something the code already did: change its type to `keeps` in the task file, then `/ploid:task-dev F-03-T-02`.

## The CI is red

**You see:** `ploid ci …: FAILED` at the end of `/ploid:project-integrate`.

It already recorded a change with the error. Run what it says:

```
/ploid:change-dev C-031
/ploid:project-integrate
```

To read the CI again by hand: `ploid ci`; the whole log of a failed job is in `.ploid/logs/ci-<job>.log`.

## ploid ci finds no token

**You see:** `GitHub does not show you/shop without a token`.

Either `gh auth login`, or put a token in your shell's profile: `export GH_TOKEN=<token>`, with read access to the repository's Actions, checks and commit statuses. Then open a new terminal and start Claude Code from it.

## A test fails sometimes

**You see:** `intermittent` on a failure, or "failed 2 of 5 alone".

```bash
ploid test --repeat 10 -- <the one-test command from CLAUDE.md>
```

confirms it. It is a bug — of the test or of the code — and it blocks releases: the review turns it into a fix, or `/ploid:change-dev` with the change it recorded. Never add a retry or a `sleep` to hide it.

## The skills do not show

**You see:** `/ploid:` lists nothing, or old skills.

```bash
ploid status
```

- `installed  no — run ploid init`, or `settings … not enabled — run ploid update`: run that command here.
- `plugin     missing or from another version — run ploid setup`: run `ploid setup`, then `/reload-plugins` in Claude Code.
- `PATH       ploid not found`: add the folder `ploid` is in (`~/.local/bin` if the install script put it there) to your `PATH` in your shell's profile, open a new terminal, and start Claude Code from it.

## `/ploid:feature-dev` says workflows are off

Turn them on in Claude Code: `/config` → workflows (on the Pro plan they start off). Check that neither `disableWorkflows` in your settings nor `CLAUDE_CODE_DISABLE_WORKFLOWS` in your environment is set.

## The disk is full

```bash
ploid clean
docker builder prune
```

The first removes what tests left in Docker; the second, the build cache. To stop it from growing again, set the build cache limit once: [Docker's build cache](/guide/install/#2-dockers-build-cache).

## Check

```bash
ploid status
```

Everything it lists as missing, modified or out of date is what is left to fix.
