import { execFileSync } from "node:child_process"
import type { GitHubRepoSource, PxtArcadePageSource } from "./games-config"

export class GameSourceFetcher {
    static async fetchPage(source: PxtArcadePageSource): Promise<string> {
        const url = `https://raw.githubusercontent.com/microsoft/pxt-arcade/${source.tag}/docs/${source.page}.md`
        const response = await fetch(url)
        if (!response.ok) {
            throw new Error(`could not fetch ${url}: HTTP ${response.status}`)
        }
        return response.text()
    }

    // the ref, or the default branch's head commit, so pxt cannot pick a release tag in its place
    static async pinGitHubRef(source: GitHubRepoSource): Promise<string> {
        if (source.ref) {
            return source.ref
        }
        const output = execFileSync("git", ["ls-remote", `https://github.com/${source.repo}.git`, "HEAD"], { encoding: "utf8" })
        return output.split(/\s/)[0]
    }
}
