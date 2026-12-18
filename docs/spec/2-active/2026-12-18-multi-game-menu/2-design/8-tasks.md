---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu Design: Build Order

Each commit leaves `make test` green. Task 1 commits nothing.

1. Spike in a scratch folder outside the repo: a project with Jumpy Platformer as a file: dependency, Caterpillar's and Delivery's jres renamed by hand per [3-page-wrapping.md](3-page-wrapping.md), and both pages wrapped by hand. pxt build must pass, and on the device each game must load its own level. This checks the runtime asset assumption in [7-decisions.md](7-decisions.md) before the wrapper exists; if it fails, stop and report.
2. Scaffold: `pxt target arcade`, package.json with typescript 4.8.3, tsx and vitest, .gitignore for pxt.json, generated/, built/ and pxt_modules/, pxt.base.json, and a Makefile whose test target runs `npx vitest run --passWithNoTests`. Its bundle, build and install targets come in task 13.
3. FlashSizeChecker and its tests.
4. games-config.ts, GamesConfigReader and their tests, and games.json listing the seven games.
5. The Minos copy, its LICENSE and README, per D7: byte for byte from ../minos at 07228cb.
6. SourceEdit and KindNamespaceRenamer, with tests.
7. The five fixture pages under test-fixtures with Microsoft's MIT notice, PxtGalleryPageReader and AssetRenamer, with tests.
8. StatementClassifier and its tests.
9. HoistedTypeResolver, test-fixtures/arcade-lib.d.ts and the tests.
10. GameWrapper and its tests, the fixture test included.
11. PxtJsonFactory, GamesRegistryBuilder and their tests.
12. In ../jumpy-platformer, on its own branch, per [9-jumpy-platformer.md](9-jumpy-platformer.md): the code, LICENSE, README credit and docs. Ask the owner to push it and tag v1.1.0; tasks 13 and 14 need that tag on GitHub, so stop and report if it is not there.
13. BundleCommand and the Makefile's bundle, build and install targets. make bundle must write generated/ for all seven games.
14. The menu: GameEntry, HighScoreSlots, GameMenu, GameLauncher and src/main.ts. make build must pass and print the flash figures.
15. README Credits section and THIRD-PARTY-NOTICES.
16. make install on the ARCADE Max, and the acceptance criteria by hand.
