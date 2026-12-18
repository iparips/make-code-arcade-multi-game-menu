---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu: Design Review

## Design Review

2026-12-18. The reviewer's verdict: not ready, on 11 findings. All were checked against the code and fixed; the design is ready to build.

### Des-1: The flash limit ignored the settings store [fixed]

settings.cpp:14 and 27 put a 32 KB store at the top of the 512 KB flash, and pxtcompiler.js getFlashUsableEnd subtracts it. The image must end at 0x78000, so Jumpy Platformer leaves 125,440 bytes free, not 158,208.

Fixed: 4-bundle.md, FlashSizeChecker.SETTINGS_START, its tests, the requirements' flash line, the discovery and the flash assumption.

### Des-2: pxt does not compile with TypeScript 4.8.3 [fixed]

typescript 4.8.3 is only a devDependency of pxt-core; built/pxt.js:1369 bundles TypeScript 2.6.1. The reviewer's 4.8.3 probe still named every type the page table claims.

Fixed: 3-page-wrapping.md states both versions, and the assumption now says the plain type names must parse in the 2.6.1 fork.

### Des-3: The fixture test could not pass as worded [fixed]

TypeScript 4.8.3 reports 251 diagnostics inside pxt_modules and none in the pages.

Fixed: the test asserts no diagnostics in each generated game file only.

### Des-4: Build order had commits that could not be green [fixed]

vitest exits 1 with no tests; the fixture test needed Minos before its copy; the bundle tasks needed Jumpy Platformer's tag before its change.

Fixed: --passWithNoTests in the scaffold, the Minos copy moved to task 5, Jumpy Platformer's change to task 12 with a stop if the tag is missing.

### Des-5: Jumpy Platformer's docs went stale with no replacement [fixed]

1-overview.md:11, 26, 63 and 3-runtime.md:3, 9, 12, 16 describe src/main.ts as the start-up code, and the pxt.json edit was unnamed.

Fixed: 9-jumpy-platformer.md holds the code change, the pxt.json edit and the replacement text.

### Des-6: Interfaces lacked arguments [fixed]

StatementClassifier.classify and HoistedTypeResolver.resolve return WrapRefused without an origin; PxtJsonFactory.build took one merged record its tests expected to see clash; nothing built Minos's WrapInput.

Fixed: both take origin, PxtJsonFactory.build takes one record per game, and 5-interfaces.md says how BundleCommand builds each WrapInput.

### Des-7: Test plan missed methods and contradicted a rule [fixed]

No heading for AssetRenamer.buildAssetCode or WrapRefused.buildMessage, no test file for SourceEdit.applyAll, and a case splitting a const with a literal.

Fixed: headings and the file added, and the case now types `const limit = size`.

### Des-8: Checked assumptions were still listed [fixed]

jres merging, myTiles merging, the gallery reader in Node, settings surviving reset, the menu button, the pages wrapping and Ping!'s second player all hold in the code.

Fixed: removed from both assumption lists, and stated as facts where the design relies on them.

### Des-9: Two references had drifted [fixed]

src/main.ts runs to line 32, and pxt.json's files list sits at lines 9-38. Arcade functions lacked their namespace.

Fixed: 2-design.md's References.

### Des-10: index.md missed six files [fixed]

Fixed: the three requirements decision files and the three unit-test files are listed.

### Des-11: Code mentions lacked their system, and two bullets ran to three sentences [fixed]

Fixed: system suffixes on class mentions and test headings, and both bullets cut to two sentences.
