import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { GalleryPage } from "./gallery-page"
import { PxtGalleryPageReader } from "./pxt-gallery-page-reader"
import { WrapInput } from "../wrap-input"

function readFixture(name: string): string {
    return readFileSync(new URL(`../../test-fixtures/pxt-arcade-v4.2.2/${name}.md`, import.meta.url), "utf8")
}

describe("PxtGalleryPageReader", () => {
    describe("read", () => {
        it("returns the code and parsed jres of a typescript page with a jres fence", () => {
            const page = PxtGalleryPageReader.read("caterpillar", "origin", readFixture("caterpillar"))

            expect(page?.input.code).toMatch(/^const NEXT_SECTION_KEY = "__child_node";[\s\S]*\}\);$/)
            expect(Object.keys(page?.input.jres ?? {})).toEqual(["transparency16", "tile1", "level", "*"])
        })

        it("returns the code and package dependencies of a blocks page", () => {
            const page = PxtGalleryPageReader.read("bunnyHop", "origin", readFixture("bunny-hop"))

            expect(page?.dependencies).toEqual({ animation: "*" })
            expect(page?.input.jres).toBeNull()
        })

        it("returns no dependencies and no jres for a page with only a code fence", () => {
            const markdown = "# Game\n\n```typescript\nlet x = 1\n```\n"

            expect(PxtGalleryPageReader.read("game", "origin", markdown)).toEqual(
                new GalleryPage(new WrapInput("game", "origin", "let x = 1", null), {}))
        })

        it("returns null for a page whose only fence is python", () => {
            const markdown = "# Game\n\n```python\nx = 1\n```\n"

            expect(PxtGalleryPageReader.read("game", "origin", markdown)).toBeNull()
        })

        it("returns null for a page with no fence", () => {
            expect(PxtGalleryPageReader.read("game", "origin", "# Game\n\nNo code here.\n")).toBeNull()
        })
    })
})
