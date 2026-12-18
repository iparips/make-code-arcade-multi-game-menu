---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu: Review Notes

## Build Review

2026-12-18. Reviewer verdict: not ready, on Build-1 and Build-2. Ready: the owner settled Build-2 as D10, and all four are fixed. After the fixes, make test passes 68 tests, and make build passes at 434,944 bytes used, 40,192 free. Test coverage is in [review-test-coverage/1-index.md](review-test-coverage/1-index.md).

### Build-1: A page with a syntax error wraps instead of being refused [fixed]

3-page-wrapping.md lists "a syntax error the parser reports" as a refusal, but StatementClassifier.classify (Bundle, new) at tools/bundle/wrap/statement-classifier.ts:21 checks only statement shapes. TypeScript's parser recovers, so wrapping `info.setScore(0` followed by `if (x {` returned a GameWrapped holding the broken code, leaving pxt build to fail inside generated/ with no page line.

Fixed: StatementClassifier.buildSyntaxRefusal refuses first, naming the line of the first syntactic diagnostic from ts.transpileModule. New test "for a syntax error the parser reports". The four fixture pages still wrap.

### Build-2: The page wrapping folder holds 17 files against a limit of 10 [fixed]

tools/bundle/wrap/ holds 17 source files beside index.ts. The code-generation rules cap a package at 10 files. The design asked for one class per file there, so the fix moves paths that 6-wrap-interfaces.md and the unit test plan name.

Fixed: the owner chose the split, D10 in [../2-design/7-decisions.md](../2-design/7-decisions.md). Three sub-folders, renaming/, classifying/ and reading/, each with an index.ts, leave wrap/ 7 files; 6-wrap-interfaces.md and the unit test plan name the new paths.

### Build-3: HoistedTypeResolver builds a WrapRefused with an empty origin, then rebuilds it [fixed]

HoistedTypeResolver.findTypeName (Bundle, new) at tools/bundle/wrap/hoisted-type-resolver.ts:51 returned `new WrapRefused("", line, reason)`, and HoistedTypeResolver.resolve copied it into a second instance with the origin. The code-generation rules ask that a state be built with its paired fields set together, never half-built.

Fixed: HoistedTypeResolver.findTypeName takes origin and builds the refusal whole; HoistedTypeResolver.resolve returns it as is.

### Build-4: GameWrapper's type resolver refusal has no test [fixed]

GameWrapper.wrap (Bundle, new) at tools/bundle/wrap/game-wrapper.ts:31 returns the resolver's WrapRefused, but no test reached that branch. The fixture test only covers resolutions that succeed.

Fixed: game-wrapper.test.ts gains "returns the type resolver's refusal".

### Checks

| Check             | Result                                                                                                                                                         |
|-------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Spec delta        | Build-1. Every other design decision matches the code; the handoff's departures each carry a reason that holds and are recorded in 5-interfaces.md and 6-wrap-interfaces.md |
| Unrequested edits | Pass. Every changed file serves a task in 8-tasks.md or a departure the handoff records                                                                        |
| New branch tests  | Build-4. GameFileEmitter.emit with several declarators in one split statement is untested; the rest are untested by design: BundleCommand, GameSourceFetcher, PxtModulesReader, cli.ts and src/                                            |
| Leftovers         | Pass. No TODOs, debug logging, local paths or story numbers; console output is BundleCommand's top-level reporting                                              |
| Rules             | Build-2 and Build-3. Every file and function is within the size limits; tools/bundle/ holds 10 files, at the package limit                                     |
| Repo rules        | Not applicable: the repo declares no repo_review_rules                                                                                                         |
| Suppressions      | Not applicable: the repo declares no repo_review_rules. The diff adds no lint or type ignores                                                                  |
| Line moves        | Pass. The handoff clears no findings, and GameFileEmitter, LiteralExpressions and PxtModulesReader each own a job of their own rather than moved lines          |
| Gate              | Not applicable: AGENTS.md has no Review Tooling heading. make test, the gate the handoff names, passes 68 tests; make build passes                              |

### Open questions

None.

### Pre-existing

None: every file in the change is new.
