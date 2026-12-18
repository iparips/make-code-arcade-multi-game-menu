---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu Decisions: What The Player Sees

## D3: How does the player get back to the menu from a game? [resolved 2026-12-18]

### Decision

Option 2, with the reset button as the fallback. The user: use the menu button if possible, otherwise restart the device. It is possible: Arcade's menu button already opens its system menu, and scene.systemMenu.addEntry (Arcade game library) adds an item to it. The bundle adds "Quit to menu", which restarts the device, so the menu button keeps its usual items.

### Problem

Caterpillar, Delivery and Jumpy Platformer end on Arcade's built-in game over, game.gameOver (Arcade game library). That screen waits for a button, then restarts the device, which brings the menu back. A player who wants to leave mid-game has no route but the reset button.

Scenario: the player is halfway through a Jumpy Platformer level and wants to play Caterpillar.

### Option 1: Game Over Or The Reset Button

Nothing is added. The player finishes or loses the level, or presses reset, and the menu appears.

Pros
- No change to any game, and no button taken from them.

Cons
- Leaving mid-game means the reset button, which a young player may not know.

### Option 2: A Quit Item On The Menu Button

Pressing the menu button in any game opens Arcade's system menu, which gains a "Quit to menu" item that restarts the device.

Pros
- A route out of any game, from the controls the player already holds.

Cons
- The bundle owns one item in every game's system menu. None of the games adds its own items today.

### Recommendation

Option 2: the player should not need to know about the reset button.

## D4: Does each game keep its own high score? [resolved 2026-12-18]

### Decision

Option 1. The user: yes, one high score per game. A game that never saves a high score on its own, such as Caterpillar, still saves none in the bundle.

### Problem

Arcade's game over, game.gameOver (Arcade game library), saves the high score only when the player wins, and under one settings key, "high-score", for the whole image. Delivery and Jumpy Platformer end in a win; Caterpillar, Space Destroyer and Minos only ever end in a loss, so they never save one.

Scenario: the player wins Jumpy Platformer with 40, then wins Delivery with 1,200. Next time they open Jumpy Platformer, its game over screen shows a high score.

### Option 1: One High Score Per Game

Each game reads and saves its high score under its own key. Jumpy Platformer shows 40.

Pros
- Each game's high score means what the player expects.

Cons
- Each game's game over must save under its own key, a few lines per game.

### Option 2: One Shared High Score

Nothing changes. Jumpy Platformer shows 1,200, Delivery's score.

Pros
- No work.

Cons
- A high score from one game shows in another, which reads as a bug.

### Recommendation

Option 1: the cost is a few lines per game.
