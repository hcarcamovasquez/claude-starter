import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { evaluate, mergeConfig, isSecretPath, DEFAULT_CONFIG } from '../plugins/starter/scripts/guard-rules.mjs';

const GUARD = path.join(path.dirname(fileURLToPath(import.meta.url)), '../plugins/starter/scripts/guard.mjs');

const bash = (command, config, context) =>
  evaluate({ tool_name: 'Bash', tool_input: { command } }, config, context);
const file = (tool, file_path, config) => evaluate({ tool_name: tool, tool_input: { file_path } }, config);

function expectAll(cases, decision, rule) {
  for (const command of cases) {
    const result = bash(command);
    assert.equal(result.decision, decision, `"${command}" debería dar ${decision}`);
    if (rule) assert.equal(result.rule, rule, `"${command}" debería ser la regla ${rule}`);
  }
}

test('deja pasar el trabajo normal', () => {
  expectAll(
    [
      'npm test',
      'git status',
      'git add src/app.js',
      'git commit -m "deploy listo"',
      'ls -la',
      'rm notas.txt',
      'cat README.md',
      'grep -r deploy docs/',
      'cat docs/deploy.md',
      'node --env-file=.env server.js',
      'cp .env.example .env',
      'cat .env.example',
      'git checkout main',
      'git restore --staged archivo.txt',
      'git branch -d rama-vieja',
      'ls .env',
    ],
    'allow',
  );
});

test('pide confirmación antes de perder datos o trabajo', () => {
  expectAll(
    [
      'rm -rf node_modules',
      'rm -r carpeta',
      'sudo rm -rf build',
      'git reset --hard HEAD~1',
      'git clean -fd',
      'git checkout -- .',
      'git restore src/app.js',
      'git branch -D rama',
      'git stash clear',
      'find . -name "*.log" -delete',
      'psql -c "DROP TABLE users"',
      'Remove-Item -Recurse carpeta',
      'cd app && rm -rf dist',
      'echo "$(rm -rf dist)"',
    ],
    'ask',
    'data-loss',
  );
});

test('bloquea borrar todo el equipo o la carpeta personal', () => {
  expectAll(['rm -rf /', 'rm -rf ~', 'rm -rf $HOME', 'sudo rm -rf /*'], 'deny', 'data-loss');
});

test('pide confirmación antes de publicar', () => {
  expectAll(
    [
      'git push',
      'git push origin main',
      'git -C . push',
      'npm publish',
      'npm run deploy',
      'pnpm deploy:prod',
      'gh release create v1.0.0',
      'gh pr merge 12',
      'npm test && git push',
    ],
    'ask',
    'publish',
  );
});

test('subir con fuerza se trata como pérdida de datos', () => {
  expectAll(['git push --force', 'git push -f origin main', 'git push --force-with-lease'], 'ask', 'data-loss');
});

test('bloquea leer o copiar secretos desde la terminal', () => {
  expectAll(
    [
      'cat .env',
      'head -n 5 .env.production',
      'grep KEY .env',
      'source .env',
      'cat config/server.pem',
      'cat ~/.ssh/id_rsa',
      'cp .env /tmp/copia.txt',
      'sort < .env',
      'git add .env',
      'git diff .env',
      'echo "$(cat .env)"',
      'ls && cat .env',
      'Get-Content .env',
    ],
    'deny',
    'secrets',
  );
});

test('bloquea leer o escribir secretos con las herramientas de archivos', () => {
  assert.equal(file('Read', '/proyecto/.env').decision, 'deny');
  assert.equal(file('Edit', '/proyecto/.env.local').decision, 'deny');
  assert.equal(file('Write', 'C:\\proyecto\\.env').decision, 'deny');
  assert.equal(file('Read', '/proyecto/.env.example').decision, 'allow');
  assert.equal(file('Read', '/proyecto/src/app.js').decision, 'allow');
  const grep = evaluate({ tool_name: 'Grep', tool_input: { pattern: 'KEY', path: '.env' } });
  assert.equal(grep.decision, 'deny');
});

test('bloquea agregar todo a git si hay secretos sin ignorar', () => {
  const context = { pendingFiles: ['src/app.js', '.env'] };
  assert.equal(bash('git add -A', undefined, context).decision, 'deny');
  assert.equal(bash('git add .', undefined, context).decision, 'deny');
  assert.equal(bash('git commit -am "cambios"', undefined, context).decision, 'deny');
  assert.equal(bash('git add -A', undefined, { pendingFiles: ['src/app.js'] }).decision, 'allow');
});

test('cambiar la configuración del guard pide confirmación', () => {
  assert.equal(file('Edit', '/proyecto/.claude/starter-guard.json').rule, 'guard-config');
  assert.equal(file('Write', '/proyecto/.claude/starter-guard.json').decision, 'ask');
  assert.equal(file('Read', '/proyecto/.claude/starter-guard.json').decision, 'allow');
  assert.equal(bash('rm .claude/starter-guard.json').rule, 'guard-config');
  assert.equal(bash('cat .claude/starter-guard.json').decision, 'allow');
});

test('el proyecto puede cambiar el nivel de cada regla', () => {
  const { config } = mergeConfig({ rules: { publish: 'deny', 'data-loss': 'allow' } });
  assert.equal(bash('git push', config).decision, 'deny');
  assert.equal(bash('rm -rf dist', config).decision, 'allow');
  // Borrar todo el equipo sigue bloqueado aunque la regla esté apagada.
  assert.equal(bash('rm -rf /', config).decision, 'deny');
});

test('el proyecto puede agregar reglas propias', () => {
  const { config } = mergeConfig({
    spendCommands: ['^nube crear-servidor'],
    publishCommands: ['^make salida'],
    secretFiles: ['config/claves.json'],
    notSecretFiles: ['.env.public'],
  });
  assert.equal(bash('nube crear-servidor grande', config).rule, 'spend');
  assert.equal(bash('make salida', config).rule, 'publish');
  assert.equal(bash('cat config/claves.json', config).decision, 'deny');
  assert.equal(bash('cat .env.public', config).decision, 'allow');
});

test('la configuración con errores no rompe el guard', () => {
  const { config, warnings } = mergeConfig({
    rules: { publish: 'quizas', inventada: 'ask' },
    spendCommands: ['(sin cerrar'],
    secretFiles: 'no es lista',
  });
  assert.equal(warnings.length, 4);
  assert.deepEqual(config.rules, DEFAULT_CONFIG.rules);
  assert.equal(mergeConfig('texto').warnings.length, 1);
});

test('reconoce los archivos de secretos', () => {
  for (const p of ['.env', '.env.local', 'app/.env.production', 'clave.pem', 'server.key', 'id_ed25519']) {
    assert.equal(isSecretPath(p), true, p);
  }
  for (const p of ['.env.example', '.env.sample', 'README.md', 'environment.ts', 'id_rsa.pub', 'keyboard.js']) {
    assert.equal(isSecretPath(p), false, p);
  }
});

// ---------- El programa completo ----------

function runGuard(input, env = {}) {
  const result = spawnSync('node', [GUARD], {
    input: typeof input === 'string' ? input : JSON.stringify(input),
    encoding: 'utf8',
    env: { ...process.env, CLAUDE_PROJECT_DIR: '', ...env },
  });
  return { ...result, json: result.stdout ? JSON.parse(result.stdout) : null };
}

test('el programa no responde nada cuando no hay objeción', () => {
  const result = runGuard({ tool_name: 'Bash', tool_input: { command: 'npm test' }, cwd: tmpdir() });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, '');
});

test('el programa responde en el formato de Claude Code', () => {
  const result = runGuard({ tool_name: 'Bash', tool_input: { command: 'cat .env' }, cwd: tmpdir() });
  assert.equal(result.status, 0);
  assert.equal(result.json.hookSpecificOutput.hookEventName, 'PreToolUse');
  assert.equal(result.json.hookSpecificOutput.permissionDecision, 'deny');
  assert.match(result.json.hookSpecificOutput.permissionDecisionReason, /Exponer contraseñas/);
});

test('el programa lee la configuración del proyecto', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'guard-'));
  mkdirSync(path.join(dir, '.claude'));
  writeFileSync(path.join(dir, '.claude/starter-guard.json'), JSON.stringify({ rules: { publish: 'deny' } }));
  const result = runGuard({ tool_name: 'Bash', tool_input: { command: 'git push' }, cwd: dir });
  assert.equal(result.json.hookSpecificOutput.permissionDecision, 'deny');
});

test('si la configuración está rota usa las protecciones por defecto', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'guard-'));
  mkdirSync(path.join(dir, '.claude'));
  writeFileSync(path.join(dir, '.claude/starter-guard.json'), '{ roto');
  const result = runGuard({ tool_name: 'Bash', tool_input: { command: 'git push' }, cwd: dir });
  assert.equal(result.json.hookSpecificOutput.permissionDecision, 'ask');
  assert.match(result.stderr, /protecciones por defecto/);
});

test('si el guard falla pide confirmación en vez de dejar pasar', () => {
  const result = runGuard('esto no es json');
  assert.equal(result.status, 0);
  assert.equal(result.json.hookSpecificOutput.permissionDecision, 'ask');
});

test('detecta secretos sin ignorar en un repositorio real', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'guard-'));
  spawnSync('git', ['init', '-q'], { cwd: dir });
  writeFileSync(path.join(dir, '.env'), 'CLAVE=valor');
  writeFileSync(path.join(dir, 'app.js'), '');
  const input = { tool_name: 'Bash', tool_input: { command: 'git add -A' }, cwd: dir };
  assert.equal(runGuard(input).json.hookSpecificOutput.permissionDecision, 'deny');
  writeFileSync(path.join(dir, '.gitignore'), '.env\n');
  assert.equal(runGuard(input).stdout, '');
});

// ---------- Archivos del arnés ----------

test('cambiar un archivo del arnés que ya existe pide confirmación', () => {
  const edit = (file_path, exists) =>
    evaluate({ tool_name: 'Edit', tool_input: { file_path } }, undefined, { exists: () => exists });
  for (const p of ['/p/CLAUDE.md', '/p/AGENTS.md', '/p/.claude/settings.json', '/p/.claude/rules/estilo.md', '/p/docs/rules.md']) {
    assert.equal(edit(p, true).rule, 'harness-files', p);
    assert.equal(edit(p, true).decision, 'ask', p);
  }
  // Crear uno nuevo no pide confirmación.
  assert.equal(edit('/p/CLAUDE.md', false).decision, 'allow');
  // Leerlos nunca pide confirmación.
  assert.equal(file('Read', '/p/CLAUDE.md').decision, 'allow');
  // Los ajustes personales no son del arnés compartido.
  assert.equal(edit('/p/.claude/settings.local.json', true).decision, 'allow');
  assert.equal(edit('/p/src/app.js', true).decision, 'allow');
});

test('cambiar archivos del arnés desde la terminal pide confirmación', () => {
  expectAll(
    ['rm CLAUDE.md', 'sed -i "" "s/a/b/" CLAUDE.md', 'echo "regla" >> CLAUDE.md', 'mv otro.md .claude/rules/nuevo.md', 'echo x > docs/rules.md'],
    'ask',
    'harness-files',
  );
  expectAll(['cat CLAUDE.md', 'grep regla docs/rules.md', 'git add CLAUDE.md'], 'allow');
  assert.equal(bash('echo "{}" > .claude/starter-guard.json').rule, 'guard-config');
});

test('el proyecto puede proteger más archivos', () => {
  const { config } = mergeConfig({ protectedFiles: ['tools/checks/**'] });
  const result = evaluate({ tool_name: 'Edit', tool_input: { file_path: 'tools/checks/textos.mjs' } }, config, { exists: () => true });
  assert.equal(result.rule, 'harness-files');
});

// ---------- Comprobaciones ----------

test('guardar pide confirmación si las comprobaciones no pasaron', () => {
  const { config } = mergeConfig({ checks: [{ name: 'Pruebas', command: 'true' }] });
  const commit = (state) => bash('git commit -m "avance"', config, { checksState: state });
  assert.equal(commit({ status: 'passed' }).decision, 'allow');
  assert.equal(commit({ status: 'failed', failed: ['Pruebas'] }).rule, 'checks');
  assert.match(commit({ status: 'failed', failed: ['Pruebas'] }).reason, /Pruebas/);
  assert.equal(commit({ status: 'stale' }).decision, 'ask');
  assert.equal(commit({ status: 'missing' }).decision, 'ask');
  assert.equal(commit(undefined).decision, 'ask');
  // Sin comprobaciones configuradas, guardar no pide nada.
  assert.equal(bash('git commit -m "avance"').decision, 'allow');
  // Otros comandos de git no se ven afectados.
  assert.equal(bash('git status', config, { checksState: { status: 'failed', failed: ['Pruebas'] } }).decision, 'allow');
});

test('las comprobaciones mal escritas se avisan y se ignoran', () => {
  const { config, warnings } = mergeConfig({ checks: [{ name: 'Sin comando' }] });
  assert.equal(config.checks.length, 0);
  assert.equal(warnings.length, 1);
});

const SCRIPTS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../plugins/starter/scripts');

function project(config) {
  const dir = mkdtempSync(path.join(tmpdir(), 'guard-'));
  spawnSync('git', ['init', '-q'], { cwd: dir });
  mkdirSync(path.join(dir, '.claude'));
  if (config) writeFileSync(path.join(dir, '.claude/starter-guard.json'), JSON.stringify(config));
  return dir;
}

test('el corredor de comprobaciones y el guard trabajan juntos', () => {
  const dir = project({ checks: [{ name: 'Existe app', command: 'node -e "require(\'fs\').accessSync(\'app.js\')"' }] });
  const run = () => spawnSync('node', [path.join(SCRIPTS, 'run-checks.mjs'), dir], { encoding: 'utf8' });
  const commit = () => runGuard({ tool_name: 'Bash', tool_input: { command: 'git commit -m x' }, cwd: dir });

  // Nunca se corrieron: pide confirmación.
  assert.match(commit().json.hookSpecificOutput.permissionDecisionReason, /todavía no se han corrido/);

  // Falla: lo dice el corredor y lo recuerda el guard.
  const failing = run();
  assert.equal(failing.status, 1);
  assert.match(failing.stdout, /FALLA  Existe app/);
  assert.match(commit().json.hookSpecificOutput.permissionDecisionReason, /Existe app/);

  // Pasa: el guard deja guardar.
  writeFileSync(path.join(dir, 'app.js'), '');
  const passing = run();
  assert.equal(passing.status, 0);
  assert.match(passing.stdout, /Todas las comprobaciones pasan/);
  assert.equal(commit().stdout, '');
});

test('el corredor avisa si no hay comprobaciones', () => {
  const result = spawnSync('node', [path.join(SCRIPTS, 'run-checks.mjs'), project()], { encoding: 'utf8' });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /no tiene comprobaciones/);
});

// ---------- Inicio de sesión ----------

test('al iniciar recuerda el flujo solo en proyectos con arnés', () => {
  const start = (dir) =>
    spawnSync('node', [path.join(SCRIPTS, 'session-start.mjs')], {
      input: JSON.stringify({ cwd: dir, source: 'startup' }),
      encoding: 'utf8',
      env: { ...process.env, CLAUDE_PROJECT_DIR: '' },
    });
  const withHarness = JSON.parse(start(project({})).stdout);
  assert.equal(withHarness.hookSpecificOutput.hookEventName, 'SessionStart');
  assert.match(withHarness.hookSpecificOutput.additionalContext, /starter:work/);
  assert.match(withHarness.hookSpecificOutput.additionalContext, /Tener instalada una guía no es una recomendación/);
  assert.ok(withHarness.hookSpecificOutput.additionalContext.length < 10000);
  assert.match(withHarness.hookSpecificOutput.additionalContext, /No le pidas elegir entre skills/);
  // Sin arnés solo dice cómo hablarle a la persona, no las reglas de trabajo.
  const without = JSON.parse(start(mkdtempSync(path.join(tmpdir(), 'guard-'))).stdout).hookSpecificOutput.additionalContext;
  assert.match(without, /No le pidas elegir entre skills/);
  assert.doesNotMatch(without, /starter:work/);
});

// ---------- Niveles y archivos liberados ----------

test('el proyecto puede liberar un archivo del arnés', () => {
  const { config } = mergeConfig({ unprotectedFiles: ['CLAUDE.md'] });
  const edit = (file_path) => evaluate({ tool_name: 'Edit', tool_input: { file_path } }, config, { exists: () => true });
  assert.equal(edit('/p/CLAUDE.md').decision, 'allow');
  assert.equal(edit('/p/docs/rules.md').decision, 'ask');
});

test('el nivel Local se aplica encima del nivel Proyecto', () => {
  const projectLevel = { rules: { publish: 'deny' }, publishCommands: ['^make salida'], checks: [{ name: 'A', command: 'a' }] };
  const localLevel = { rules: { 'harness-files': 'allow' }, checks: [{ name: 'B', command: 'b' }] };
  const { config } = mergeConfig(projectLevel, localLevel);
  assert.equal(config.rules.publish, 'deny'); // lo del proyecto se mantiene
  assert.equal(config.rules['harness-files'], 'allow'); // lo local gana donde opina
  assert.deepEqual(config.publishCommands, ['^make salida']);
  assert.deepEqual(config.checks.map((c) => c.name), ['A', 'B']); // las listas se suman
  assert.equal(mergeConfig({ rules: { publish: 'deny' } }, { rules: { publish: 'ask' } }).config.rules.publish, 'ask');
});

test('el programa lee el nivel Local y también lo protege', () => {
  const dir = project({ rules: { publish: 'deny' } });
  const push = () => runGuard({ tool_name: 'Bash', tool_input: { command: 'git push' }, cwd: dir });
  assert.equal(push().json.hookSpecificOutput.permissionDecision, 'deny');
  writeFileSync(path.join(dir, '.claude/starter-guard.local.json'), JSON.stringify({ rules: { publish: 'ask' } }));
  assert.equal(push().json.hookSpecificOutput.permissionDecision, 'ask');
  const edit = runGuard({ tool_name: 'Edit', tool_input: { file_path: path.join(dir, '.claude/starter-guard.local.json') }, cwd: dir });
  assert.match(edit.json.hookSpecificOutput.permissionDecisionReason, /Cambiar las protecciones/);
});

// ---------- Programa de secretos ----------

import { parseEnvFile, maskText } from '../plugins/starter/scripts/with-secrets.mjs';

const SECRETS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '../plugins/starter/scripts');
const withSecrets = (dir, args) =>
  spawnSync('node', [path.join(SECRETS_DIR, 'with-secrets.mjs'), ...args], { cwd: dir, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: '' } });

test('secretos: lee el archivo y tapa los valores', () => {
  const values = parseEnvFile('A=uno-dos\nexport B="tres cuatro"\n# nota\nC=\nD=x # comentario\n');
  assert.deepEqual(values, { A: 'uno-dos', B: 'tres cuatro', C: '', D: 'x' });
  assert.equal(maskText('clave uno-dos y uno-dos-largo', ['uno-dos', 'uno-dos-largo']), 'clave *** y ***');
  assert.equal(maskText('abc', ['abc']), 'abc'); // muy corto: no se tapa
});

test('secretos: registra nombres sin valores y no pisa los que existen', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'secrets-'));
  writeFileSync(path.join(dir, '.env'), 'YA=valor-existente');
  assert.equal(withSecrets(dir, ['--init', 'YA', 'NUEVO']).status, 0);
  assert.equal(readFileSync(path.join(dir, '.env'), 'utf8'), 'YA=valor-existente\nNUEVO=\n');
  const list = withSecrets(dir, ['--list']);
  assert.deepEqual(list.stdout.trim().split('\n'), ['YA', 'NUEVO']);
  const check = withSecrets(dir, ['--check']);
  assert.equal(check.status, 1);
  assert.match(check.stdout, /NUEVO: falta el valor/);
  assert.doesNotMatch(list.stdout + check.stdout, /valor-existente/);
});

test('secretos: el comando recibe los valores y la salida no los muestra', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'secrets-'));
  writeFileSync(path.join(dir, '.env'), 'TOKEN=muy-secreto-123\n');
  const run = withSecrets(dir, ['--', 'node', '-e', 'console.log("t=" + process.env.TOKEN); console.error("e=" + process.env.TOKEN); process.exit(7)']);
  assert.equal(run.status, 7);
  assert.equal(run.stdout, 't=***\n');
  assert.equal(run.stderr, 'e=***\n');
});

test('secretos: el respaldo sin Node hace lo mismo', { skip: process.platform === 'win32' }, () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'secrets-'));
  writeFileSync(path.join(dir, '.env'), 'TOKEN=muy-secreto-123\nOTRO="con espacio"\n');
  const sh = (args) => spawnSync('sh', [path.join(SECRETS_DIR, 'fallback/with-secrets.sh'), ...args], { cwd: dir, encoding: 'utf8' });
  assert.deepEqual(sh(['--list']).stdout.trim().split('\n'), ['TOKEN', 'OTRO']);
  const run = sh(['--', 'sh', '-c', 'echo "t=$TOKEN o=$OTRO"; exit 5']);
  assert.equal(run.status, 5);
  assert.equal(run.stdout, 't=*** o=***\n');
});

test('secretos: el guard deja pasar al programa y sigue bloqueando la lectura directa', () => {
  const run = (command) => evaluate({ tool_name: 'Bash', tool_input: { command } }, DEFAULT_CONFIG, {});
  assert.equal(run('node /plugin/scripts/with-secrets.mjs -- pnpm test').decision, 'allow');
  assert.equal(run('sh scripts/with-secrets.sh -- node app.js').decision, 'allow');
  assert.equal(run('cat .env').decision, 'deny');
});

test('secretos: buscar un texto que parece nombre de archivo no es leer un secreto', () => {
  const run = (command) => evaluate({ tool_name: 'Bash', tool_input: { command } }, DEFAULT_CONFIG, {});
  assert.equal(run('grep -rnE "password|VITE_|import\\.meta\\.env" src index.html').decision, 'allow');
  assert.equal(run("rg '.env' docs").decision, 'allow');
  assert.equal(run('grep -rn clave .env').decision, 'deny');
  assert.equal(run('grep -e clave .env').decision, 'deny');
  assert.equal(run("sed -n 1,5p .env").decision, 'deny');
});

test('navegador: apagada por defecto; encendida distingue mirar de cambiar la página', () => {
  const run = (tool_name, tool_input = {}, config = DEFAULT_CONFIG) => evaluate({ tool_name, tool_input }, config, {});
  assert.equal(run('mcp__claude-in-chrome__form_input').decision, 'allow'); // por defecto no interviene
  const { config } = mergeConfig({ rules: { browser: 'deny' } });
  const on = (tool_name, tool_input) => run(tool_name, tool_input, config).decision;
  assert.equal(on('mcp__claude-in-chrome__read_page'), 'allow');
  assert.equal(on('mcp__claude-in-chrome__navigate', { url: 'https://example.com' }), 'allow');
  assert.equal(on('mcp__claude-in-chrome__computer', { action: 'screenshot' }), 'allow');
  assert.equal(on('mcp__claude-in-chrome__computer', { action: 'left_click' }), 'deny');
  assert.equal(on('mcp__claude-in-chrome__computer', { action: 'type', text: 'hola' }), 'deny');
  assert.equal(on('mcp__claude-in-chrome__form_input'), 'deny');
  assert.equal(on('mcp__playwright__browser_click'), 'deny');
  assert.equal(on('mcp__playwright__browser_snapshot'), 'allow');
  assert.equal(on('mcp__remote-devices__Claude_Browser__form_input'), 'deny');
  assert.equal(on('mcp__claude-in-chrome__browser_batch', { actions: [{ name: 'computer', input: { action: 'left_click' } }] }), 'deny');
  assert.equal(on('mcp__claude-in-chrome__browser_batch', { actions: [{ name: 'computer', input: { action: 'screenshot' } }] }), 'allow');
  assert.equal(on('mcp__memory__write_note'), 'allow'); // no es un navegador
});

test('rama principal: guardar directo ahí pide confirmación solo si el proyecto la protege', () => {
  const commit = (config, currentBranch) =>
    evaluate({ tool_name: 'Bash', tool_input: { command: 'git commit -m "x"' } }, config, { currentBranch }).decision;
  assert.equal(commit(DEFAULT_CONFIG, 'main'), 'allow'); // sin ramas declaradas no interviene
  const { config } = mergeConfig({ protectedBranches: ['main'] });
  assert.equal(commit(config, 'main'), 'ask');
  assert.equal(commit(config, 'feature/login'), 'allow');
  assert.equal(commit(config, ''), 'allow'); // si no se sabe la rama, no estorba
  const blocked = mergeConfig({ protectedBranches: ['main'], rules: { 'main-branch': 'deny' } }).config;
  assert.equal(commit(blocked, 'main'), 'deny');
});

test('rama principal: el programa lee la rama real del proyecto', () => {
  const dir = project({ protectedBranches: ['main'] });
  const git = (...args) => spawnSync('git', args, { cwd: dir, encoding: 'utf8' });
  git('init', '-q', '-b', 'main');
  const commit = () => runGuard({ tool_name: 'Bash', tool_input: { command: 'git commit -m "x"' }, cwd: dir });
  assert.match(commit().json.hookSpecificOutput.permissionDecisionReason, /Guardar directo en la rama principal/);
  git('checkout', '-q', '-b', 'feature/login');
  assert.equal(commit().json, null);
});

test('trabajo de agentes: cerrar un cambio con ramas de agentes sin reunir pide confirmación', async () => {
  const { closingRef } = await import('../plugins/starter/scripts/guard-rules.mjs');
  assert.equal(closingRef('git merge --no-ff feature/x'), 'feature/x');
  assert.equal(closingRef('gh pr create --base develop'), 'HEAD');
  assert.equal(closingRef('gh pr merge 12 --merge'), 'HEAD');
  assert.equal(closingRef('git merge worktree-agent-1'), null); // reunir no es cerrar
  assert.equal(closingRef('git merge --abort'), null);
  assert.equal(closingRef('git status'), null);

  const dir = project({});
  const git = (cwd, ...args) => {
    const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
  };
  git(dir, 'init', '-q', '-b', 'main');
  git(dir, 'commit', '-q', '--allow-empty', '-m', 'inicio');
  git(dir, 'switch', '-qc', 'feature/x');
  const close = () => runGuard({ tool_name: 'Bash', tool_input: { command: 'gh pr create --base main' }, cwd: dir });
  const reason = () => close().json?.hookSpecificOutput.permissionDecisionReason ?? '';
  assert.doesNotMatch(reason(), /agentes/); // sin agentes no interviene
  const wt = path.join(dir, 'wt-agent');
  git(dir, 'worktree', 'add', '-q', wt, '-b', 'worktree-agent-1');
  git(wt, 'commit', '-q', '--allow-empty', '-m', 'trabajo del agente');
  assert.match(reason(), /trabajo de agentes sin reunir en: worktree-agent-1/);
  git(dir, 'merge', '-q', '--no-ff', '--no-edit', 'worktree-agent-1');
  assert.doesNotMatch(reason(), /agentes/);
});

test('diagnóstico: encuentra una unión a medias y un choque, sin cambiar nada', async () => {
  const { diagnose } = await import('../plugins/starter/scripts/doctor.mjs');
  const dir = project({});
  const git = (...args) => spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd: dir, encoding: 'utf8' });
  git('init', '-q', '-b', 'main');
  writeFileSync(path.join(dir, 'a.txt'), 'uno\n');
  git('add', '-A');
  git('commit', '-qm', 'inicio');
  const texts = () => diagnose(dir).map((f) => `${f.level}: ${f.text}`).join('\n');
  assert.match(texts(), /bien: Estás en la rama "main"/);
  assert.doesNotMatch(texts(), /problema/);
  git('switch', '-qc', 'feature/x');
  writeFileSync(path.join(dir, 'a.txt'), 'dos\n');
  git('commit', '-qam', 'dos');
  git('switch', '-q', 'main');
  writeFileSync(path.join(dir, 'a.txt'), 'tres\n');
  git('commit', '-qam', 'tres');
  git('merge', 'feature/x');
  const before = git('status', '--porcelain').stdout;
  assert.match(texts(), /problema: Quedó una unión de ramas a medias/);
  assert.match(texts(), /problema: Hay 1 archivo\(s\) con choque sin resolver: a\.txt/);
  assert.equal(git('status', '--porcelain').stdout, before);
});

test('publicar: un ensayo con --dry-run no publica y no pregunta', () => {
  const ask = (command) => evaluate({ tool_name: 'Bash', tool_input: { command } }, DEFAULT_CONFIG, {});
  assert.equal(ask('pnpm exec wrangler deploy --dry-run --outdir /tmp/build').decision, 'allow');
  assert.equal(ask('npm publish --dry-run').decision, 'allow');
  assert.equal(ask('git push --dry-run origin main').decision, 'allow');
  assert.equal(ask('wrangler deploy').decision, 'ask');
  assert.equal(ask('wrangler deploy --message "--dry-run"').decision, 'ask');
  assert.equal(ask('git push origin main').decision, 'ask');
});

test('escribir archivos: un bloque de programa dentro de un comando recibe un recordatorio', async () => {
  const { writesWithBlock } = await import('../plugins/starter/scripts/write-nudge.mjs');
  const block = "python3 - <<'EOF'\np='a.ts'\ns=open(p).read()\ns=s.replace('a','b')\nopen(p,'w').write(s)\nEOF\npnpm test";
  assert.equal(writesWithBlock(block), true);
  assert.equal(writesWithBlock("cat > src/a.ts <<'EOF'\nuno\ndos\ntres\ncuatro\ncinco\nEOF"), true);
  assert.equal(writesWithBlock('pnpm test 2>&1 | tail -5'), false);
  assert.equal(writesWithBlock("node - <<'EOF'\nconsole.log(1)\nEOF"), false);
  assert.equal(writesWithBlock("python3 - <<'EOF'\nimport json\nd=json.load(open('a'))\nprint(d)\nprint(1)\nprint(2)\nEOF"), false);
});

test('publicar y gastar: pedir la ayuda de una herramienta no pregunta', () => {
  const config = mergeConfig({ spendCommands: ['wrangler d1 create'] }).config ?? mergeConfig({ spendCommands: ['wrangler d1 create'] });
  const ask = (command) => evaluate({ tool_name: 'Bash', tool_input: { command } }, config, {}).decision;
  assert.equal(ask('npx wrangler deploy --help 2>&1 | grep -iE "provision|--env" ; npx wrangler d1 create --help 2>&1 | grep -i location'), 'allow');
  assert.equal(ask('npx wrangler d1 create atenda-db-main'), 'ask');
  assert.equal(ask('npx wrangler deploy --env qa'), 'ask');
  assert.equal(ask('npx wrangler deploy --message "--help"'), 'ask');
});

test('publicar y gastar: la palabra dentro de un texto que el comando escribe no pregunta', () => {
  const merged = mergeConfig({ spendCommands: ['wrangler d1 create'] });
  const config = merged.config ?? merged;
  const ask = (command) => evaluate({ tool_name: 'Bash', tool_input: { command } }, config, {}).decision;
  const plan = "python3 - <<'EOF'\np='docs/issues/0012.md'\ns=open(p).read()\ns=s.replace('x','2. Crear las bases con wrangler d1 create\\n4. wrangler deploy --env qa')\nopen(p,'w').write(s)\nEOF\ngrep -n status docs/issues/0012.md";
  assert.equal(ask(plan), 'allow');
  assert.equal(ask("cat > nota.md <<EOF\nwrangler d1 create atenda-db\nEOF"), 'allow');
  // Si el comando lo hace de verdad, pregunta, esté antes o después del bloque.
  assert.equal(ask(plan + '\nnpx wrangler d1 create atenda-db-qa'), 'ask');
  // Un bloque entregado a un intérprete de comandos sí se ejecuta.
  assert.equal(ask("bash <<'EOF'\nnpx wrangler d1 create atenda-db-qa\nEOF"), 'ask');
  assert.equal(ask("cat <<'EOF' | sh\nwrangler deploy\nEOF"), 'ask');
});
