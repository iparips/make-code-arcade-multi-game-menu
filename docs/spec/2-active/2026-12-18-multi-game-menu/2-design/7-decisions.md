---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu: Design Decisions

D numbers run on from the requirements' D1 to D6.

## D10: Does the page wrapping folder split into sub-folders, or stay one folder of 17 files? [resolved 2026-12-18]

### Decision

Option 1, taking the recommendation. The owner: proceed with it.

Raised by the build review as Build-2 in [../3-build/4-review.md](../3-build/4-review.md).

### Problem

tools/bundle/wrap/ holds 17 source files beside its index.ts, each one class, as 6-wrap-interfaces.md asks. The code-generation rules cap a package at 10 files, and call for sub-folders by concept once one goes over.

The files fall into clusters that import little outside themselves:

- Renaming: AssetRenamer, RenamedAssets, KindNamespaceRenamer and SourceEdit (Bundle, new)
- Classifying: StatementClassifier, StatementsClassified and LiteralExpressions (Bundle, new)
- Reading a page: PxtGalleryPageReader, GalleryPage and the pxt-core loader (Bundle, new)

Scenario: a contributor opens tools/bundle/wrap/ to change how kinds are renamed, and scans 17 peers to find the four that do it.

### Option 1: Split Into renaming/, classifying/ and reading/

Each cluster above moves to a sub-folder of wrap/, bodies byte for byte, with imports updated. wrap/ keeps GameWrapper, GameFileEmitter, GameWrapped, WrapInput, WrapRefused, HoistedTypeResolver and TypesResolved: 7 files. The contributor opens renaming/ and sees the four files at once.

Pros
- Meets the package limit, and the folder tree shows the five rewriting steps.

Cons
- 6-wrap-interfaces.md and the unit test plan name every file's path, so both change with it.
- A move-only commit of 10 files, after the build was reviewed.

### Option 2: Keep One Flat Folder

Nothing moves. The contributor scans the 17 files by name.

Pros
- No churn, and the design's paths stay right.

Cons
- Breaks the package limit the rest of the repo is held to, and the folder grows with each new rule.

### Recommendation

Option 1: the clusters already exist in the imports, so the split costs a move and names them.

## D9: Is Delivery in the bundle? [resolved 2026-12-18]

### Decision

No. The owner dropped it during the build as too dull to keep. The bundle holds five games, and its fixture pages are the four it wraps.

### Problem

Delivery was one of D1's games. It was also the only page that ends in a win, so the only one besides Jumpy Platformer that saves a high score.

### Consequences

- HighScoreSlots (Bundle) stays: it still stops a page game's game over showing Jumpy Platformer's score as its own.
- The acceptance check for per-game high scores uses a Bunny Hop loss in place of a Delivery win.
- Caterpillar alone now exercises the asset renaming in a page, beside Jumpy Platformer's own assets.

## D8: Which game is left out so the bundle fits in flash? [resolved 2026-12-18]

### Decision

Option 3, Minos. The user chose it. The first bundle holds six games, keeps arcade-mini-menu, and builds to 460,042 bytes, leaving 31,478.

### Problem

A scratch build of all seven games and arcade-mini-menu, wrapped by hand as the design specifies, fails: pxt reports "program too big by 23376 bytes". pxt allows 491,520 bytes, which is 512 KB less the 32 KB settings store.

Rebuilding with one item left out gave each one's cost: Minos 54,854 bytes with its info-screens extension, Jumpy Platformer 49,104, arcade-mini-menu 39,480, Bunny Hop 28,468 with the animation extension, Delivery 13,010.

### Option 1: A Hand-Written Menu In Place Of arcade-mini-menu

All seven games, with a plain text menu of a few KB. About 12 KB would stay free.

Pros
- Every game the requirements named ships.

Cons
- One more class to write and style, and little room for an eighth game.

### Option 2: Leave Out Bunny Hop

Six games and arcade-mini-menu, about 5 KB free.

Pros
- Keeps Minos, the largest game.

Cons
- The thinnest margin of the three.

### Option 3: Leave Out Minos

Six games and arcade-mini-menu, 31,478 bytes free. Minos's copy, the folder source kind and Robo Technical Group's credit all go.

Pros
- The widest margin, and a simpler build with two source kinds.

Cons
- Minos, which D1 added, is not playable from the menu.

### Recommendation

Option 1 kept every game. The user preferred the larger margin and the ready-made menu of Option 3.

## D7: Is the Minos copy edited by hand, or kept as it is and wrapped by the build? [resolved 2026-12-18]

### Decision

Option 1, taking the recommendation, then superseded the same day by D8, which leaves Minos out. Kept for the record.

### Problem

Minos's main.ts starts the game at its top level: line 227 calls startAttractMode() and lines 263 to 420 register its handlers. In one project with six other games, that code would run at power-on, under the menu.

The requirements say Minos is copied into this repo and its start-up code moves into a start method. The bundling script already does that move for the five pxt-arcade pages, and Minos passes its rules: no classes, no non-kind namespaces, and enums and interfaces only besides its functions and globals.

Scenario: Robo Technical Group fixes a bug in Minos next year, and the owner wants the fix in the bundle.

### Option 1: Copy As It Is, Wrapped By The Build

games/minos holds main.ts, custom.ts and pxt.json byte for byte. The build wraps them as it wraps a page. Taking the fix means copying the two files again; a diff against upstream shows only the fix.

Pros
- One wrapping mechanism for six of the seven games, tested once.
- The copy stays diffable against upstream, and its MIT header stays where its authors put it.

Cons
- Minos's code in this repo is not the code that runs: the start() it gets exists only in generated/.

### Option 2: Copy And Restructure By Hand

The copy is wrapped by hand in `namespace Minos`, its top-level statements moved into Minos.start(). Taking the fix means finding where it lands in the restructured files and making it again.

Pros
- The code in the repo is the code that runs, and can be read without the script.

Cons
- About 1,800 lines reindented once, and every upstream fix applied by hand after that.
- Two ways of making a game startable, each needing its own checks.

### Recommendation

Option 1: the copy exists to pin Minos, and keeping it verbatim makes the pin easy to move.

## Assumptions

- The plain type names the TypeScript 4.8.3 checker writes, such as Sprite, Direction or info.PlayerInfo, parse the same in pxt's TypeScript 2.6.1 fork. A name the fork rejects fails pxt build, naming the variable, and the resolver then needs a rule for that kind of type.
- Renamed assets resolve at runtime: each game's tilemap\`<id>_level\` finds its own factory entry, with Jumpy Platformer's myTiles members in the same namespace. Build task 1's spike shows it on the device before the wrapper exists.
- RAM holds while one game runs. Each game's globals cost a word each at power-on, and their objects are built only once its start() runs.
- The owner pushes Jumpy Platformer's restructure and its start() change, and tags v1.1.0, before the first bundle build. Until then that config entry fails at pxt install.
