import ts from "typescript"
import { describe, expect, it } from "vitest"
import { StatementClassifier } from "./statement-classifier"
import { StatementsClassified } from "./statements-classified"
import { WrapRefused } from "../wrap-refused"

function classify(...lines: string[]) {
    const source = ts.createSourceFile("game.ts", lines.join("\n"), ts.ScriptTarget.Latest, true)
    return StatementClassifier.classify(source, "Caterpillar", "page@v4.2.2")
}

function getTexts(statements: ts.Node[]): string[] {
    return statements.map(statement => statement.getText())
}

function classifyAsClassified(...lines: string[]): StatementsClassified {
    const outcome = classify(...lines)
    if (outcome.kind !== "classified") throw new Error(outcome.reason)
    return outcome
}

describe("StatementClassifier", () => {
    describe("classify", () => {
        it("sends a kind namespace to kindNamespaces", () => {
            const classified = classifyAsClassified("namespace SpriteKind { export const Tail = SpriteKind.create() }")

            expect(getTexts(classified.kindNamespaces)).toEqual(["namespace SpriteKind { export const Tail = SpriteKind.create() }"])
        })

        it("sends functions, enums, interfaces, type aliases and classes to declarations", () => {
            const classified = classifyAsClassified("function f() {}", "enum E { A }", "interface I {}", "type T = number", "class C {}")

            expect(getTexts(classified.declarations)).toEqual(["function f() {}", "enum E { A }", "interface I {}", "type T = number", "class C {}"])
        })

        it("sends a const with a literal initialiser to declarations", () => {
            const classified = classifyAsClassified("const a = [1, -2, \"x\", true, null, undefined, `t`]", "const b = img`. .`", "const c = hex`00`")

            expect(getTexts(classified.declarations)).toEqual(["const a = [1, -2, \"x\", true, null, undefined, `t`]", "const b = img`. .`", "const c = hex`00`"])
        })

        it("sends a variable with no initialiser to declarations", () => {
            const classified = classifyAsClassified("let currentLeaf: Sprite;")

            expect(getTexts(classified.declarations)).toEqual(["let currentLeaf: Sprite;"])
        })

        it("splits a const with a call initialiser, keeping its statement in startBody", () => {
            const classified = classifyAsClassified("const head = sprites.create(img`.`)")

            expect(getTexts(classified.splitVariables)).toEqual(["head = sprites.create(img`.`)"])
            expect(getTexts(classified.startBody)).toEqual(["const head = sprites.create(img`.`)"])
        })

        it("splits a let even with a literal initialiser", () => {
            const classified = classifyAsClassified("let gravity = 0")

            expect(getTexts(classified.splitVariables)).toEqual(["gravity = 0"])
        })

        it("sends other statements to startBody in source order", () => {
            const classified = classifyAsClassified("info.setScore(0)", "let speed = 1", "if (speed) speed++", "for (let i = 0; i < 2; i++) {}")

            expect(getTexts(classified.startBody)).toEqual(["info.setScore(0)", "let speed = 1", "if (speed) speed++", "for (let i = 0; i < 2; i++) {}"])
        })

        describe("refuses, naming the line", () => {
            it("for a syntax error the parser reports", () => {
                expect(classify("info.setScore(0)", "if (score {"))
                    .toEqual(new WrapRefused("page@v4.2.2", 2, "syntax error: ')' expected."))
            })

            it("for a namespace that is not a kind namespace", () => {
                expect(classify("let a = 1", "namespace Helpers { export function f() {} }"))
                    .toEqual(new WrapRefused("page@v4.2.2", 2, "namespace Helpers is not a kind namespace"))
            })

            it("for import, export or declare", () => {
                expect(classify("declare const x: number"))
                    .toEqual(new WrapRefused("page@v4.2.2", 1, "import, export and declare are not supported at the top level"))
            })

            it("for a destructuring declaration", () => {
                expect(classify("const { x, y } = point"))
                    .toEqual(new WrapRefused("page@v4.2.2", 1, "destructuring declarations are not supported"))
            })

            it("for a top-level name equal to start or the game namespace", () => {
                expect(classify("function start() {}"))
                    .toEqual(new WrapRefused("page@v4.2.2", 1, "the top-level name start clashes with the game's namespace or its start()"))
            })
        })
    })
})
