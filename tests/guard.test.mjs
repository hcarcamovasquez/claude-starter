import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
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
