import { describe, expect, it } from "vitest"
import { GamesConfigReader } from "./games-config-reader"

const pageSource = { kind: "pxt-arcade-page", page: "javascript-games/ping", tag: "v4.2.2" }

function aConfig(...games: unknown[]): string {
    return JSON.stringify({ games })
}

describe("GamesConfigReader", () => {
    describe("read", () => {
        it("returns valid entries in file order", () => {
            const json = aConfig(
                { id: "ping", title: "Ping!", source: pageSource },
                { id: "jumpyPlatformer", title: "Jumpy Platformer", source: { kind: "github", repo: "o/r", ref: "v1.1.0" } },
            )

            expect(GamesConfigReader.read(json)).toEqual({
                games: [
                    { id: "ping", title: "Ping!", source: { kind: "pxt-arcade-page", page: "javascript-games/ping", tag: "v4.2.2" } },
                    { id: "jumpyPlatformer", title: "Jumpy Platformer", source: { kind: "github", repo: "o/r", ref: "v1.1.0" } },
                ],
            })
        })

        it("accepts a github entry without ref, leaving ref undefined", () => {
            const json = aConfig({ id: "jumpyPlatformer", title: "Jumpy Platformer", source: { kind: "github", repo: "o/r" } })

            expect(GamesConfigReader.read(json).games[0].source).toStrictEqual({ kind: "github", repo: "o/r" })
        })

        it("throws naming the entry when a pxt-arcade page entry has no tag", () => {
            const json = aConfig({ id: "ping", title: "Ping!", source: { kind: "pxt-arcade-page", page: "javascript-games/ping" } })

            expect(() => GamesConfigReader.read(json)).toThrow("games.json entry 0 (ping): a pxt-arcade-page source needs page and tag")
        })

        it("throws naming the entry when a github entry has no repo", () => {
            const json = aConfig({ id: "jumpyPlatformer", title: "Jumpy Platformer", source: { kind: "github" } })

            expect(() => GamesConfigReader.read(json)).toThrow("games.json entry 0 (jumpyPlatformer): a github source needs repo")
        })

        it("throws naming both entries when two share an id", () => {
            const json = aConfig(
                { id: "ping", title: "Ping!", source: pageSource },
                { id: "ping", title: "Ping again", source: pageSource },
            )

            expect(() => GamesConfigReader.read(json)).toThrow("games.json entries 0 and 1 share the id ping")
        })

        it("throws when the id cannot name a namespace", () => {
            const json = aConfig({ id: "bunny-hop", title: "Bunny Hop", source: pageSource })

            expect(() => GamesConfigReader.read(json)).toThrow("games.json entry 0 (bunny-hop): id must be a camelCase identifier")
        })

        it("throws when the title is empty", () => {
            const json = aConfig({ id: "ping", title: "", source: pageSource })

            expect(() => GamesConfigReader.read(json)).toThrow("games.json entry 0 (ping): title must not be empty")
        })

        it("throws naming the kind when the source kind is unknown", () => {
            const json = aConfig({ id: "minos", title: "Minos", source: { kind: "folder", path: "games/minos" } })

            expect(() => GamesConfigReader.read(json)).toThrow("games.json entry 0 (minos): unknown source kind folder")
        })
    })
})
