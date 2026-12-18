// Arcade saves one "high-score" per image. Each game gets its own slot, moved in on launch
// and out at the next start-up, so no game's code changes.
class HighScoreSlots {
    static readonly LAST_GAME_KEY = "last-game"
    static readonly SHARED_KEY = "high-score" // the key info.saveHighScore (Arcade game library) writes

    static keepLastGameScore(): void {
        const lastGameId = settings.readString(HighScoreSlots.LAST_GAME_KEY)
        if (!lastGameId) {
            return
        }
        if (settings.exists(HighScoreSlots.SHARED_KEY)) {
            settings.writeNumber(HighScoreSlots.buildSlotKey(lastGameId), settings.readNumber(HighScoreSlots.SHARED_KEY))
        }
        settings.remove(HighScoreSlots.SHARED_KEY)
        settings.remove(HighScoreSlots.LAST_GAME_KEY)
    }

    static loadScoreFor(gameId: string): void {
        settings.writeString(HighScoreSlots.LAST_GAME_KEY, gameId)
        const slotKey = HighScoreSlots.buildSlotKey(gameId)
        if (settings.exists(slotKey)) {
            settings.writeNumber(HighScoreSlots.SHARED_KEY, settings.readNumber(slotKey))
        } else {
            settings.remove(HighScoreSlots.SHARED_KEY)
        }
    }

    private static buildSlotKey(gameId: string): string {
        return HighScoreSlots.SHARED_KEY + ":" + gameId
    }
}
