/**
 * Writes the two small files that let `import` (ES modules: Node, Vite, TypeScript's NodeNext) use the one bundle:
 *
 *   dist/treasure-goblin.mjs    hands out the bundle's object as the default export, and each named export by name
 *   dist/treasure-goblin.d.mts  the same, as types
 *
 * The names are read from dist/types/export.d.ts (what src/export.ts exports), so there is no second list to keep.
 * Run after webpack and tsc: `npm run build-lib` does all three.
 */
const fs = require('fs');
const path = require('path');

const dist = path.resolve(__dirname, '../dist');
const types = fs.readFileSync(path.join(dist, 'types/export.d.ts'), 'utf8');
const goblin = require(path.join(dist, 'treasure-goblin.js'));

const names = (pattern) => {
  const found = [];
  let match;
  while ((match = pattern.exec(types))) {
    match[1].split(',').map((name) => name.trim()).filter(Boolean).forEach((name) => found.push(name));
  }
  return found;
};

const values = names(/^export \{([^}]*)\};?$/gm);
const typeNames = names(/^export type \{([^}]*)\} from [^;]*;?$/gm);
const localTypes = names(/^export (?:declare )?type (\w+) =/gm);

if (!values.length || !typeNames.length) {
  throw new Error('build-esm: no exports found in dist/types/export.d.ts');
}
values.forEach((name) => {
  if (typeof goblin[name] !== 'function') {
    throw new Error(`build-esm: "${name}" is exported by name in src/export.ts but is not on the bundle`);
  }
});
if (goblin.default !== goblin) {
  throw new Error('build-esm: the bundle should be the default export itself (webpack.lib.config.js, export: "default")');
}

const banner = '// Made by scripts/build-esm.js. Do not edit: change src/export.ts and build.\n';

fs.writeFileSync(
  path.join(dist, 'treasure-goblin.mjs'),
  `${banner}import goblin from './treasure-goblin.js';\n\nexport default goblin;\nexport const {\n${values.map((name) => `  ${name}`).join(',\n')}\n} = goblin;\n`
);

fs.writeFileSync(
  path.join(dist, 'treasure-goblin.d.mts'),
  `${banner}import type { TreasureGoblin } from './types/export.js';\n\ndeclare const goblin: TreasureGoblin;\nexport default goblin;\nexport {\n${values.map((name) => `  ${name}`).join(',\n')}\n} from './types/export.js';\nexport type {\n${typeNames.concat(localTypes).map((name) => `  ${name}`).join(',\n')}\n} from './types/export.js';\n`
);

console.log(`build-esm: ${values.length} named exports, ${typeNames.length + localTypes.length} types`);
