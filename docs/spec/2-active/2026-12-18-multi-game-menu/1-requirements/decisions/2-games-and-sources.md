---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu Decisions: Which Games, And Where Their Code Comes From

## D1: Which games go in the first bundle? [resolved 2026-12-18]

### Decision

Neither option. The user: the six MakeCode Arcade gallery games in their iparips/make-code-arcade-* repos, Jumpy Platformer, Space Destroyer, Bunny Hop, Ping!, Delivery and Caterpillar. Each repo must carry its licence and credit its source.

Minos joins them, on the user's later word. Its main.ts starts the game at start-up, so that code must move into a start method. Its repo belongs to Robo Technical Group, so the move cannot happen there. Minos is therefore copied into this repo, the user's preference over a fork, and restructured there with its MIT licence and a credit to the upstream repo.

### Problem

Two games exist in sibling repos. jumpy-platformer is already split into classes under src/, with src/main.ts its only top-level code. minos is about 1,800 lines of top-level code and globals across main.ts and custom.ts.

Scenario: the owner turns on the ARCADE Max and sees the menu. What it lists decides how much each game must change before the first bundle ships.

### Option 1: Both Games

The menu lists jumpy-platformer and minos.

Pros
- Proves the menu with two real games, which is the point of the feature.
- Shows early whether two games fit in flash together.

Cons
- minos needs its globals and startup code wrapped before it can share a project, the larger half of the work.

### Option 2: jumpy-platformer Only, minos Later

The menu lists jumpy-platformer and a second entry that only returns to the menu.

Pros
- Ships the menu and the return route sooner.

Cons
- A one-game menu does not prove that two games coexist: name clashes, shared handlers and flash size stay untested.

### Recommendation

Option 1: two games sharing one image is the risk the feature exists to retire.

## D2: Where does each game's code live once it is in the bundle? [resolved 2026-12-18]

### Decision

Option 2. The user asked to keep each game in its own repo.

### Problem

jumpy-platformer's pxt.json lists 28 source files, and every top-level statement in them runs at start-up. Put into one project as they stand, both games would start at once.

Scenario: the owner fixes a bug in jumpy-platformer next month. Where they make the fix decides whether the bundle picks it up.

### Option 1: Copy Each Game Into This Repo

Each game's source is copied here and edited to start from the menu. The game repos stay as they are.

Pros
- No change to the game repos, and each still builds on its own.

Cons
- Two copies of each game drift. A fix made in one repo must be made again in the other.

### Option 2: Each Game Repo Splits Into A Library And A Thin Start File

Each game repo moves its start-up code into a start method, and calls it from test.ts, which pxt compiles only when the repo is the project being built. This repo depends on each game as a pxt.json dependency, so the game's own start never runs in the bundle.

Pros
- One copy of each game. A fix in the game repo reaches the bundle on its next build.
- Each game still builds and plays on its own.

Cons
- Changes the game repos, and relies on pxt dependencies, which no game uses yet.

### Recommendation

Option 2: the owner keeps writing these games, so one copy of each is worth the change to their repos.

## D6: Does the build take the pxt-arcade games straight from Microsoft's repo? [resolved 2026-12-18]

### Decision

Option 1, pinned to a pxt-arcade release tag rather than a commit. The user: build from Microsoft's pages at a particular pxt-arcade release, and keep Jumpy Platformer in the user's own repo. This applies to Space Destroyer, Bunny Hop, Ping!, Delivery and Caterpillar; the five export repos drop out of the bundle.

### Problem

Caterpillar's code is a typescript fence in [docs/javascript-games/caterpillar.md](https://github.com/microsoft/pxt-arcade/blob/master/docs/javascript-games/caterpillar.md) in microsoft/pxt-arcade. iparips/make-code-arcade-caterpillar is an editor export of that page. Its main.ts registers handlers and spawns sprites at its top level, so it runs the moment the device starts.

The bundle can only start Caterpillar from the menu once its top-level code sits inside a start function. Microsoft's page cannot be edited, so a build that reads it must rewrite the code on the way in.

Scenario: the owner wants Delivery's latest fix from Microsoft, and adds a new gallery game.

### Option 1: Build From Microsoft's Pages, Pinned To A pxt-arcade Commit

The config entry names the page and a pxt-arcade release. A build script fetches the page at that commit, takes its code fence, and wraps the code: functions and namespaces stay at the game's own namespace level, and top-level statements move into a start function. Taking Delivery's fix means moving the commit, and a new gallery game is one config entry.

Pros
- No copy of Microsoft's code to keep, and the credit points at the exact source.
- The five export repos are no longer needed. Jumpy Platformer keeps its own repo, since the owner rewrote it into classes.

Cons
- The wrapping script must parse TypeScript. A game whose code does not wrap cleanly fails to build.
- Blocks pages, such as Space Destroyer's, are code fences too but are written for the blocks editor, so the script needs testing on both.

### Option 2: Keep The Export Repos, Credit The Pages

Each game stays in its iparips repo, edited by hand to start from a start function, with its README linking the page. Taking Delivery's fix means exporting it again and repeating the edit.

Pros
- No parsing: each game is changed once, by hand, and the change is reviewable.

Cons
- Five hand-edited copies of Microsoft's code, each drifting from its page.

### Recommendation

Option 1: it is the owner's stated ideal, and the five games are 45 to 274 lines each, small enough to prove the wrapping on. Option 2 stays open for a game that fails to wrap.
