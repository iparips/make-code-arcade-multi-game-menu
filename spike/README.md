# Spike: Renamed Assets On The Device

Task 1 of the multi game menu build: checks that each game finds its own tilemap once its assets are renamed, before the bundling script exists. Throwaway code, not part of the bundle.

## Flash It

1. Plug in the ARCADE Max and double-press reset.
2. Copy uf2/spike.uf2 onto the drive that appears.
3. Pick a game on the menu with Up and Down, and start it with A. Reset to return to the menu.

Each game must show its own level: Jumpy Platformer its first platforms, Caterpillar a dark-grass field, Delivery roads and houses.

## What Is In It

- jumpy-platformer: a copy of Jumpy Platformer with its start-up code moved into JumpyPlatformer.start (Jumpy Platformer).
- project: the spike project. It takes Jumpy Platformer as a file dependency, holds Caterpillar and Delivery wrapped and renamed, and main.ts shows the menu through arcade-mini-menu v0.1.0.
- tools/wrap.cjs: the one-off script that wrapped the two pxt-arcade pages at v4.2.2, with types given by hand.

## Build It

```bash
cd spike/project
pxt target arcade
pxt install --hw samd51
pxt build --hw samd51
```
