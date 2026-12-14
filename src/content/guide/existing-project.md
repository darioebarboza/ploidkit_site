# Bring an existing project in

## A project with code and no Ploidkit

```bash
cd my-existing-product
ploid init
```

In a repository that already has code, `init` installs the plugin settings, the templates and the `CLAUDE.md` block, and leaves `docs/` alone. Commit, open Claude Code and run:

```
/ploid:project-onboard
```

It discovers how the project is built and tested, dockerizes it, writes `docs/RUN.md`, the as-is architecture, the decisions it can infer, the product baseline and the test baseline, moves the old documentation to `docs/legacy/` after mining it, and creates `docs/PROJECT.md`. From then on every other skill works as in a [new project](/guide/new-project/): improvements go through `/ploid:product-define` → `/ploid:roadmap-plan` → `/ploid:feature-dev`, maintenance through `/ploid:change-dev`.

## A project that still has apollo

apollo is Ploidkit's former name. With the new binary installed and set up ([install](/guide/install/)):

```bash
cd my-apollo-project
ploid update
```

It moves the project to Ploidkit in one step:

- apollo's skills, agents and templates leave `.claude/` — the ones you modified by hand stay and are listed, because they would still load next to the plugin's; delete them or run `ploid update --force`;
- the templates go to `.claude/ploid/templates/` and the manifest to `.claude/ploid/manifest.json`;
- the `CLAUDE.md` block becomes Ploidkit's;
- `settings.json` loses apollo's hooks and `Bash(apollo:*)`, gains `Bash(ploid:*)` and enables the plugin;
- `docs/PROJECT.md` and the rest of `CLAUDE.md` get the new names (`/apollo-feature-dev` → `/ploid:feature-dev`);
- a run or sweep in progress keeps going.

Review the diff and commit it. Old run records keep apollo's names; `ploid report` shows them with Ploidkit's.

