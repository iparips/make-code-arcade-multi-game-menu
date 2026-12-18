import type { GameConfigEntry, GamesConfig } from "./games-config"

const NAMESPACE_ID = /^[a-z][A-Za-z0-9]*$/

export class GamesConfigReader {
    static read(json: string): GamesConfig {
        const config = JSON.parse(json) as GamesConfig
        config.games.forEach((entry, index) => GamesConfigReader.checkEntry(entry, index))
        GamesConfigReader.checkIdsAreUnique(config.games)
        return config
    }

    private static checkEntry(entry: GameConfigEntry, index: number): void {
        const reason = GamesConfigReader.findEntryFault(entry)
        if (reason) {
            throw new Error(`games.json entry ${index} (${entry.id}): ${reason}`)
        }
    }

    // null when the entry is valid
    private static findEntryFault(entry: GameConfigEntry): string | null {
        if (!NAMESPACE_ID.test(entry.id ?? "")) {
            return "id must be a camelCase identifier, since it names a namespace"
        }
        if (!entry.title) {
            return "title must not be empty"
        }
        return GamesConfigReader.findSourceFault(entry.source)
    }

    private static findSourceFault(source: GameConfigEntry["source"]): string | null {
        switch (source?.kind) {
            case "pxt-arcade-page":
                return source.page && source.tag ? null : "a pxt-arcade-page source needs page and tag"
            case "github":
                return source.repo ? null : "a github source needs repo"
            default:
                return `unknown source kind ${(source as { kind?: string } | undefined)?.kind}`
        }
    }

    private static checkIdsAreUnique(games: GameConfigEntry[]): void {
        games.forEach((entry, index) => {
            const firstIndex = games.findIndex(other => other.id === entry.id)
            if (firstIndex !== index) {
                throw new Error(`games.json entries ${firstIndex} and ${index} share the id ${entry.id}`)
            }
        })
    }
}
