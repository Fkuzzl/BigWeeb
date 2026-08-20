import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';

const installer = await readFile(new URL('../scripts/install-stress-task.ps1', import.meta.url), 'utf8');
const launcher = await readFile(new URL('../scripts/run-stress-sync-hidden.vbs', import.meta.url), 'utf8');
const runner = await readFile(new URL('../scripts/run-stress-sync.ps1', import.meta.url), 'utf8');

test('scheduled task runs from a private updater copy with pinned executables', () => {
  assert.match(installer, /LOCALAPPDATA/);
  assert.match(installer, /Protect-TaskDirectory -Path \$updaterRoot/);
  assert.match(installer, /-WorkingDirectory \$updaterRoot/);
  assert.match(installer, /Refusing to replace a reparse-point updater directory/);
  assert.match(launcher, /WScript\.Arguments\.Count <> 3/);
  assert.match(launcher, /powerShellPath/);
  assert.match(launcher, /nodePath/);
  assert.match(runner, /\[Parameter\(Mandatory\)\][\s\S]*\[string\]\$NodePath/);
});

test('native stderr is captured without bypassing bounded retries', () => {
  assert.match(runner, /\$ErrorActionPreference = 'Continue'/);
  assert.match(runner, /\$attemptExitCode = \$LASTEXITCODE/);
  assert.match(runner, /for \(\$attempt = 1; \$attempt -le \$maxAttempts; \$attempt\+\+\)/);
});
