import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkStructure, rootEntries } from '../plugins/starter/scripts/structure-check.mjs';

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../plugins/starter/scripts/structure-check.mjs');

function project(files, guard) {
  const dir = realpathSync(mkdtempSync(path.join(tmpdir(), 'str-')));
  for (const name of files) {
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    writeFileSync(path.join(dir, name), 'x');
  }
  if (guard) {
    mkdirSync(path.join(dir, '.claude'), { recursive: true });
    writeFileSync(path.join(dir, '.claude/starter-guard.json'), JSON.stringify(guard));
  }
  return dir;
}
const run = (dir) => spawnSync('node', [SCRIPT, dir], { encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: '' } });

test('estructura: señala lo que está en la raíz fuera de la lista aprobada', () => {
  const allowed = ['apps', 'packages/', 'docs', 'package.json', 'tsconfig*.json', '.gitignore'];
  assert.deepEqual(checkStructure(['apps', 'packages', 'docs', 'package.json', 'tsconfig.json', 'tsconfig.app.json', '.gitignore'], allowed), []);
  assert.deepEqual(checkStructure(['apps', 'migrations', 'src', 'worker', 'package.json.bak'], allowed), ['migrations', 'src', 'worker', 'package.json.bak']);
  assert.deepEqual(checkStructure(['cualquier', 'cosa'], []), []); // sin lista no se revisa
});

test('estructura: no cuenta lo que el control de versiones ignora', () => {
  const dir = project(['apps/web/index.html', 'node_modules/x/y.js', 'dist/a.js', '.gitignore', '.env']);
  writeFileSync(path.join(dir, '.gitignore'), 'node_modules\ndist\n.env\n');
  spawnSync('git', ['init', '-q'], { cwd: dir });
  assert.deepEqual(rootEntries(dir), ['.gitignore', 'apps']);
  // Sin control de versiones se ve todo lo que hay.
  assert.deepEqual(rootEntries(project(['a/b.txt', 'c.txt'])), ['a', 'c.txt']);
});

test('estructura: el programa falla con lo suelto en la raíz y pasa cuando está ordenado', () => {
  const guard = { rootEntries: ['apps', 'packages', 'docs', '.claude', 'package.json'] };
  const messy = run(project(['apps/web/a.ts', 'migrations/0001.sql', 'worker/index.ts', 'package.json'], guard));
  assert.equal(messy.status, 1);
  assert.match(messy.stdout, /2 elemento\(s\) fuera de la estructura aprobada/);
  assert.match(messy.stdout, /- migrations/);
  assert.match(messy.stdout, /- worker/);
  const tidy = run(project(['apps/api/migrations/directory/0001.sql', 'apps/web/a.ts', 'package.json'], guard));
  assert.equal(tidy.status, 0);
  const undeclared = run(project(['src/a.ts'], {}));
  assert.equal(undeclared.status, 0);
  assert.match(undeclared.stdout, /no declaró su estructura/);
});

test('project-scan: junta los hechos del proyecto y avisa los secretos sin ignorar', async () => {
  const { scan } = await import('../plugins/starter/scripts/project-scan.mjs');
  const dir = project(['src/app.js', 'package.json', 'README.md', '.env', '.env.example', 'CLAUDE.md']);
  writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ scripts: { test: 'node --test' } }));
  spawnSync('git', ['init', '-q'], { cwd: dir });
  const r = scan(dir);
  assert.deepEqual(r.configuracion, ['package.json']);
  assert.deepEqual(r.scripts, { test: 'node --test' });
  assert.deepEqual(r.claudeCode, ['CLAUDE.md']);
  assert.deepEqual(r.secretosSinIgnorar, ['.env']);
  assert.equal(r.controlDeVersiones.remoto, 'ninguno');
  writeFileSync(path.join(dir, '.gitignore'), '.env\n');
  assert.deepEqual(scan(dir).secretosSinIgnorar, []);
  assert.equal(scan(project(['a.txt'])).controlDeVersiones, 'no hay');
});
