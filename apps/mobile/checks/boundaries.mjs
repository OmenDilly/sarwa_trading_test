import { readFileSync, readdirSync } from 'node:fs';
import { posix as path } from 'node:path';
import ts from 'typescript';

const layers = ['app', 'bootstrap', 'pages', 'widgets', 'features', 'entities', 'shared'];
const strip = file => file.replace(/(?:\.(ios|android|native))?\.tsx?$/, '');

export function sources() {
  return Object.fromEntries(readdirSync('src', { recursive: true })
    .filter(file => /\.(tsx?|png)$/.test(file))
    .map(file => [file, file.endsWith('.png') ? '' : readFileSync('src/' + file, 'utf8')]));
}

export function check(files) {
  const graph = new Map();
  for (const [file, code] of Object.entries(files)) {
    const [layer, slice] = file.split('/');
    const rank = layers.indexOf(layer);
    if (rank < 0) throw Error('unknown layer ' + layer);
    const tree = ts.createSourceFile(file, code, ts.ScriptTarget.Latest);
    if (layer === 'app' && (!file.endsWith('.tsx') || /\.test\./.test(file)
        || !tree.statements.some(s => ts.isExportAssignment(s)
          || s.modifiers?.some(m => m.kind === ts.SyntaxKind.DefaultKeyword)
          || s.exportClause?.elements?.some(e => e.name.text === 'default')))) {
      throw Error('invalid route ' + file);
    }
    const edges = [];
    graph.set(file, edges);
    for (const { fileName: spec } of ts.preProcessFile(code, true, true).importedFiles) {
      if (!spec.startsWith('.') && !spec.startsWith('@/')) continue;
      const target = spec.startsWith('@/') ? path.normalize(spec.slice(2))
        : path.join(path.dirname(file), spec);
      const [dest, unit, ...rest] = target.split('/');
      const next = layers.indexOf(dest);
      const same = rank === next && (rank < 2 || slice === unit);
      if (rank > next || (rank === next && !same)
        || (!same && next >= 2 && (!unit || rest.length))
        || (same && rank >= 2 && (!spec.startsWith('.') || !rest.length))) {
        throw Error('boundary violation ' + file + ' -> ' + spec);
      }
      const matches = Object.keys(files).filter(f => strip(f) === strip(target)
        || strip(f) === target + '/index');
      if (!matches.length) throw Error('unresolved ' + spec);
      edges.push(...matches);
    }
  }
  const visiting = new Set();
  const visited = new Set();
  function visit(file) {
    if (visiting.has(file)) throw Error('cycle through ' + file);
    if (visited.has(file)) return;
    visiting.add(file);
    graph.get(file).forEach(visit);
    visiting.delete(file);
    visited.add(file);
  }
  for (const file of graph.keys()) visit(file);
}
