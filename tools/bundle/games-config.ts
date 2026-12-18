export interface GamesConfig { games: GameConfigEntry[] }
export interface GameConfigEntry { id: string; title: string; source: GameSource }
export type GameSource = PxtArcadePageSource | GitHubRepoSource
export interface PxtArcadePageSource { kind: "pxt-arcade-page"; page: string; tag: string }
export interface GitHubRepoSource { kind: "github"; repo: string; ref?: string }
