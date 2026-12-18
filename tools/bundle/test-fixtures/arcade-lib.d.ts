interface Array<T> { length: number; [index: number]: T }
interface Boolean {}
interface CallableFunction {}
interface Function {}
interface IArguments {}
interface NewableFunction {}
interface Number {}
interface Object {}
interface RegExp {}
interface String {}
interface TemplateStringsArray extends Array<string> { raw: string[] }
declare class Image { width: number }
declare class Sprite { x: number; image: Image }
declare function img(lits: any, ...args: any[]): Image
declare namespace sprites {
    function create(image: Image, kind?: number): Sprite
}
declare namespace info {
    class PlayerInfo { number: number }
    const player1: PlayerInfo
}
