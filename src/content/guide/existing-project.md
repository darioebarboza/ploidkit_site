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
