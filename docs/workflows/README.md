# GitHub Actions workflows (pending activation)

These four workflow files are ready but not yet in `.github/workflows/`:
the current GitHub token lacks the `workflow` scope, so GitHub rejected the
push (verified 2026-12-17). To activate, the owner either:
1. Grants the `workflow` scope (`gh auth refresh -h github.com -s workflow`), then we move these files to `.github/workflows/` and push, or
2. Creates each file in the GitHub web UI under Actions.

Until then CI does not run on GitHub; tests are run locally (`npm test`, 10/10 passing at Phase 1).
