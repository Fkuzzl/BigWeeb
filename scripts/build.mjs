import {cp, mkdir, rm} from 'node:fs/promises';
import {basename, dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(root, 'dist');
if (dirname(output) !== root || basename(output) !== 'dist') throw new Error(`Unsafe build output: ${output}`);

await rm(output, {recursive:true, force:true});
await mkdir(output, {recursive:true});

for (const entry of ['index.html','styles.css','app.js','_headers','assets','games','marksix']) {
  await cp(resolve(root, entry), resolve(output, entry), {recursive:true});
}

console.log('Built Cloudflare Pages assets in dist/.');
