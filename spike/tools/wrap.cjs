// Throwaway spike wrapper: hand-given types, regex renames.
const fs = require('fs');
const ts = require('typescript');
require(process.env.PXT_CORE + '/built/pxt.js');
const [,, page, id, ns, outDir, typesJson] = process.argv;
const types = JSON.parse(typesJson);
const prefix = id + '_';
const prj = pxt.gallery.parseExampleMarkdown(id, fs.readFileSync(page, 'utf8'));
let code = prj.source;
const jres = JSON.parse(prj.filesOverride['tilemap.g.jres']);
const out = {};
for (const [k, v] of Object.entries(jres)) {
  if (k === '*') { out[k] = v; continue; }
  const e = { ...v };
  if (e.id) e.id = prefix + e.id;
  if (e.displayName) e.displayName = prefix + e.displayName;
  if (e.tileset) e.tileset = e.tileset.map(t => t.startsWith('myTiles.') ? 'myTiles.' + prefix + t.slice(8) : t);
  out[prefix + k] = e;
}
const assetTs = pxt.emitTilemapsFromJRes(out);
fs.writeFileSync(`${outDir}/${id}.assets.g.jres`, JSON.stringify(out, null, 4));
fs.writeFileSync(`${outDir}/${id}.assets.g.ts`, assetTs);
const kinds = [];
code = code.replace(/namespace SpriteKind \{\s*export const (\w+) = SpriteKind\.create\(\);?\s*\}\n?/, (m, k) => { kinds.push(k); return ''; });
kinds.forEach(k => { code = code.split('SpriteKind.' + k).join('SpriteKind.' + prefix + k); });
code = code.replace(/myTiles\.(\w+)/g, 'myTiles.' + prefix + '$1').replace(/tilemap`(\w+)`/g, 'tilemap`' + prefix + '$1`');
const sf = ts.createSourceFile('x.ts', code, ts.ScriptTarget.Latest, true);
const decl = [], start = [];
for (const st of sf.statements) {
  const text = st.getFullText(sf);
  if (ts.isFunctionDeclaration(st) || ts.isEnumDeclaration(st) || ts.isInterfaceDeclaration(st)) { decl.push(text); continue; }
  if (ts.isVariableStatement(st)) {
    const d = st.declarationList.declarations[0];
    const name = d.name.getText(sf);
    if (!(name in types)) { decl.push(text); continue; }
    decl.push(`    let ${name}: ${types[name]}`);
    start.push(`${name} = ${d.initializer.getText(sf)}`);
    continue;
  }
  start.push(text);
}
const kindNs = kinds.length ? `namespace SpriteKind {\n${kinds.map(k => `    export const ${prefix}${k} = SpriteKind.create()`).join('\n')}\n}\n` : '';
fs.writeFileSync(`${outDir}/${id}.game.g.ts`, `${kindNs}namespace ${ns} {\n${decl.join('\n')}\n\n    export function start(): void {\n${start.join('\n')}\n    }\n}\n`);
