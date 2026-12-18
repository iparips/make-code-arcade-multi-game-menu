import type { WrapInput } from "../wrap-input"

export class GalleryPage {
    constructor(readonly input: WrapInput, readonly dependencies: Record<string, string>) {}
}
