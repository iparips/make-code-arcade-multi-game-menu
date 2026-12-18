import ts from "typescript"
import { describe, expect, it } from "vitest"
import { KindNamespaceRenamer } from "./kind-namespace-renamer"
import { SourceEdit } from "./source-edit"

function rewrite(code: string): string {
    const source = ts.createSourceFile("game.ts", code, ts.ScriptTarget.Latest, true)
    return SourceEdit.applyAll(code, KindNamespaceRenamer.rewrite(source, "caterpillar_"))
}

describe("KindNamespaceRenamer", () => {
    describe("rewrite", () => {
        it("renames a kind member and its references", () => {
            const code = [
                "namespace SpriteKind { export const Tail = SpriteKind.create() }",
                "sprites.onOverlap(SpriteKind.Player, SpriteKind.Tail, function () {})",
            ].join("\n")

            expect(rewrite(code)).toBe([
                "namespace SpriteKind { export const caterpillar_Tail = SpriteKind.create() }",
                "sprites.onOverlap(SpriteKind.Player, SpriteKind.caterpillar_Tail, function () {})",
            ].join("\n"))
        })

        it("leaves a namespace holding anything else alone", () => {
            const code = [
                "namespace SpriteKind { export const Tail = SpriteKind.create(); export let speed = 3 }",
                "let kind = SpriteKind.Tail",
            ].join("\n")

            expect(rewrite(code)).toBe(code)
        })
    })
})
