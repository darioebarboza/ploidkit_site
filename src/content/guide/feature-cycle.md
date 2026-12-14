# The cycle of a feature

What you do and what you see when a feature is built, from the roadmap to your checklist.

## Before the first feature

`/ploid:feature-dev` needs Claude Code's workflows. They are on by default except on the Pro plan, where you turn them on in `/config`; `disableWorkflows` in your settings or `CLAUDE_CODE_DISABLE_WORKFLOWS` in your environment turn them off. If they are off, `/ploid:feature-dev` says so and stops before changing anything.

Once per project, if you want a budget other than the default: in `docs/PROJECT.md`,

```yaml
feature_dev:
  budget: 3M        # output tokens one feature's workflow may spend; 0 = no limit
```

## 1. Start it

In Claude Code, in the project's folder:

```
/ploid:feature-dev F-03
```

Add `--confirm-tasks` to see and approve the task list before anything is built, or `--until F-05` to chain features. Without a feature it takes the next one in the roadmap.

If the feature has no tasks yet, the session plans it first. Then it prints one line and starts the workflow:

```
▶ F-03 — Inspection log: 9 tasks to develop, budget 3M output tokens
```

If Claude Code asks whether to run the workflow `ploid:feature-sweep`, answer yes and "don't ask again": `ploid init` already allows it, so this happens only in a project installed before the workflow existed (run `ploid update` there).

## 2. Leave it

Nothing more is asked until the feature is closed. You can close the laptop's lid only if the machine keeps running; if Claude Code stops, running the same command again resumes from the first unfinished task.

To watch it, type `/workflows` and select the run: each phase, each agent, and a line per task as it starts and ends.

```
Develop   ▶ F-03-T-01 — inspection table and migration
          ✓ F-03-T-01 built in 14 min
          ▶ F-03-T-02 — create an inspection from the form
          ...
Verify    ◆ F-03 checks — suite 2 failures, acceptance 7/8, review 5 findings
Triage    3 fix tasks, 1 proposed change, 1 rejected
Fix       ▶ F-03-T-10 — fix duplicate inspection returning 500
Recheck   ...
```

What happens, in order:

| Phase | Who | What |
|---|---|---|
| Develop | `ploid:developer`, one per task, on Sonnet | Plans, codes, tests and commits each task. A task it cannot finish is `blocked` with the question or what failed; the tasks that depend on it wait, the others go on |
| Verify | `ploid:reviewer`, `ploid:checker`, `ploid:tester` | At the same time: the review of the whole feature's diff; every suite and every integration scenario; the acceptance script and your checklist |
| Triage | `ploid:triager` | Turns what they found into fix tasks of the feature, proposed changes for later, or rejections with a reason |
| Fix | `ploid:developer` | Develops the fix tasks |
| Recheck | `ploid:checker` | Reruns only what the fixes touched and the acceptance script |

Then the session writes or updates `docs/RUN.md`, cleans Docker (`ploid clean`), closes the feature and prints:

```
■ F-03 done — 12/12 tasks, suite green, acceptance 8/8, review: 3 fixes, USD 41 (API rates), 1.2M of 3M output tokens
```

## 3. Read the report

At the end, the session tells you, per feature:

- what now works;
- **blocked tasks**, with their question or what went wrong, and the command to retry a stuck one on another model (`/ploid:task-dev F-03-T-07 --model opus`) — nothing is retried before you say so;
- the decisions it took for you, already applied;
- what the review fixed, and what it left as proposed changes;
- the cost of each feature.

To answer a blocked task's question, write the answer in the task file's Blocked section or tell the session, then run `/ploid:task-dev F-03-T-07`.

## 4. Check it, when you want

Your checklist is `docs/features/F-03-<slug>/manual-tests.md`: one screen, in your language, 3 to 8 things to look at.

```bash
scripts/mt.sh up f03      # starts everything built so far, with demo data, and prints where to open it
scripts/mt.sh down        # removes everything it started
```

Mark each item, or change a decision by writing a different choice. Then:

```
/ploid:feature-dev F-03
```

It turns failed items and changed decisions into fixes, develops them and updates the checklist. The next feature never waits for this.

## If it stopped on its budget

```
■ F-03 stopped — 3.0M of 3M output tokens spent; F-03-T-08 and F-03-T-09 not started
```

The budget stops a feature that is costing far more than it should: a task looping, a suite that never passes. Read why in the report, then either raise the budget for that feature, in its `feature.md`:

```yaml
budget: 5M
```

and run `/ploid:feature-dev F-03` again — it goes on from the first task not built — or fix what went wrong first. `ploid report --feature F-03` shows what each agent and task spent, and the budget.

## Where things are

| What | Where |
|---|---|
| The feature and its tasks | `docs/features/F-03-<slug>/` |
| The review, triaged | `docs/features/F-03-<slug>/review.md` |
| Your checklist | `docs/features/F-03-<slug>/manual-tests.md` |
| The acceptance script | `tests/acceptance/F-03.sh` |
| How to run the system | `docs/RUN.md` |
| What it cost | `ploid report --feature F-03` |
| Test output of the last runs | `.ploid/logs/` (not committed) |
| Where the project stands | `/ploid:project-compass` |

Finally, `ploid status` checks the installation: the plugin, the version and the binary on the `PATH`.
