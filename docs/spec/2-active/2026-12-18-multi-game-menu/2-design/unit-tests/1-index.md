---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu Design: Unit Tests

The test plan for the bundling script, the only code with a runner.

- [2-wrap-renaming.md](2-wrap-renaming.md) - reading a page, renaming its assets and kinds
- [3-wrap-classifying.md](3-wrap-classifying.md) - sorting statements, typing variables, and the fixture test over all five pages and Minos
- [4-bundle-script.md](4-bundle-script.md) - config, pxt.json, registry and flash check

## Runner And Layout

- Vitest, run by `make test` through `npx vitest run`. Each test file sits beside its source as `<name>.test.ts`.
- tools/bundle/test-fixtures/pxt-arcade-v4.2.2/ holds the five pages as fetched at the tag, under Microsoft's MIT notice. Tests never reach the network.
- tools/bundle/test-fixtures/arcade-lib.d.ts declares the few Arcade names the checker tests need: Sprite, Image, img, sprites.create, info.PlayerInfo and info.player1. HoistedTypeResolver's tests pass it as the library, so they run without pxt_modules.
- The fixture test in GameWrapper.wrap needs pxt_modules, since it types real pages. It skips with a message naming `pxt install` when they are absent.

## What Has No Unit Test

- BundleCommand (Bundle, new): the composition root, wiring and file writes only. make bundle exercises it.
- GameSourceFetcher (Bundle, new): network and disk reads only.
- The menu in src/ (Bundle, new): pxt has no unit test runner for the device. The acceptance criteria cover it on the ARCADE Max.
