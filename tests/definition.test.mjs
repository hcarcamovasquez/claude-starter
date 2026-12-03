import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { evaluate, mergeConfig, isBuildPath, createsProject } from '../plugins/starter/scripts/guard-rules.mjs';
import { definitionStatus } from '../plugins/starter/scripts/config-file.mjs';

const SCRIPTS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../plugins/starter/scripts');
const { config } = mergeConfig();

function folder(definition, harness = true) {
  const dir = realpathSync(mkdtempSync(path.join(tmpdir(), 'def-')));
  mkdirSync(path.join(dir, '.claude'), { recursive: true });
  if (harness) writeFileSync(path.join(dir, '.claude/starter-guard.json'), '{}');
  if (definition !== undefined) writeFileSync(path.join(dir, '.claude/starter-definition.json'), definition);
  return dir;
}

function guard(input) {
  const result = spawnSync('node', [path.join(SCRIPTS, 'guard.mjs')], {
    input: JSON.stringify(input),
    encoding: 'utf8',
    env: { ...process.env, CLAUDE_PROJECT_DIR: '' },
  });
  return result.stdout ? JSON.parse(result.stdout).hookSpecificOutput : null;
}

test('definición: qué cuenta como construir', () => {
  for (const p of ['src/app.ts', 'package.json', 'apps/web/index.html', 'migrations/0001.sql', 'wrangler.jsonc']) {
    assert.equal(isBuildPath(p), true, p);
  }
  for (const p of ['docs/knowledge/idea.md', '.claude/settings.json', 'README.md', 'CLAUDE.md', '.gitignore', 'LICENSE', 'notas.txt', '../otro/x.ts']) {
    assert.equal(isBuildPath(p), false, p);
  }
});

test('definición: reconoce los comandos que crean un proyecto', () => {
  for (const c of ['git init', 'git -C app init -q', 'pnpm create vite app', 'npm init -y', 'npx --yes create-thing@latest app', 'cd app && bun create x', 'pnpm dlx create-thing']) {
    assert.ok(createsProject(c), c);
  }
  for (const c of ['git status', 'pnpm install', 'npm test', 'echo "git init"', 'npx vitest run']) {
    assert.equal(createsProject(c), null, c);
  }
  const own = mergeConfig({ buildCommands: ['^cargo\\s+new'] }).config;
  assert.ok(createsProject('cargo new app', own));
});

test('definición: con la definición pendiente, escribir código pide confirmación y dice qué archivo', () => {
  const pending = { definitionFor: () => ({ status: 'pending', relative: 'src/app.ts' }) };
  const result = evaluate({ tool_name: 'Write', tool_input: { file_path: '/p/src/app.ts', content: 'x' } }, config, pending);
  assert.equal(result.decision, 'ask');
  assert.equal(result.rule, 'definition');
  assert.match(result.reason, /src\/app\.ts/);
  assert.match(result.reason, /todavía no está aprobada/);
  const docs = { definitionFor: () => ({ status: 'pending', relative: 'docs/knowledge/idea.md' }) };
  assert.equal(evaluate({ tool_name: 'Write', tool_input: { file_path: '/p/docs/knowledge/idea.md' } }, config, docs).decision, 'allow');
});

test('definición: aprobada, sin registro o sin arnés, escribir código no pregunta', () => {
  for (const status of ['approved', 'none', 'no-harness']) {
    const context = { definitionFor: () => ({ status, relative: 'src/app.ts' }) };
    assert.equal(evaluate({ tool_name: 'Edit', tool_input: { file_path: '/p/src/app.ts' } }, config, context).decision, 'allow', status);
  }
});

test('definición: crear un proyecto pide confirmación si está pendiente o si la carpeta no tiene arnés', () => {
  const run = (definitionHere) => evaluate({ tool_name: 'Bash', tool_input: { command: 'pnpm create vite app' } }, config, { definitionHere });
  assert.equal(run('pending').decision, 'ask');
  assert.match(run('no-harness').reason, /todavía no se ha definido qué se va a construir/);
  assert.equal(run('approved').decision, 'allow');
  assert.equal(run('none').decision, 'allow');
});

test('definición: registrar la aprobación siempre pide confirmación a la persona', () => {
  const file = '/p/.claude/starter-definition.json';
  const approve = evaluate({ tool_name: 'Write', tool_input: { file_path: file, content: '{ "status": "approved", "depth": "esencial" }' } }, config, {});
  assert.equal(approve.decision, 'ask');
  assert.match(approve.reason, /Aprobar la definición del proyecto/);
  assert.match(approve.reason, /profundidad: esencial/);
  const edit = evaluate({ tool_name: 'Edit', tool_input: { file_path: file, old_string: '"pending"', new_string: '"status": "approved"' } }, config, {});
  assert.equal(edit.decision, 'ask');
  const pending = evaluate({ tool_name: 'Write', tool_input: { file_path: file, content: '{ "status": "pending" }' } }, config, {});
  assert.equal(pending.decision, 'allow');
});

test('definición: la protección se puede apagar o volver bloqueo', () => {
  const context = { definitionFor: () => ({ status: 'pending', relative: 'src/app.ts' }) };
  const input = { tool_name: 'Write', tool_input: { file_path: '/p/src/app.ts' } };
  assert.equal(evaluate(input, mergeConfig({ rules: { definition: 'allow' } }).config, context).decision, 'allow');
  assert.equal(evaluate(input, mergeConfig({ rules: { definition: 'deny' } }).config, context).decision, 'deny');
});

test('definición: el estado se lee del proyecto al que pertenece la carpeta', () => {
  assert.equal(definitionStatus(folder('{ "status": "pending" }')).status, 'pending');
  assert.equal(definitionStatus(folder('{ "status": "approved", "depth": "rapida" }')).status, 'approved');
  assert.equal(definitionStatus(folder(undefined)).status, 'none');
  assert.equal(definitionStatus(folder(undefined, false)).status, 'no-harness');
  assert.equal(definitionStatus(folder('esto no es json')).status, 'pending');
  const dir = folder('{ "status": "pending" }');
  mkdirSync(path.join(dir, 'apps/web/src'), { recursive: true });
  assert.deepEqual(definitionStatus(path.join(dir, 'apps/web/src')), { status: 'pending', root: dir });
});

test('definición: el programa completo pregunta en un proyecto pendiente y no en uno aprobado', () => {
  const pending = folder('{ "status": "pending" }');
  const asked = guard({ tool_name: 'Write', tool_input: { file_path: path.join(pending, 'apps/web/src/main.ts'), content: 'x' }, cwd: pending });
  assert.equal(asked.permissionDecision, 'ask');
  assert.match(asked.permissionDecisionReason, /apps\/web\/src\/main\.ts/);
  assert.equal(guard({ tool_name: 'Write', tool_input: { file_path: path.join(pending, 'docs/idea.md'), content: 'x' }, cwd: pending }), null);
  const approved = folder('{ "status": "approved", "depth": "completa", "date": "2026-12-03" }');
  assert.equal(guard({ tool_name: 'Write', tool_input: { file_path: path.join(approved, 'src/main.ts'), content: 'x' }, cwd: approved }), null);
  // Una carpeta nueva, sin arnés: crear el proyecto pregunta; un comando cualquiera no.
  const empty = folder(undefined, false);
  assert.equal(guard({ tool_name: 'Bash', tool_input: { command: 'git init' }, cwd: empty }).permissionDecision, 'ask');
  assert.equal(guard({ tool_name: 'Bash', tool_input: { command: 'ls' }, cwd: empty }), null);
});

test('definición: al iniciar la sesión se recuerda definir antes de construir', () => {
  const start = (dir) =>
    JSON.parse(
      spawnSync('node', [path.join(SCRIPTS, 'session-start.mjs')], {
        input: JSON.stringify({ cwd: dir, source: 'startup' }),
        encoding: 'utf8',
        env: { ...process.env, CLAUDE_PROJECT_DIR: '' },
      }).stdout,
    ).hookSpecificOutput.additionalContext;
  assert.match(start(folder('{ "status": "pending" }')), /todavía no tiene su definición aprobada/);
  assert.doesNotMatch(start(folder('{ "status": "approved" }')), /Antes de construir se define/);
  assert.doesNotMatch(start(folder(undefined)), /Antes de construir se define/);
  const empty = start(folder(undefined, false));
  assert.match(empty, /Antes de construir se define/);
  assert.match(empty, /es una propuesta, no una decisión/);
  assert.ok(start(folder('{ "status": "pending" }')).length < 10000);
});
