# Start a new project

From an empty repository (a README, a license and dotfiles at most) to the first feature built.

## Install Ploidkit in the repository

```bash
mkdir my-product && cd my-product && git init
ploid init
```

`init` writes:

- `.claude/settings.json` — the `ploid` plugin enabled for this project, the commands skills run without asking (`docker`, `ploid` and the git commands they use, never `git push`), and Claude Code's commit attribution off;
- `.claude/ploid/` — the record templates and the manifest;
- `CLAUDE.md` — Ploidkit's block, between `<!-- ploid:start -->` and `<!-- ploid:end -->`; add your own rules outside it;
- `docs/PROJECT.md` — the project map.

Commit all of it. Then open Claude Code in the folder.

## Go through the stages

Each skill tells you the next one; `/ploid:project-compass` tells you at any time where the project stands and what to run.

| Step | Run | You get |
|---|---|---|
| Optional research | `/ploid:explore-solutions`, `/ploid:explore-market` | Cited reports in `docs/exploration/` |
| Product | `/ploid:product-define` | `docs/product/product.md` and `DP` decisions |
| UX, when there is a UI | `/ploid:ux-create` | Identity, design system, screens and a clickable prototype in `docs/ux/` |
| Architecture | `/ploid:arch-define` | `docs/architecture/architecture.md`, `DT` decisions, the Docker dev environment |
| Roadmap | `/ploid:roadmap-plan` | `docs/features/roadmap.md`: features in build order |
| Build | `/ploid:feature-dev F-01` | The feature planned, developed task by task on Sonnet, reviewed, verified and closed, unattended ([the cycle of a feature](/guide/feature-cycle/)) |
| Your check | `docs/features/F-01-*/manual-tests.md` | A one-screen checklist in your language; mark it and run `/ploid:feature-dev F-01` again to turn the marks into fixes |

Finer control: `/ploid:feature-plan F-01` plans without building, `/ploid:task-plan F-01-T-02` plans one task and stops for your review, `/ploid:task-dev F-01-T-02` builds one task. Anything outside the plan — a bug, a tweak, a dependency — is `/ploid:change-dev "<what>"`.

## What to keep in mind

- **Talk in your language**; the files are written in English, except your checklists.
- **Development runs on Sonnet.** When a task gets stuck, the skill tells you what happened and offers a retry on Opus or Fable; nothing switches model on its own.
- **Everything runs in Docker.** A hook stops any toolchain on the host, also through `make`, `just`, `task` or a project script.
- **Consumption:** every skill ends with what it cost; `ploid report` aggregates `docs/agents/runs.jsonl`.
- **Leftovers:** `ploid clean` removes what tests left in Docker.

