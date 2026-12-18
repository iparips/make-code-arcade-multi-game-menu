import type { JresFile } from "../wrap-input"

export class RenamedAssets {
    constructor(readonly jres: JresFile, readonly namespace: string, readonly newNameByOld: Map<string, string>) {}
}
