---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu: Acceptance Criteria

## Setup

- A Kitronik ARCADE Max, connected by USB to a computer with this repo checked out
- The bundle built from the games config file listing all five games, and installed with make install

### The menu lists every configured game

```gherkin
Given the ARCADE Max has just been switched on
When  the player looks at the screen
Then  a menu lists Jumpy Platformer, Space Destroyer, Bunny Hop, Ping! and Caterpillar, in the config file's order
```

### Picking a game starts it

Run for every game in the menu.

```gherkin
Given the menu is showing
When  the player moves to a game with the D-pad and presses A
Then  that game starts, and plays as it does when built from its own repo
```

If the game starts but its sprites or levels are wrong, another game's code has probably clashed with it in the shared build.

### Quit to menu returns from a running game

```gherkin
Given the player is partway through a level of Jumpy Platformer
When  the player presses the menu button and picks "Quit to menu"
Then  the device restarts and the game menu shows
```

### Each game keeps its own high score

```gherkin
Given the player has won Jumpy Platformer with a score of 40
When  the player then loses Bunny Hop
Then  Bunny Hop's game over screen does not show 40 as its high score
When  the player finishes Jumpy Platformer again with a lower score
Then  its game over screen shows a high score of 40
```

### The config file decides what is built

```gherkin
Given the Ping! entry is removed from the games config file
When  the owner rebuilds and installs the bundle
Then  the menu lists five games and no Ping!
```

### Every game is credited

```gherkin
Given each game repo and this repo
When  the owner opens its LICENSE file and README
Then  each names the original game's copyright holder and links its source
And   this repo's THIRD-PARTY-NOTICES file holds the MIT text for Microsoft and Richard Knoll
```
