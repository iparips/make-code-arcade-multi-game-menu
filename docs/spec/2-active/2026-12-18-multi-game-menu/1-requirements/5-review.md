---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu: Requirements Review

## Requirements Review

2026-12-18. The reviewer's verdict: not ready, on 7 findings. After the fixes below, the requirements are ready for design.

### Req-1: The high score check could pass with one shared key [fixed]

Arcade's game over saves the high score only on a win, under one "high-score" key (pxt_modules/game/game.ts, info.ts:294-300). Caterpillar, Space Destroyer and Minos only ever lose, so the check's "higher score in Caterpillar" never saves.

Fixed: D4 and the check now use Delivery, which ends in game.gameOver(true). The reviewer asked whether losing games gain a high score; In Scope already says each game plays as it does alone, so D4 now says a game that saves none alone saves none in the bundle.

### Req-2: D2 described leaving out a dependency's main.ts, which pxt cannot do [fixed]

The reviewer built a scratch project on a file: dependency: the dependency's main.ts ran and its test.ts did not.

Fixed: D2 and In Scope now put the start call in test.ts, and the untested assumption came out.

### Req-3: Jumpy Platformer's restructure is not on GitHub [fixed]

../jumpy-platformer is 2 commits ahead of origin; GitHub holds the old single main.ts.

Fixed: a Prerequisites and Blockers section names the push, and the discovery table says the split is local only.

### Req-4: Bunny Hop has no code and nothing in scope supplies it [rejected]

The review ran before D6. Bunny Hop now comes from its pxt-arcade page at a release tag, so the empty repo is not used.

### Req-5: In Scope did not name the changes to the game repos [fixed]

Fixed: In Scope names the Jumpy Platformer repo's change and the wrapping of each pxt-arcade page.

### Req-6: The decisions file was 199 lines, with a 39-word sentence [fixed]

Fixed: split into decisions/, with an index and three topic files, and the sentence split in two.

### Req-7: Code mentions lacked their system, and D1's options describe the old two-game choice [fixed]

Fixed: game.gameOver, game.over, controller.menu and controller.player2 now carry their Arcade library. D1's options stay beneath its Decision, as the decisions format keeps them.
