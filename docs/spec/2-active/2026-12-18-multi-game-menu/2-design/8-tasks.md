---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu Design: Build Order

Each commit leaves `make test` green. Task 1 commits nothing.

1. Spike in a scratch folder outside the repo: a project with Jumpy Platformer as a file: dependency, Caterpillar's and Delivery's jres renamed by hand per [3-page-wrapping.md](3-page-wrapping.md), and both pages wrapped by hand. pxt build must pass, and on the device each game must load its own level. This checks the runtime asset assumption in [7-decisions.md](7-decisions.md) before the wrapper exists; if it fails, stop and report.
2. Scaffold: `pxt target arcade`, package.json with typescript 4.8.3, tsx and vitest, .gitignore for pxt.json, generated/, built/ and pxt_modules/, pxt.base.json, and a Makefile whose test target runs `npx vitest run --passWithNoTests`. Its bundle, build and install targets come in task 12.
3. FlashSizeChecker and its tests.
4. games-config.ts, GamesConfigReader and their tests, and games.json listing the five games.
5. SourceEdit and KindNamespaceRenamer, with tests.
6. The four fixture pages under test-fixtures with Microsoft's MIT notice, PxtGalleryPageReader and AssetRenamer, with tests.
7. StatementClassifier and its tests.
8. HoistedTypeResolver, test-fixtures/arcade-lib.d.ts and the tests.
9. GameWrapper and its tests, the fixture test included.
10. PxtJsonFactory, GamesRegistryBuilder and their tests.
11. In ../jumpy-platformer, on its own branch, per [9-jumpy-platformer.md](9-jumpy-platformer.md): the code, LICENSE, README credit and docs. Ask the owner to push it and tag v1.1.0; tasks 12 and 13 need that tag on GitHub, so stop and report if it is not there.
12. BundleCommand and the Makefile's bundle, build and install targets. make bundle must write generated/ for all five games.
13. The menu: GameEntry, HighScoreSlots, GameMenu, GameLauncher and src/main.ts. make build must pass and print the flash figures.
14. README Credits section and THIRD-PARTY-NOTICES.
15. make install on the ARCADE Max, and the acceptance criteria by hand.
