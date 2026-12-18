import { describe, expect, it } from "vitest"
import { SourceEdit } from "./source-edit"

describe("SourceEdit", () => {
    describe("applyAll", () => {
        it("applies edits by position when they arrive out of order", () => {
            const edits = [new SourceEdit(6, 11, "there"), new SourceEdit(0, 5, "howdy")]

            expect(SourceEdit.applyAll("hello world", edits)).toBe("howdy there")
        })

        it("throws naming both positions when edits overlap", () => {
            const edits = [new SourceEdit(0, 5, "a"), new SourceEdit(3, 8, "b")]

            expect(() => SourceEdit.applyAll("hello world", edits)).toThrow("edits at 0-5 and 3-8 overlap")
        })
    })
})
