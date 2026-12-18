import { createRequire } from "node:module"

interface ExampleProject {
    snippetType: string
    source: string
    dependencies?: Record<string, string>
    filesOverride: Record<string, string>
}

interface PxtLibrary {
    gallery: { parseExampleMarkdown(name: string, markdown: string): ExampleProject | undefined }
    emitTilemapsFromJRes(jres: Record<string, unknown>): string
}

// pxt-core is a script that defines a global pxt rather than exporting a module.
createRequire(import.meta.url)("pxt-core/built/pxt.js")

export const pxtCore = (globalThis as unknown as { pxt: PxtLibrary }).pxt
