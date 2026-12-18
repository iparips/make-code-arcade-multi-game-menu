import { describe, expect, it } from "vitest"
import { GameRefused, GamesWrapper, PageGame } from "./games-wrapper"
import { WrapInput } from "./wrap"

const pageSource = { kind: "pxt-arcade-page" as const, page: "javascript-games/ping", tag: "v4.2.2" }
const TILE = { data: "hwQQABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==", mimeType: "image/x-mkcd-f4", tilemapTile: true }

describe("GamesWrapper", () => {
    describe("readPage", () => {
        it("reads the page with its origin at the tag", async () => {
            const page = await GamesWrapper.readPage({ id: "ping", title: "Ping!", source: pageSource }, async () => "```typescript\ninfo.setScore(0)\n```")

            expect(page).toEqual(new PageGame(new WrapInput("ping", "microsoft/pxt-arcade@v4.2.2:docs/javascript-games/ping.md", "info.setScore(0)", null), {}))
        })

        it("throws naming the game and page when the page has no code fence", async () => {
            await expect(GamesWrapper.readPage({ id: "ping", title: "Ping!", source: pageSource }, async () => "# Ping"))
                .rejects.toThrow("ping: cannot wrap microsoft/pxt-arcade@v4.2.2:docs/javascript-games/ping.md: it has no blocks or typescript fence")
        })
    })

    describe("wrapAll", () => {
        const wrapper = new GamesWrapper(new Map())

        it("lists every game's assets before any game's code", () => {
            const wrapping = wrapper.wrapAll([
                new PageGame(new WrapInput("ping", "o", "info.setScore(0)", null), {}),
                new PageGame(new WrapInput("caterpillar", "o", "info.setScore(1)", { tile1: TILE }), {}),
            ])

            expect(wrapping.kind === "wrapped" && [...wrapping.files.keys()]).toEqual([
                "generated/caterpillar/assets.g.jres",
                "generated/caterpillar/assets.g.ts",
                "generated/ping/game.g.ts",
                "generated/caterpillar/game.g.ts",
            ])
        })

        it("returns the first refusal's message", () => {
            const wrapping = wrapper.wrapAll([new PageGame(new WrapInput("ping", "o", "namespace Helpers { let a = 1 }", null), {})])

            expect(wrapping).toEqual(new GameRefused("ping: cannot wrap o, line 1: namespace Helpers is not a kind namespace"))
        })
    })
})
