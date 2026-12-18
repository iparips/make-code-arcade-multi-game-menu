---
created: 2026-12-18
updated: 2026-12-18
---

# Unit Tests: Bundle Script

## GamesConfigReader (Bundle, new)

### read

Tests in tools/bundle/games-config-reader.test.ts.

```text
parse JSON; each entry: id is a camelCase identifier and unique, title non-empty
source.kind is one of pxt-arcade-page (needs page and tag), github (needs repo), folder (needs path)
throw naming the entry's index and id on the first failure
```

```text
seven valid entries
  returns them in file order
github entry without ref
  is valid, with ref left undefined
pxt-arcade page entry without tag
  throws naming the entry
duplicate id
  throws naming both entries
id with a hyphen or a leading capital
  throws, since it must name a namespace
unknown source kind
  throws naming the kind
```

## PxtJsonFactory (Bundle, new)

### build

Tests in tools/bundle/pxt-json-factory.test.ts.

```text
dependencies = base.dependencies + each game's record; one name at two versions throws
files = generated files, then base.files with src/main.ts moved last
every other base field is copied unchanged
```

```text
base and two games' dependencies
  merges them
two games naming one dependency at the same version
  lists it once
two games naming one dependency at different versions
  throws naming the dependency and both versions
base files with src/main.ts first
  lists generated files first and src/main.ts last
```

## GamesRegistryBuilder (Bundle, new)

### build

Tests in tools/bundle/games-registry-builder.test.ts.

```text
namespace BundledGames { export function getAll() { return [ new GameEntry(id, title, () => <Namespace>.start()) per game ] } }
```

```text
three games
  lists them in config order
  calls JumpyPlatformer.start for id jumpyPlatformer
title holding a quote
  escapes it in the string literal
```

## FlashSizeChecker (Bundle, new)

### check

Tests in tools/bundle/flash-size-checker.test.ts, with UF2s built in the test from 512-byte blocks.

```text
end = max(address + payload size) over blocks without the not-main-flash flag
end <= SETTINGS_START: FitsInFlash(end - BOOTLOADER_END, SETTINGS_START - end)
else: TooBigForFlash(end - BOOTLOADER_END, end - SETTINGS_START)
```

```text
blocks ending at 0x59600
  fits, using 349,696 bytes with 125,440 free
blocks ending exactly at 0x78000
  fits with 0 free
a block ending past 0x78000, inside the settings store
  is too big by the excess
a not-main-flash block past 0x78000
  is ignored
a block with a bad magic number
  throws naming the block index
```
