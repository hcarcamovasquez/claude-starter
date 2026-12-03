import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, realpathSync, statSync } from 'node:fs';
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
  for (const c of ['pnpm create vite app', 'npm init -y', 'npx --yes create-thing@latest app', 'cd app && bun create x', 'pnpm dlx create-thing']) {
    assert.ok(createsProject(c), c);
  }
  for (const c of ['git init', 'git -C app init -q', 'git status', 'pnpm install', 'npm test', 'echo "git init"', 'npx vitest run']) {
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
  // Activar el control de versiones no es construir.
  assert.equal(evaluate({ tool_name: 'Bash', tool_input: { command: 'git init' } }, config, { definitionHere: 'no-harness' }).decision, 'allow');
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
  // El registro solo, sin el resto del arnés, también cuenta.
  assert.equal(definitionStatus(folder('{ "status": "pending" }', false)).status, 'pending');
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
  assert.equal(guard({ tool_name: 'Bash', tool_input: { command: 'npm create vite@latest app' }, cwd: empty }).permissionDecision, 'ask');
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

// ---------- Los documentos de la definición ----------

import { checkNotes } from '../plugins/starter/scripts/notes.mjs';

function docs(files) {
  const dir = realpathSync(mkdtempSync(path.join(tmpdir(), 'docs-')));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    writeFileSync(path.join(dir, name), text);
  }
  return dir;
}
const head = (type, extra = '') => `---\ntype: ${type}\n${extra}created: 2026-12-03\naliases:\n  - T\ntags:\n  - x\n---\n\n# T\n\n`;
const reqs = (rows) => `${head('requirements')}| N. | Requerimiento | Origen | Versión |\n|----|----|----|----|\n${rows}\n`;

test('documentos: cada requerimiento dice su origen', () => {
  const good = checkNotes(docs({ 'knowledge/requirements.md': reqs('| R1 | Crear tickets | persona | primera |\n| R2 | Cobrar por asiento | propuesta | primera |\n| R3 | Avisar por correo | supuesto | primera |') }));
  assert.deepEqual(good.problems, []);
  assert.deepEqual([good.requirements, good.assumptions, good.proposals], [3, 1, 1]);
  const bad = checkNotes(docs({ 'knowledge/requirements.md': reqs('| R1 | Crear tickets |  | primera |\n| R2 | Otro | el documento | primera |') }));
  assert.equal(bad.problems.length, 2);
  assert.match(bad.problems[0], /"R1" no dice su origen/);
  assert.match(checkNotes(docs({ 'knowledge/requirements.md': head('requirements') })).problems[0], /falta la tabla/);
});

test('documentos: con registro de definición, una decisión dice quién la tomó', () => {
  const dir = docs({ 'knowledge/decisions/0001-x.md': head('decision', 'status: vigente\n') });
  assert.deepEqual(checkNotes(dir).problems, []); // proyectos anteriores: no se exige
  assert.match(checkNotes(dir, { status: 'pending' }).problems[0], /falta decided_by/);
  const ok = docs({ 'knowledge/decisions/0001-x.md': head('decision', 'status: vigente\ndecided_by: asistente\n') });
  assert.deepEqual(checkNotes(ok, { status: 'pending' }).problems, []);
  const wrong = docs({ 'knowledge/decisions/0001-x.md': head('decision', 'status: vigente\ndecided_by: nadie\n') });
  assert.match(checkNotes(wrong).problems[0], /decided_by debe ser/);
});

test('documentos: una incidencia en curso necesita su plan escrito', () => {
  const issue = (status, plan) => `${head('issue', `kind: requerimiento\nstatus: ${status}\npriority: alta\n`)}## Qué pasa\n\nAlgo.\n\n## Plan\n\n${plan}\n\n## Resultado\n`;
  const definition = { status: 'approved' };
  const req = { 'knowledge/requirements.md': reqs('| R1 | Algo | persona | primera |') };
  assert.match(checkNotes(docs({ ...req, 'issues/0001-a.md': issue('en curso', '') }), definition).problems[0], /no tiene plan escrito/);
  assert.match(checkNotes(docs({ ...req, 'issues/0001-a.md': issue('en curso', '{{Vacío hasta que se decida trabajar en ella.}}') }), definition).problems[0], /no tiene plan escrito/);
  assert.deepEqual(checkNotes(docs({ ...req, 'issues/0001-a.md': issue('abierta', '') }), definition).problems, []);
  assert.deepEqual(checkNotes(docs({ ...req, 'issues/0001-a.md': issue('en curso', '1. Hacer esto.') }), definition).problems, []);
  assert.deepEqual(checkNotes(docs({ 'issues/0001-a.md': issue('en curso', '') })).problems, []);
});

test('documentos: una definición aprobada sin requerimientos falla', () => {
  const dir = docs({ 'knowledge/idea.md': head('idea') });
  assert.match(checkNotes(dir, { status: 'approved' }).problems[0], /no hay requerimientos escritos/);
  assert.deepEqual(checkNotes(dir, { status: 'pending' }).problems, []);
});

test('documentos: las plantillas nuevas pasan la comprobación una vez completadas', async () => {
  const { readFileSync } = await import('node:fs');
  const T = path.join(SCRIPTS, '../shared/templates');
  const fill = (name) => readFileSync(path.join(T, name), 'utf8').replace(/\{\{AAAA-MM-DD\}\}/g, '2026-12-03').replace(/\{\{persona, propuesta o supuesto\}\}/, 'persona').replace(/\{\{[^}]*\}\}/g, 'x');
  const dir = docs({
    'knowledge/idea.md': head('idea'),
    'knowledge/requirements.md': fill('requirements.md'),
    'knowledge/open-decisions.md': fill('open-decisions.md'),
    'knowledge/commitments.md': fill('commitments.md'),
    'knowledge/external-tasks.md': fill('external-tasks.md'),
  });
  assert.deepEqual(checkNotes(dir, { status: 'approved' }).problems, []);
});

// ---------- Confirmaciones ----------

test('confirmaciones: mientras el arnés nace, sus propios archivos no preguntan', () => {
  const dir = folder(undefined, false);
  spawnSync('git', ['init', '-q'], { cwd: dir });
  const write = (file, content = '{}') => guard({ tool_name: 'Write', tool_input: { file_path: path.join(dir, file), content }, cwd: dir });
  // Recién nacidos: todavía no están en ningún punto de guardado.
  assert.equal(write('.claude/starter-guard.json'), null);
  writeFileSync(path.join(dir, '.claude/starter-guard.json'), '{}');
  writeFileSync(path.join(dir, '.claude/settings.json'), '{}');
  writeFileSync(path.join(dir, 'CLAUDE.md'), '# x');
  assert.equal(write('.claude/starter-guard.json'), null);
  assert.equal(write('.claude/settings.json'), null);
  assert.equal(guard({ tool_name: 'Bash', tool_input: { command: 'echo x >> CLAUDE.md' }, cwd: dir }), null);
  // El nivel Local nunca se guarda: siempre pregunta.
  assert.equal(write('.claude/starter-guard.local.json').permissionDecision, 'ask');
  // Después del primer punto de guardado, vuelve a preguntar.
  spawnSync('git', ['add', '-A'], { cwd: dir });
  spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', 'base'], { cwd: dir });
  assert.equal(write('.claude/starter-guard.json').permissionDecision, 'ask');
  assert.equal(write('.claude/settings.json').permissionDecision, 'ask');
  assert.equal(guard({ tool_name: 'Bash', tool_input: { command: 'echo x >> CLAUDE.md' }, cwd: dir }).permissionDecision, 'ask');
  // Un archivo del arnés nuevo, en un proyecto ya guardado, sigue naciendo.
  assert.equal(write('docs/rules.md', '# r'), null);
});

test('confirmaciones: sin control de versiones solo pasa lo que todavía no existe', () => {
  const dir = folder(undefined, false);
  const write = (file) => guard({ tool_name: 'Write', tool_input: { file_path: path.join(dir, file), content: '{}' }, cwd: dir });
  assert.equal(write('.claude/starter-guard.json'), null);
  writeFileSync(path.join(dir, '.claude/starter-guard.json'), '{}');
  assert.equal(write('.claude/starter-guard.json').permissionDecision, 'ask');
});

test('confirmaciones: el texto dice qué archivo es, para qué sirve y qué hacer si no se entiende', () => {
  const old = { exists: () => true, newborn: () => false };
  const settings = evaluate({ tool_name: 'Edit', tool_input: { file_path: '/p/.claude/settings.json' } }, config, old).reason;
  assert.match(settings, /\.claude\/settings\.json: los permisos/);
  assert.match(settings, /responde que no y pídele al asistente que te lo explique/);
  const claude = evaluate({ tool_name: 'Bash', tool_input: { command: 'echo x >> CLAUDE.md' } }, config, old).reason;
  assert.match(claude, /CLAUDE\.md: las instrucciones que el asistente lee al empezar/);
  const rm = evaluate({ tool_name: 'Bash', tool_input: { command: 'rm -rf build' } }, config, old).reason;
  assert.match(rm, /borra por completo build/);
  assert.match(rm, /no se puede recuperar/);
  const guardFile = evaluate({ tool_name: 'Write', tool_input: { file_path: '/p/.claude/starter-guard.json' } }, config, old).reason;
  assert.match(guardFile, /qué acciones piden confirmación/);
  // Un bloqueo no invita a responder que no: no hay pregunta.
  const secret = evaluate({ tool_name: 'Read', tool_input: { file_path: '/p/.env' } }, mergeConfig({ secretFiles: ['.env'] }).config, old);
  assert.equal(secret.decision, 'deny');
  assert.doesNotMatch(secret.reason, /responde que no/);
});

test('definición: aprobar desde un comando también pide confirmación', () => {
  const dir = folder('{ "status": "pending" }');
  const bash = (command, cwd = dir) => guard({ tool_name: 'Bash', tool_input: { command }, cwd });
  // Así se saltó la confirmación en la primera prueba real.
  const printf = bash(`printf '{ "status": "approved", "depth": "completa" }' > .claude/starter-definition.json && cat .claude/starter-definition.json`);
  assert.equal(printf.permissionDecision, 'ask');
  assert.match(printf.permissionDecisionReason, /Aprobar la definición del proyecto/);
  assert.equal(bash(`sed -i '' 's/pending/approved/' .claude/starter-definition.json`).permissionDecision, 'ask');
  assert.equal(bash('cp /tmp/otro.json .claude/starter-definition.json').permissionDecision, 'ask');
  assert.equal(bash(`cd ${dir} && echo '{"status":"approved"}' | tee .claude/starter-definition.json`).permissionDecision, 'ask');
  // Leerlo no pregunta, y crearlo en pendiente tampoco.
  assert.equal(bash('cat .claude/starter-definition.json'), null);
  const fresh = folder(undefined);
  assert.equal(bash('cp /plantillas/starter-definition.json .claude/starter-definition.json', fresh), null);
  assert.equal(bash('cp /plantillas/starter-definition.json .claude/', fresh), null);
  assert.equal(bash(`echo '{"status":"approved"}' > .claude/starter-definition.json`, fresh).permissionDecision, 'ask');
});

test('confirmaciones: al borrar se dice en qué carpeta, siguiendo los cd del comando', () => {
  const old = { exists: () => true, newborn: () => false };
  const reason = (command) => evaluate({ tool_name: 'Bash', tool_input: { command } }, config, old).reason;
  assert.match(reason('cd /p/atenda-2 && set -e\ncd apps/web\nrm -rf src/assets README.md'), /borra por completo src\/assets, README\.md \(dentro de \/p\/atenda-2\/apps\/web\)/);
  assert.doesNotMatch(reason('rm -rf build'), /dentro de/);
});

test('confirmaciones: borrar lo que no tiene nada que perder no pregunta', () => {
  const dir = folder(undefined);
  spawnSync('git', ['init', '-q'], { cwd: dir });
  writeFileSync(path.join(dir, '.gitignore'), 'node_modules\ndist\n');
  for (const f of ['node_modules/x/y.js', 'dist/a.js', 'apps/web/src/assets/logo.svg', 'apps/web/README.md', 'docs/knowledge/idea.md', 'src/saved.ts']) {
    mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    writeFileSync(path.join(dir, f), 'x');
  }
  spawnSync('git', ['add', 'src/saved.ts', '.gitignore'], { cwd: dir });
  spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', 'base'], { cwd: dir });
  const rm = (command) => guard({ tool_name: 'Bash', tool_input: { command }, cwd: dir });
  // Ignorado por el control de versiones: se vuelve a generar.
  assert.equal(rm('rm -rf node_modules dist'), null);
  // No existe.
  assert.equal(rm('rm -rf nada'), null);
  // Recién generado y nunca guardado, siguiendo el cd del comando.
  assert.equal(rm('cd apps/web && rm -rf src/assets README.md'), null);
  // Guardado y sin cambios pendientes: se recupera del punto de guardado.
  assert.equal(rm('rm -rf src'), null);
  assert.equal(rm('rm -rf node_modules src'), null);
  // Guardado, pero con cambios que todavía no se guardan: eso sí se pierde.
  writeFileSync(path.join(dir, 'src/saved.ts'), 'cambio sin guardar');
  assert.equal(rm('rm -rf src').permissionDecision, 'ask');
  // Una carpeta guardada con un archivo nuevo adentro, antiguo o no, también.
  writeFileSync(path.join(dir, 'src/nuevo.ts'), 'x');
  assert.equal(rm('rm -rf src').permissionDecision, 'ask');
  // Los documentos y el arnés siguen preguntando siempre.
  assert.equal(rm('rm -rf docs').permissionDecision, 'ask');
  assert.equal(rm('rm -rf docs/knowledge').permissionDecision, 'ask');
  assert.equal(rm('rm -rf .claude').permissionDecision, 'ask');
  assert.equal(rm('rm -rf apps/*').permissionDecision, 'ask');
  assert.equal(rm('rm -rf .').permissionDecision, 'ask');
  assert.equal(rm('rm -rf ..').permissionDecision, 'ask');
  assert.equal(rm('rm -rf ~/').permissionDecision, 'deny');
  // Algo antiguo que nunca se guardó sí es trabajo que se puede perder.
  const old = path.join(dir, 'apps/web/README.md');
  const past = new Date(Date.now() - 3 * 60 * 60 * 1000);
  spawnSync('touch', ['-t', `${past.getFullYear()}${String(past.getMonth() + 1).padStart(2, '0')}${String(past.getDate()).padStart(2, '0')}${String(past.getHours()).padStart(2, '0')}${String(past.getMinutes()).padStart(2, '0')}`, old]);
  const { birthtimeMs } = statSync(old);
  if (Date.now() - birthtimeMs > 30 * 60 * 1000) assert.equal(rm('rm -rf apps/web/README.md').permissionDecision, 'ask');
});

test('confirmaciones: sin control de versiones, borrar algo que existe siempre pregunta', () => {
  const dir = folder(undefined);
  mkdirSync(path.join(dir, 'build'));
  assert.equal(guard({ tool_name: 'Bash', tool_input: { command: 'rm -rf build' }, cwd: dir }).permissionDecision, 'ask');
  assert.equal(guard({ tool_name: 'Bash', tool_input: { command: 'rm -rf nada' }, cwd: dir }), null);
});
