---
created: 2026-12-18
updated: 2026-12-18
---

# Build Test Coverage: Bundle Script

The classes under tools/bundle/, outside the wrap package. Legend and gaps summary in [1-index.md](1-index.md).

## GamesConfigReader (Bundle, new)

### read

```text
read(json)
  [y] each entry: id not camelCase -> throw
  [y] title empty -> throw
  [y] pxt-arcade-page without page or tag -> throw
  [y] github without repo -> throw
  [y] unknown kind -> throw naming it
  [y] duplicate id -> throw naming both entries
  [y] return config in file order
```

- games-config-reader.test.ts: all eight tests.

Gaps: none against the plan. A games value that is not an array throws a raw TypeError, untested.

## PxtJsonFactory (Bundle, new)

### build

```text
build(base, gameDependencies, generatedFiles)
  [y] merge base and game dependencies
  [y] same name, same version -> listed once
  [y] same name, two versions -> throw
  [y] files = generated, menu files, src/main.ts last
```

- pxt-json-factory.test.ts: all four tests.

Gaps: none.

## GamesRegistryBuilder (Bundle, new)

### build

```text
build(games)
  [y] one GameEntry per game, config order, <Namespace>.start
  [y] title escaped with JSON.stringify
```

- games-registry-builder.test.ts: both tests.

Gaps: none.

## FlashSizeChecker (Bundle, new)

### check

```text
check(uf2)
  [y] block without magic numbers -> throw naming index
  [y] not-main-flash block -> ignored
  [y] end <= SETTINGS_START -> FitsInFlash
  [y] end > SETTINGS_START -> TooBigForFlash
```

- flash-size-checker.test.ts: all five tests, the 0x78000 boundary included.

Gaps: none.

## GamesWrapper (Bundle, new)

### readPage

```text
readPage(game, fetchPageFn)
  [y] origin = microsoft/pxt-arcade@<tag>:docs/<page>.md
  [y] no code fence -> throw naming game and origin
  [y] return PageGame
```

### wrapAll

```text
wrapAll(pages)
  [y] a refusal -> GameRefused with its message
  [y] files: every game's assets, then every game's code
  [y] a game without jres -> no asset files
```

- games-wrapper.test.ts: four tests.

Gaps: none.

## Untested By Design

- BundleCommand.bundle and BundleCommand.checkFlash (Bundle, new): [n] on every branch, exercised by make build.
- GameSourceFetcher.fetchPage and GameSourceFetcher.pinGitHubRef (Bundle, new): [n], network only. pinGitHubRef's default-branch path has not run, since games.json pins every ref.
- PxtModulesReader.read (Bundle, new): [i] through the fixture test.
