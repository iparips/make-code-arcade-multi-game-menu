export interface PxtJson { name: string; dependencies: Record<string, string>; files: string[]; [key: string]: unknown }

const MAIN_FILE = "src/main.ts"

export class PxtJsonFactory {
    // one record per game; a dependency two games name at different versions throws
    static build(base: PxtJson, gameDependencies: Record<string, string>[], generatedFiles: string[]): PxtJson {
        const dependencies = [base.dependencies, ...gameDependencies].reduce(PxtJsonFactory.mergeDependencies, {})
        const menuFiles = base.files.filter(file => file !== MAIN_FILE)
        const mainFiles = base.files.filter(file => file === MAIN_FILE)
        return { ...base, dependencies, files: [...generatedFiles, ...menuFiles, ...mainFiles] }
    }

    private static mergeDependencies(merged: Record<string, string>, next: Record<string, string>): Record<string, string> {
        Object.entries(next).forEach(([name, version]) => {
            const known = merged[name]
            if (known !== undefined && known !== version) {
                throw new Error(`dependency ${name} is named at two versions: ${known} and ${version}`)
            }
        })
        return { ...merged, ...next }
    }
}
