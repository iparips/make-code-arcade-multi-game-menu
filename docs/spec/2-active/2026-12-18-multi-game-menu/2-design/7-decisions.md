---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu: Design Decisions

D numbers run on from the requirements' D1 to D6.

## D7: Is the Minos copy edited by hand, or kept as it is and wrapped by the build? [resolved 2026-12-18]

### Decision

Option 1. The user took the recommendation: games/minos is a byte-for-byte copy, and the build wraps it as it wraps a page.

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
