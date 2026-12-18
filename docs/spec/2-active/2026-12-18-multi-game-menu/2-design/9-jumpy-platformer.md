---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu Design: Jumpy Platformer's Repo Change

The change D2 makes in ../jumpy-platformer, so the bundle can depend on it without its game starting at power-on.

## The Code

- src/jumpy-platformer.ts (jumpy-platformer, new) holds JumpyPlatformer.start, a static method whose body is src/main.ts:1-32 moved byte for byte. Its locals are declared before the handlers that capture them, so the move keeps its behaviour.
- src/main.ts is deleted. pxt.json's files list, lines 9-38, swaps src/main.ts for src/jumpy-platformer.ts in the same last place.
- test.ts calls JumpyPlatformer.start(). pxt compiles a dependency's testFiles only for the root package (pxtlib.js Package.getFiles, level == 0), so the repo still plays alone and stays quiet in the bundle.

```typescript
// src/jumpy-platformer.ts
class JumpyPlatformer {
    static start(): void {}
}
```

## Credits

- LICENSE holds Microsoft's MIT text and its copyright line, from microsoft/pxt-arcade's LICENSE.
- README gains a credit linking docs/blocks-games/jumpy-platformer.md in microsoft/pxt-arcade.
- The owner pushes the branch and tags v1.1.0. games.json pins that tag.

## Replacement Text For Its Docs

docs/developer/architecture/1-overview.md:11 becomes:

> Each folder under src/ is one part of the game. src/jumpy-platformer.ts is the composition root: JumpyPlatformer.start (Game) builds every object and registers every callback, and holds no game rules. test.ts calls it, so the game starts only when this repo is the project being built.

1-overview.md:26 becomes:

> - pxt.json lists every source file. A file missing from that list is not compiled. src/jumpy-platformer.ts goes last by convention, though it declares only a class.

1-overview.md:63, the test.ts row, becomes:

> | test.ts             | Starts the game; compiled only when this repo is built alone  |

docs/developer/architecture/3-runtime.md:3 becomes:

> JumpyPlatformer.start (Game) runs top to bottom once, called from test.ts. It builds the objects, registers callbacks with the Arcade runtime, loads level 0 and shows the introduction. After that, the runtime drives everything: button events, sprite overlaps, and four per-frame update loops.

In 3-runtime.md's Startup Order list and its diagram, each main.ts becomes JumpyPlatformer.start: line 9's "main.ts builds" and line 12's "main.ts registers" in the list, and line 16's participant label `Main as JumpyPlatformer.start [Game]`.
