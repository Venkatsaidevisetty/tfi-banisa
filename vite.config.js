import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';
import { CAST } from './src/cast.js';
import { MOVIES } from './src/movies.js';

const local = (path) => fileURLToPath(new URL(path, import.meta.url));

// The Telugu lettering font is 134 kB, and the game shows only the cast's names and its own name in it.
// Cut here on every build, so new cast members' letters are always included.
const LOGO = 'టి.ఎఫ్.ఐ బానిస';
const shown = [LOGO, ...Object.values(CAST).map((person) => person.te || '')].join('');
// Browsers draw some vowel signs, such as the one in చై, from two parts. NFD adds those parts.
const letters = shown + shown.normalize('NFD');
const font = await readFile(local('node_modules/@fontsource/ramabhadra/files/ramabhadra-telugu-400-normal.woff2'));
await mkdir(local('src/generated'), { recursive: true });
await writeFile(local('src/generated/ramabhadra.woff2'), await subsetFont(font, letters, { targetFormat: 'woff2', noHinting: true }));

// Relative base, so the build works under any GitHub Pages path.
const built = new Date().toISOString();

// version.json lets an old cached copy of the page find out that a newer one is live.
const version = {
  name: 'version',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ built }) });
  },
};

export default { base: './', define: { __BUILT__: JSON.stringify(built), __FILMS__: MOVIES.length }, plugins: [version] };
