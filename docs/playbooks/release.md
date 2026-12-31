# Release process

**All packages share a single version and are released together with one tag.**

```bash
git tag v1.0.0
git push origin v1.0.0
```

- Pre-release: `v1.0.0-dev.0`, `v1.0.0-alpha.1`, etc. → publishes to npm with that dist-tag
- GitHub Actions (`release.yml`) handles build → publish → GitHub Release automatically
- `pnpm -r publish` auto-discovers all packages in `packages/` — no hardcoded list in the workflow

**When adding or removing a package:**
1. Create or delete the directory under `packages/`
2. Update `const packages` array in `scripts/verify-package-consumer.mjs`
3. Add or remove the package's `README.md` — install command, minimal usage example, link back to the GitHub repo (see existing packages for the pattern)
4. Update the root `README.md` — add or remove the package section with an npm badge and install command
5. No changes needed in the release workflow — it picks up packages automatically

Run `pnpm type-check` and `pnpm release:check` before tagging. Check the packed consumer app against the exports that changed. Publish only on an explicit release request.
