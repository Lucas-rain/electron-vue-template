# Release Checklist

## 0. Execution context

Run commands in `new-electron-base1.0.1`.

If your cwd is parent folder, use:

- `npm --prefix "new-electron-base1.0.1" run <script>`

## 1. Pre-check

1. Run `npm run typecheck`
2. Run `npm run lint`
3. Run `npm run build:dist:test`
4. Verify login flow with mock data in test mode
5. Verify menu/tray language switch in Electron shell

## 2. Local packaging quick check

1. Windows (recommended local fallback):
   - `npm run verify:quick:win:test`
2. Linux quick check:
   - `npm run verify:quick:linux:test`
3. macOS quick check:
   - `npm run verify:quick:mac:test`

Expected output root:

- `release/test/<version>/`

## 3. Environment packaging

1. Development:
   - `npm run release:dev`
2. Test:
   - `npm run release:test`
   - If Windows symlink/sign issue appears, use `npm run release:test:nosign`
3. Production:
   - `npm run release:prod`

## 4. Runtime validation

1. Start app and verify authentication pages:
   - phone register
   - email register
   - code login
   - profile
   - change password
   - forgot password
2. Verify language switch in page, menu and tray
3. Verify production package cannot open DevTools shortcut by default

## 5. Asset validation

1. Put app icon files in `public/icons`
2. Put font files in `public/fonts`
3. Rebuild and ensure packaged output includes icon and font resources
4. Manual check scripts:
   - `npm run verify:assets:test:win`
   - `npm run verify:assets:test:linux`
   - `npm run verify:assets:test:mac`

## 6. CI validation

1. Trigger workflow `new-electron-base1.0.1/.github/workflows/ci-release.yml`
2. Verify all matrix jobs pass
3. Verify each package job passes the asset gate step
4. Download artifacts from CI and smoke test install/start
