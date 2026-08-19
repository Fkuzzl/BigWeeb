import {spawn} from 'node:child_process';
import {access} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createInterface} from 'node:readline';
import {fileURLToPath} from 'node:url';
import {findWeeklyUsage, publicStressRecord} from './stress-sync-lib.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const wrangler = resolve(root, 'node_modules', 'wrangler', 'bin', 'wrangler.js');
const KEY = 'codex-weekly';

function option(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

function run(command, args, options = {}) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(command, args, {cwd: root, shell: false, stdio: ['ignore', 'pipe', 'pipe'], ...options});
    let output = '';
    let errorOutput = '';
    child.stdout?.on('data', (chunk) => { output += chunk; });
    child.stderr?.on('data', (chunk) => { errorOutput += chunk; });
    child.once('error', reject);
    child.once('exit', (code) => {
      if (code === 0) resolvePromise(output);
      else reject(new Error(`Command failed with exit code ${code}${errorOutput ? ': ' + errorOutput.trim().slice(-500) : ''}`));
    });
  });
}

async function readRateLimits(codexPath) {
  const child = spawn(codexPath, ['app-server', '--stdio'], {
    cwd: root,
    shell: false,
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  const lines = createInterface({input: child.stdout});
  const pending = new Map();
  let stderr = '';
  let nextId = 1;

  child.stderr.on('data', (chunk) => { stderr = (stderr + chunk).slice(-1000); });
  lines.on('line', (line) => {
    let message;
    try { message = JSON.parse(line); } catch { return; }
    if (message.id === undefined || !pending.has(message.id)) return;
    const waiter = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) waiter.reject(new Error(message.error.message || 'Codex App Server request failed.'));
    else waiter.resolve(message.result);
  });

  const request = (method, params = {}) => new Promise((resolvePromise, reject) => {
    const id = nextId++;
    const timeout = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`Codex App Server timed out during ${method}.`));
    }, 20_000);
    pending.set(id, {
      resolve: (value) => { clearTimeout(timeout); resolvePromise(value); },
      reject: (error) => { clearTimeout(timeout); reject(error); },
    });
    child.stdin.write(`${JSON.stringify({method, id, params})}\n`);
  });

  const exited = new Promise((_, reject) => {
    child.once('error', reject);
    child.once('exit', (code) => {
      if (code && pending.size) reject(new Error(`Codex App Server exited with code ${code}${stderr ? ': ' + stderr.trim().slice(-300) : ''}`));
    });
  });

  try {
    await Promise.race([
      request('initialize', {clientInfo:{name:'bigweeb_stress_sync', title:'BigWeeb Stress Index Sync', version:'1.0.0'}}),
      exited,
    ]);
    child.stdin.write(`${JSON.stringify({method:'initialized', params:{}})}\n`);
    return await Promise.race([request('account/rateLimits/read'), exited]);
  } finally {
    for (const waiter of pending.values()) waiter.reject(new Error('Codex App Server closed.'));
    pending.clear();
    lines.close();
    child.kill();
  }
}

async function main() {
  const codexPath = option('--codex-path') || process.env.CODEX_CLI_PATH || 'codex';
  const dryRun = process.argv.includes('--dry-run');
  await access(wrangler);

  const result = await readRateLimits(codexPath);
  const record = publicStressRecord(findWeeklyUsage(result));

  if (!dryRun) {
    await run(process.execPath, [wrangler, 'kv', 'key', 'put', KEY, JSON.stringify(record), '--binding', 'STRESS_INDEX', '--remote']);
  }

  const stressIndex = Math.round(record.usedPercent);
  console.log(`${dryRun ? 'Read' : 'Synced'} weekly Stress Index: ${stressIndex}/100 at ${record.updatedAt}`);
}

main().catch((error) => {
  console.error(`Stress Index sync failed: ${error.message}`);
  process.exitCode = 1;
});
