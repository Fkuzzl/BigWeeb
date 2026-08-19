import {access, readFile, readdir, stat} from 'node:fs/promises';
import {extname, resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const ignored = new Set(['node_modules','dist','.wrangler']);

async function files(directory) {
  const output=[];
  for (const entry of await readdir(directory)) {
    if (ignored.has(entry)) continue;
    const path=resolve(directory,entry);
    if ((await stat(path)).isDirectory()) output.push(...await files(path));
    else output.push(path);
  }
  return output;
}

const allFiles=await files(root);
const scripts=allFiles.filter((path)=>extname(path)==='.js' || extname(path)==='.mjs');
for (const script of scripts) {
  const result=spawnSync(process.execPath,['--check',script],{encoding:'utf8'});
  if (result.status!==0) throw new Error(`Syntax check failed for ${script}\n${result.stderr}`);
}

const htmlFiles=allFiles.filter((path)=>extname(path)==='.html');
for (const htmlFile of htmlFiles) {
  const html=await readFile(htmlFile,'utf8');
  const references=[...html.matchAll(/(?:href|src)="([^"#]+)"/g)].map((match)=>match[1]);
  for (const reference of references) {
    if (/^(?:https?:|data:|\/\/|#)/.test(reference)) continue;
    const clean=reference.split(/[?#]/)[0];
    const target=resolve(htmlFile,'..',clean);
    const resolved=clean.endsWith('/') ? resolve(target,'index.html') : target;
    await access(resolved).catch(()=>{throw new Error(`Missing local reference ${reference} from ${htmlFile}`);});
  }
}

const app=await readFile(resolve(root,'app.js'),'utf8');
if (/\son\w+\s*=/.test(app)) throw new Error('Inline event handlers conflict with the Content Security Policy.');

console.log(`Checked ${scripts.length} scripts and ${htmlFiles.length} HTML pages.`);
