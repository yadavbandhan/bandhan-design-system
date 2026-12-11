# Changesets

This folder holds pending changes that have not been released yet. Each file describes one change and how big it is.

## Adding a change

```bash
npm run changeset
```

Pick the bump type and write one line describing the change for users of the design system:

| Bump | Use it when | Example |
|---|---|---|
| `patch` | Fixing something without changing how it is used | Fix Button focus ring color in dark mode |
| `minor` | Adding something new that does not break existing use | Add `Badge` component |
| `major` | Changing or removing something people rely on | Rename `--color-primary` to `--color-accent-600` |

## Releasing

```bash
npm run release:version   # applies pending changesets: bumps package.json and writes CHANGELOG.md
git add -A && git commit -m "chore: release vX.Y.Z"
npm run release:tag       # creates the git tag for the new version
git push --follow-tags
```

Then publish a GitHub Release from the tag, using the CHANGELOG entry as the notes. Publishing it starts the `Publish to npm` workflow (`.github/workflows/publish.yml`), which runs every check and publishes the new version to npm. It uses npm Trusted Publishing, so no token or secret is needed.
