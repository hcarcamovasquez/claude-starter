import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { installedGuides, missingGuideChecks, installedPluginDir } from '../plugins/starter/scripts/guides.mjs';

const SCRIPTS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../plugins/starter/scripts');

function project(files) {
  const dir = realpathSync(mkdtempSync(path.join(tmpdir(), 'gd-')));
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    writeFileSync(path.join(dir, name), typeof content === 'string' ? content : JSON.stringify(content));
  }
  return dir;
}
const names = (list) => list.map((g) => g.name).sort();

test('guías: encuentra las del catálogo que dicen cuándo aplican', () => {
  assert.deepEqual(names(installedGuides()), ['cloudflare-guide', 'monorepo-guide']);
});

test('guías: una guía aplica solo si el proyecto ya usa esa tecnología', () => {
  assert.deepEqual(names(missingGuideChecks(project({ 'index.html': '' }), [])), []);
  assert.deepEqual(names(missingGuideChecks(project({ 'apps/api/wrangler.jsonc': '{}' , 'apps/api/x.ts': '' }), [])), ['cloudflare-guide', 'monorepo-guide']);
  assert.deepEqual(names(missingGuideChecks(project({ 'wrangler.toml': '' }), [])), ['cloudflare-guide']);
  // Lo que está en dependencias no cuenta.
  assert.deepEqual(names(missingGuideChecks(project({ 'node_modules/x/wrangler.json': '{}' }), [])), []);
});

test('guías: no avisa si la comprobación ya está registrada o la guía se dejó de lado', () => {
  const dir = project({ 'wrangler.jsonc': '{}', 'pnpm-workspace.yaml': '' });
  const checks = [{ name: 'Cloudflare', command: 'node "{{plugin:cloudflare-guide}}/scripts/config-check.mjs"' }];
  assert.deepEqual(names(missingGuideChecks(dir, checks)), ['monorepo-guide']);
  assert.deepEqual(names(missingGuideChecks(dir, checks, ['monorepo-guide'])), []);
});

test('guías: al correr las comprobaciones se avisa de la guía que falta, sin fallar', () => {
  const guard = (extra) => ({ checks: [{ name: 'Nada', command: 'node -e ""' }], ...extra });
  const run = (dir) => spawnSync('node', [path.join(SCRIPTS, 'run-checks.mjs'), dir], { encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: '' } });
  const missing = run(project({ 'apps/api/wrangler.jsonc': '{}', '.claude/starter-guard.json': guard({}) }));
  assert.equal(missing.status, 0);
  assert.match(missing.stdout, /usa Cloudflare y la guía cloudflare-guide está instalada, pero su comprobación no está registrada/);
  assert.match(missing.stdout, /guía monorepo-guide/);
  const ignored = run(project({ 'apps/api/wrangler.jsonc': '{}', '.claude/starter-guard.json': guard({ ignoredGuides: ['cloudflare-guide', 'monorepo-guide'] }) }));
  assert.doesNotMatch(ignored.stdout, /Aviso/);
  const plain = run(project({ 'index.html': '', '.claude/starter-guard.json': guard({}) }));
  assert.doesNotMatch(plain.stdout, /Aviso/);
});

test('guías: al iniciar la sesión, una guía sin preparar es un pendiente hasta prepararla o descartarla', () => {
  const start = (dir) =>
    spawnSync('node', [path.join(SCRIPTS, 'session-start.mjs')], { input: JSON.stringify({ cwd: dir }), encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: '' } }).stdout;
  const guard = (extra) => ({ checks: [], ...extra });
  const pending = start(project({ 'apps/api/wrangler.jsonc': '{}', '.claude/starter-guard.json': guard({}) }));
  assert.match(pending, /PENDIENTE DE GUÍAS/);
  assert.match(pending, /cloudflare-guide \(el proyecto usa Cloudflare\)/);
  const ready = start(project({ 'wrangler.jsonc': '{}', '.claude/starter-guard.json': guard({ checks: [{ name: 'CF', command: 'node "{{plugin:cloudflare-guide}}/scripts/config-check.mjs"' }] }) }));
  assert.doesNotMatch(ready, /PENDIENTE DE GUÍAS/);
  const ignored = start(project({ 'wrangler.jsonc': '{}', '.claude/starter-guard.json': guard({ ignoredGuides: ['cloudflare-guide'] }) }));
  assert.doesNotMatch(ignored, /PENDIENTE DE GUÍAS/);
  assert.doesNotMatch(start(project({ 'index.html': '', '.claude/starter-guard.json': guard({}) })), /PENDIENTE DE GUÍAS/);
});

test('guías: de un plugin instalado se usa la versión en uso, no la más reciente por fecha', () => {
  const base = project({
    'plugins/cache/m/starter/bbb/.claude-plugin/plugin.json': {},
    'plugins/cache/m/guia/aaa/.claude-plugin/plugin.json': {},
    'plugins/cache/m/guia/bbb/.claude-plugin/plugin.json': {},
    'plugins/cache/m/guia/ccc/.claude-plugin/plugin.json': {},
  });
  const cache = path.join(base, 'plugins/cache/m');
  const starter = path.join(cache, 'starter/bbb');
  // Sin registro: la misma versión que el arnés, aunque otra carpeta sea más nueva.
  assert.equal(installedPluginDir('guia', starter), path.join(cache, 'guia/bbb'));
  // Con registro: manda lo que dice Claude Code.
  writeFileSync(path.join(base, 'plugins/installed_plugins.json'), JSON.stringify({ plugins: { 'guia@m': [{ installPath: path.join(cache, 'guia/aaa') }] } }));
  assert.equal(installedPluginDir('guia', starter), path.join(cache, 'guia/aaa'));
  assert.equal(installedPluginDir('otra', starter), null);
});
