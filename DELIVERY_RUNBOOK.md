# Delivery Runbook

## A. Daily developer flow

1. Enter project folder: `new-electron-base1.0.1`
2. Install dependencies: `npm install`
3. Start test mode: `npm run dev:test`
4. Run quality checks before commit:
   - `npm run typecheck`
   - `npm run lint`

## B. Test release flow (recommended)

1. Quick package + asset gate:
   - Windows: `npm run verify:quick:win:test`
   - Linux: `npm run verify:quick:linux:test`
   - macOS: `npm run verify:quick:mac:test`
2. If full package needed:
   - `npm run release:test`
3. If Windows symlink/sign permissions fail locally:
   - `npm run release:test:nosign`

## C. Production release flow

1. Quality baseline:
   - `npm run typecheck`
   - `npm run lint`
2. Package production:
   - `npm run release:prod`
3. Perform smoke test with package outputs under:
   - `release/production/<version>/`

## D. CI flow

1. Workflow file: `.github/workflows/ci-release.yml`
2. Verify job:
   - typecheck
   - lint
   - build:dist:test
3. Package matrix:
   - windows-latest
   - ubuntu-latest
   - macos-latest
4. Asset gate after package on each OS:
   - verify:assets:test:win
   - verify:assets:test:linux
   - verify:assets:test:mac

## E. Troubleshooting

1. Missing script error at parent folder
   - Run with prefix: `npm --prefix "new-electron-base1.0.1" run <script>`
2. Windows winCodeSign symlink permission error
   - Use no-sign scripts for local validation:
     - `npm run build:quick:win:test:x64:nosign`
     - `npm run build:pkg:win:test:x64:nosign`
3. PostCSS tailwind missing error from parent config
   - Ensure local file exists: `postcss.config.js` in this project root
