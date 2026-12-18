---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu: Build Test Coverage

Coverage of the bundling script's new code, judged against the design's test plan in [../../2-design/unit-tests/1-index.md](../../2-design/unit-tests/1-index.md) and the branches in the code.

Verdict: every planned scenario has a test. One emitter branch, a split statement with several declarators, has none; the other gaps are the classes the design leaves untested: wiring, network and the device menu.

- [2-bundle-script.md](2-bundle-script.md): GamesConfigReader, PxtJsonFactory, GamesRegistryBuilder, FlashSizeChecker and GamesWrapper
- [3-wrap.md](3-wrap.md): the wrap package, from reading a page to emitting the game file

Legend for the pseudocode in both files: [y] covered directly, [n] not covered, [i] covered indirectly, by the fixture test or a caller's test.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Cli["cli.ts [Bundle, new]"]
    Command["BundleCommand [Bundle, new]<br/>bundle, checkFlash"]
    Config["GamesConfigReader [Bundle, new]<br/>read"]
    Fetcher["GameSourceFetcher [Bundle, new]<br/>fetchPage, pinGitHubRef"]
    Modules["PxtModulesReader [Bundle, new]<br/>read"]
    Factory["PxtJsonFactory [Bundle, new]<br/>build"]
    Registry["GamesRegistryBuilder [Bundle, new]<br/>build"]
    Flash["FlashSizeChecker [Bundle, new]<br/>check"]
    Games["GamesWrapper [Bundle, new]<br/>readPage, wrapAll"]
    Reader["PxtGalleryPageReader [Bundle, new]<br/>read"]
    Wrapper["GameWrapper [Bundle, new]<br/>wrap, buildNamespaceName"]
    Assets["AssetRenamer [Bundle, new]<br/>renameJres, buildAssetCode, rewriteReferences"]
    Kinds["KindNamespaceRenamer [Bundle, new]<br/>rewrite, isKindNamespace"]
    Edit["SourceEdit [Bundle, new]<br/>applyAll"]
    Classifier["StatementClassifier [Bundle, new]<br/>classify"]
    Literal["LiteralExpressions [Bundle, new]<br/>isLiteral"]
    Resolver["HoistedTypeResolver [Bundle, new]<br/>resolve"]
    Emitter["GameFileEmitter [Bundle, new]<br/>emit"]

    Cli --> Command
    Command --> Config
    Command --> Fetcher
    Command --> Modules
    Command --> Factory
    Command --> Registry
    Command --> Flash
    Command --> Games
    Games --> Reader
    Games --> Wrapper
    Registry --> Wrapper
    Wrapper --> Assets
    Wrapper --> Kinds
    Wrapper --> Edit
    Wrapper --> Classifier
    Wrapper --> Resolver
    Wrapper --> Emitter
    Assets --> Edit
    Kinds --> Edit
    Classifier --> Kinds
    Classifier --> Literal
```

Arrows: uses-relationship (client to supplier).

## Gaps Summary

- GameFileEmitter.emit (Bundle, new) splitting `let a = f(), b = g()` into two assignments has no test, and no fixture page reaches it.
- BundleCommand, GameSourceFetcher and cli.ts (Bundle, new) have no unit test, as the design plans: make build exercised them on 2026-12-18.
- PxtModulesReader (Bundle, new) has no test of its own; the fixture test reads the real pxt_modules through it.
- The fixture test skips where pxt_modules is absent, so a checkout without `make setup` and `pxt install` runs 64 of the 68 tests.
- The menu in src/ (Bundle, new) has no runner; the acceptance criteria cover it on the ARCADE Max, not yet run.
