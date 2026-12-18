---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu Design: New Interfaces

Every file is new. Blocks run in build order. The wrap package's signatures are in [6-wrap-interfaces.md](6-wrap-interfaces.md); behaviour is in [3-page-wrapping.md](3-page-wrapping.md) and [4-bundle.md](4-bundle.md).

## Bundling Script

TypeScript on Node 22, run with tsx. tools/bundle/ is a whole whose entry is BundleCommand (Bundle, new); tools/bundle/wrap/ is a whole whose entry is GameWrapper (Bundle, new).

tools/bundle/games-config.ts: the config file's shape. A wire format, so interfaces.

```typescript
export interface GamesConfig { games: GameConfigEntry[] }
export interface GameConfigEntry { id: string; title: string; source: GameSource }
export type GameSource = PxtArcadePageSource | GitHubRepoSource
export interface PxtArcadePageSource { kind: "pxt-arcade-page"; page: string; tag: string }
export interface GitHubRepoSource { kind: "github"; repo: string; ref?: string }
```

tools/bundle/games-config-reader.ts: parses and validates games.json, throwing a message that names the entry.

```typescript
export class GamesConfigReader {
  static read(json: string): GamesConfig {}
}
```

tools/bundle/game-source-fetcher.ts: the only file that reaches the network or the disk for game code.

```typescript
export class GameSourceFetcher {
  static fetchPage(source: PxtArcadePageSource): Promise<string> {} // raw markdown at the tag
  static pinGitHubRef(source: GitHubRepoSource): Promise<string> {} // ref, or the default branch's head commit
}
```

tools/bundle/pxt-json-factory.ts and tools/bundle/games-registry-builder.ts: the generated project files.

```typescript
export class PxtJsonFactory {
  // one record per game; a dependency two games name at different versions throws
  static build(base: PxtJson, gameDependencies: Record<string, string>[], generatedFiles: string[]): PxtJson {}
}
export interface PxtJson { name: string; dependencies: Record<string, string>; files: string[]; [key: string]: unknown }
export class GamesRegistryBuilder {
  static build(games: GameConfigEntry[]): string {} // generated/games.g.ts
}
```

tools/bundle/flash-size-checker.ts: reads the UF2's main-flash blocks.

```typescript
export class FlashSizeChecker {
  static readonly SETTINGS_START = 0x78000 // 512 KB less the 32 KB settings store
  static readonly BOOTLOADER_END = 0x4000
  static check(uf2: Buffer): FlashFitOutcome {}
}
export type FlashFitOutcome = FitsInFlash | TooBigForFlash
export class FitsInFlash { readonly kind = "fits" as const; constructor(readonly usedBytes: number, readonly freeBytes: number) {} }
export class TooBigForFlash { readonly kind = "too-big" as const; constructor(readonly usedBytes: number, readonly overBytes: number) {} }
```

tools/bundle/pxt-modules-reader.ts: reads the .ts and .d.ts files each package under pxt_modules lists, as HoistedTypeResolver's library.

```typescript
export class PxtModulesReader {
  static read(pxtModulesDir: string): Map<string, string> {} // path to file text
}
```

tools/bundle/games-wrapper.ts: reads each page game and wraps them all before BundleCommand writes anything.

```typescript
export class PageGame { constructor(readonly input: WrapInput, readonly dependencies: Record<string, string>) {} }
export type GamesWrapping = GamesWrapped | GameRefused
export class GamesWrapped { readonly kind = "wrapped" as const; constructor(readonly files: Map<string, string>) {} } // path to content, in pxt.json order
export class GameRefused { readonly kind = "refused" as const; constructor(readonly message: string) {} }
export class GamesWrapper {
  constructor(libraryFiles: Map<string, string>) {}
  static readPage(game: GameConfigEntry, fetchPageFn: (source: PxtArcadePageSource) => Promise<string>): Promise<PageGame> {} // throws on a page with no code fence
  wrapAll(pages: PageGame[]): GamesWrapping {}
}
```

tools/bundle/bundle-command.ts: the composition root, and the only file that runs pxt install or writes files. tools/bundle/cli.ts runs it: `bundle`, or `check-flash <uf2>`.

```typescript
export class BundleCommand {
  static bundle(repoRoot: string): Promise<number> {}       // exit code
  static checkFlash(uf2Path: string): number {}              // exit code
}
```

BundleCommand.bundle builds each WrapInput (Bundle, new). A page's comes from PxtGalleryPageReader.read with origin `microsoft/pxt-arcade@<tag>:docs/<page>.md`. A GitHub game's dependency is named after its repo, as `"make-code-arcade-jumpy-platformer": "github:iparips/make-code-arcade-jumpy-platformer#v1.1.0"`.

## Menu On The Device

Static TypeScript, in src/. Each class with a field initialiser has an explicit constructor, or pxt fails with TS9209.

```typescript
// src/game-entry.ts
class GameEntry {
    constructor(public readonly id: string, public readonly title: string, public readonly startFn: () => void) {}
}
// src/high-score-slots.ts
class HighScoreSlots {
    static readonly LAST_GAME_KEY = "last-game"
    static readonly SHARED_KEY = "high-score" // the key info.saveHighScore (Arcade game library) writes
    static keepLastGameScore(): void {}
    static loadScoreFor(gameId: string): void {}
}
// src/game-menu.ts
class GameMenu {
    static pickGame(games: GameEntry[]): GameEntry {} // blocks the main fiber until A
}
// src/game-launcher.ts
class GameLauncher {
    static launch(game: GameEntry): void {}
}
// generated/games.g.ts, written by GamesRegistryBuilder
namespace BundledGames {
    export function getAll(): GameEntry[] {}
}
// generated/<id>/game.g.ts, written by GameWrapper
namespace Caterpillar {
    export function start(): void {}
}
```

GameMenu.pickGame registers its handler with miniMenu.Button.A (arcade-mini-menu), not controller.A, and waits for A's release so the game does not see the press. GameLauncher.launch passes the entry's name to scene.systemMenu.addEntry as a function, `() => "QUIT TO MENU"`, in the system menu's upper case, with a 32 by 32 house icon.

src/main.ts holds three statements: HighScoreSlots.keepLastGameScore(), then GameMenu.pickGame(BundledGames.getAll()), then GameLauncher.launch with the pick.
