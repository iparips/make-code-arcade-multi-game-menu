import { GalleryPage } from "./gallery-page"
import { pxtCore } from "./pxt-core"
import { JresFile, WrapInput } from "../wrap-input"

const TILEMAP_JRES = "tilemap.g.jres"
const WRAPPABLE_SNIPPETS = ["blocks", "block", "typescript"]

export class PxtGalleryPageReader {
    // null when the page has no blocks or typescript fence
    static read(gameId: string, origin: string, markdown: string): GalleryPage | null {
        const project = pxtCore.gallery.parseExampleMarkdown(gameId, markdown)
        if (!project || !WRAPPABLE_SNIPPETS.includes(project.snippetType)) {
            return null
        }
        const jresText = project.filesOverride[TILEMAP_JRES]
        const jres = jresText ? JSON.parse(jresText) as JresFile : null
        return new GalleryPage(new WrapInput(gameId, origin, project.source, jres), project.dependencies ?? {})
    }
}
