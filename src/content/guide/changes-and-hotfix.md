# Changes and hotfixes

A bug, a tweak, a dependency update: anything outside a feature.

## A change

In Claude Code, in the project's folder:

```
/ploid:change-dev "the session expires after 5 minutes"
```

It records `docs/changes/C-014-….md` with what must hold once it is fixed, has the developer write the test that reproduces it, fix it and prove it — the test fails before the fix and passes after — then a review for bugs. At the end it tells you what changed and how it was checked.

A change already recorded — by a review, an audit or a red CI — is developed by its number:

```
/ploid:change-dev C-031
```

`/ploid:project-compass` lists the proposed changes waiting for you. When done, `/ploid:project-integrate` pushes it.

## A hotfix

When users have a bug and the work branch holds features that are not published yet:

```
/ploid:change-dev --hotfix "orders with no lines crash the API"
```

1. It starts a branch `hotfix/C-xxx` from what is published: your release branch, or the last version tag.
2. The developer writes the failing test first, then the smallest fix, and proves it; a reviewer checks it.
3. It runs every suite, then shows you the version, the diff and the proof, and asks once: publish?
4. On yes, it publishes a patch version (`v0.4.1`) and merges the fix back into your work branch.

On no, the branch waits; publish it later with:

```
/ploid:project-publish --hotfix C-xxx
```

## Check

```bash
ploid status
git log --oneline --grep "\[C-"
```

The second line lists every change and hotfix, by its `C-` number.
