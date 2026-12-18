import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

const SOURCE_FILE = /\.ts$/

// Reads the TypeScript each installed package lists, as the type checker's library.
export class PxtModulesReader {
    static read(pxtModulesDir: string): Map<string, string> {
        const files = readdirSync(pxtModulesDir)
            .map(name => join(pxtModulesDir, name))
            .filter(packageDir => existsSync(join(packageDir, "pxt.json")))
            .flatMap(packageDir => PxtModulesReader.listSourceFiles(packageDir))
        return new Map(files.map(path => [path, readFileSync(path, "utf8")]))
    }

    private static listSourceFiles(packageDir: string): string[] {
        const packageJson = JSON.parse(readFileSync(join(packageDir, "pxt.json"), "utf8")) as { files?: string[] }
        return (packageJson.files ?? [])
            .filter(file => SOURCE_FILE.test(file))
            .map(file => join(packageDir, file))
            .filter(path => existsSync(path))
    }
}
