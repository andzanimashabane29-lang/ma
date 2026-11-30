import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { extname } from 'node:path';

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
const assets = {};
async function collect(prefix = '') {
  for (const item of await readdir('web' + prefix, { withFileTypes: true })) {
    const path = prefix + '/' + item.name;
    if (item.isDirectory()) await collect(path);
    else {
      const type = types[extname(path)];
      if (!type) throw new Error('Unexpected asset: ' + path);
      assets[path] = [type, (await readFile('web' + path)).toString('base64')];
    }
  }
}
await collect();
const catalog = (await readFile('web/assets/catalog.js', 'utf8')).replace(/^export /gm, '');
const auth = await readFile('worker/google.js', 'utf8');
const worker = await readFile('worker/index.js', 'utf8');
await mkdir('dist/server', {recursive:true});
await writeFile('dist/server/index.js', catalog + '\n' + auth + '\n' + worker + '\nconst assets = ' + JSON.stringify(assets) + ';\n');
