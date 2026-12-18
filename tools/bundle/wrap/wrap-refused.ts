export class WrapRefused {
    readonly kind = "refused" as const
    constructor(readonly origin: string, readonly line: number, readonly reason: string) {}

    buildMessage(gameId: string): string {
        return `${gameId}: cannot wrap ${this.origin}, line ${this.line}: ${this.reason}`
    }
}
