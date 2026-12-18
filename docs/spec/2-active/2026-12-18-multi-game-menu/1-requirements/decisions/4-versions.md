---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu Decisions: Pinning Game Versions

## D5: Does the games config file pin each game to a version? [resolved 2026-12-18]

### Decision

Option 1, with the tag optional. The user agreed: an entry may carry a tag or commit, and one without takes the default branch.

### Problem

The config file names each game's repo, such as https://github.com/iparips/make-code-arcade-caterpillar. A build pulls the code from it.

Scenario: the owner pushes a half-finished change to Caterpillar, then rebuilds the bundle to add a new game.

### Option 1: Pin Each Game To A Tag Or Commit

Each entry carries a tag or commit, such as #v1.0.0. The rebuild takes the pinned Caterpillar, without the half-finished change.

Pros
- A rebuild gives the same games every time.

Cons
- Taking a fix means tagging the game and editing the config.

### Option 2: Always Take The Default Branch

The rebuild takes Caterpillar's latest commit, half-finished change included.

Pros
- A fix reaches the bundle on the next build, with no config edit.

Cons
- Work in progress in any game repo can break the bundle.

### Recommendation

Option 1, with the tag optional: an entry with no tag takes the default branch. pxt's own github: dependencies take the same #tag form.
