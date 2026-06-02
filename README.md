# New Electron Base 1.0.1

Electron + React + Vite + Less + Antd + i18n base architecture.

## 0. Command context

All commands below are expected to run inside this folder:

- `new-electron-base1.0.1`

If your terminal cwd is the parent directory, prefix commands like this:

- `npm --prefix "new-electron-base1.0.1" run <script>`

## 1. Environment scripts

- Development: `npm run dev`
- Test: `npm run dev:test`
- Production-like local run: `npm run dev:prod`

Common example:

- `npm --prefix "new-electron-base1.0.1" run dev:test`

## 2. Build scripts

- Build production renderer/electron: `npm run build:dist`
- Build test renderer/electron: `npm run build:dist:test`
- Build development renderer/electron: `npm run build:dist:dev`

## 3. Packaging matrix (x64)

- Windows dev/test/prod:
  - `npm run build:pkg:win:dev:x64`
  - `npm run build:pkg:win:test:x64`
  - `npm run build:pkg:win:prod:x64`
- Linux dev/test/prod:
  - `npm run build:pkg:linux:dev:x64`
  - `npm run build:pkg:linux:test:x64`
  - `npm run build:pkg:linux:prod:x64`
- macOS dev/test/prod:
  - `npm run build:pkg:mac:dev:x64`
  - `npm run build:pkg:mac:test:x64`
  - `npm run build:pkg:mac:prod:x64`

## 4. Quick local packaging verification

These commands generate unpacked output (`--dir`) for fast checks.

- Windows test quick check: `npm run build:quick:win:test:x64`
- Windows test quick check (no sign): `npm run build:quick:win:test:x64:nosign`
- Linux test quick check: `npm run build:quick:linux:test:x64`
- macOS test quick check: `npm run build:quick:mac:test:x64`

Quick package + asset verification gate:

- Windows: `npm run verify:quick:win:test`
- Linux: `npm run verify:quick:linux:test`
- macOS: `npm run verify:quick:mac:test`

## 5. Release scripts

- Full release by environment:
  - `npm run release:dev`
  - `npm run release:test`
  - `npm run release:prod`
- Test release with Windows no-sign fallback:
  - `npm run release:test:nosign`

## 6. Output directories

By environment:

- Development: `release/development/<version>/`
- Test: `release/test/<version>/`
- Production: `release/production/<version>/`

## 7. Known Windows issue and workaround

On some Windows setups, electron-builder may fail extracting `winCodeSign` cache due symlink permissions.

Symptoms include errors like:

- `Cannot create symbolic link`

Workaround for local verification:

- Use `npm run build:quick:win:test:x64:nosign`
- Or package with `npm run build:pkg:win:test:x64:nosign`

For standard signed/rewrite behavior, run terminal as Administrator or enable Developer Mode in Windows.

## 8. Quality gates

- Type check: `npm run typecheck`
- Lint: `npm run lint`
- Format: `npm run format`

## 9. CI workflow

Workflow file:

- `.github/workflows/ci-release.yml`

CI behavior:

- Verify job runs typecheck + lint + test dist build.
- Package job runs quick package scripts per OS.
- Package job then runs asset verification gate per OS.
- Optional signed release job can be triggered by `workflow_dispatch` with `enable_signed_release=true`.
- Signed CI requires repository secrets: `CSC_LINK`, `CSC_KEY_PASSWORD` (and macOS notarization secrets when needed).

## 10. Windows signing example

This project now provides a simple signed packaging script:

- `npm run build:pkg:win:x64:signed`
- `npm run build:pkg:win:x64:signed:env` (auto load `.env.signing`)

Required env vars for electron-builder signing:

- `CSC_LINK`: `.pfx` path or URL (example: `file:///E:/certs/codesign-demo.pfx`)
- `CSC_KEY_PASSWORD`: certificate password

You can use `.env.signing.example` as a template.

Quick setup:

1. Copy `.env.signing.example` to `.env.signing`
2. Fill your real certificate path/password
3. Run `npm run build:pkg:win:x64:signed:env`

PowerShell example (temporary process env):

```powershell
$env:CSC_LINK = "file:///E:/certs/codesign-demo.pfx"
$env:CSC_KEY_PASSWORD = "your_password"
npm run build:pkg:win:x64:signed
```

If you only want to validate packaging flow without certificate/signing:

- `npm run build:pkg:win:test:x64:nosign`

## 11. Cross-platform signing template

Signing flow is not exactly the same across platforms:

- Windows/macOS: usually certificate-based signing (`CSC_LINK`, `CSC_KEY_PASSWORD`)
- macOS: often requires notarization in addition (`APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`)
- Linux: signing strategy depends on target/distribution and is often pipeline-specific

This project provides a unified `.env.signing` loader script for all three:

- Windows: `npm run build:pkg:win:x64:signed:env`
- macOS: `npm run build:pkg:mac:x64:signed:env`
- Linux: `npm run build:pkg:linux:x64:signed:env`

Production release examples:

- Windows: `npm run build:pkg:win:prod:x64:signed:env`
- macOS: `npm run build:pkg:mac:prod:x64:signed:env`
- Linux: `npm run build:pkg:linux:prod:x64:signed:env`

Dev/Test examples:

- Windows dev/test:
  - `npm run build:pkg:win:dev:x64:signed:env`
  - `npm run build:pkg:win:test:x64:signed:env`
- macOS dev/test:
  - `npm run build:pkg:mac:dev:x64:signed:env`
  - `npm run build:pkg:mac:test:x64:signed:env`
- Linux dev/test:
  - `npm run build:pkg:linux:dev:x64:signed:env`
  - `npm run build:pkg:linux:test:x64:signed:env`

Shared setup:

1. Copy `.env.signing.example` to `.env.signing`
2. Fill the required values for your target platform
3. Run the matching `*:signed:env` command

One-command signed release examples:

- By environment:
  - `npm run release:dev:signed:env`
  - `npm run release:test:signed:env`
  - `npm run release:prod:signed:env`
- By platform (production):
  - `npm run release:win:signed:env`
  - `npm run release:mac:signed:env`
  - `npm run release:linux:signed:env`
  - `npm run release:all:signed:env`
