import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { saysImplement } from '../plugins/starter/scripts/implement-state.mjs';

const SCRIPTS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../plugins/starter/scripts');
let counter = 0;

function project(guard = {}) {
  const dir = realpathSync(mkdtempSync(path.join(tmpdir(), 'im-')));
  mkdirSync(path.join(dir, '.claude'));
  mkdirSync(path.join(dir, 'docs'));
  mkdirSync(path.join(dir, 'src'));
  writeFileSync(path.join(dir, '.claude/starter-guard.json'), JSON.stringify(guard));
  writeFileSync(path.join(dir, '.claude/starter-definition.json'), JSON.stringify({ status: 'approved', depth: 'rapida' }));
  writeFileSync(path.join(dir, '.gitignore'), 'node_modules\n');
  writeFileSync(path.join(dir, 'src/a.ts'), 'export {};\n');
  spawnSync('git', ['init', '-q'], { cwd: dir });
  spawnSync('git', ['add', '.'], { cwd: dir });
  spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', 'base'], { cwd: dir });
  return { dir, session: `s-${process.pid}-${Date.now()}-${(counter += 1)}` };
}
const run = (script, args, input) => {
  const out = spawnSync('node', [path.join(SCRIPTS, script), ...args], { input: JSON.stringify(input), encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: '' } }).stdout;
  return out ? JSON.parse(out).hookSpecificOutput : null;
};
const guard = (p, tool, tool_input) => run('guard.mjs', [], { tool_name: tool, tool_input, cwd: p.dir, session_id: p.session });
const write = (p, file) => guard(p, 'Write', { file_path: path.join(p.dir, file), content: 'x' });
const bash = (p, command) => guard(p, 'Bash', { command });
const say = (p, prompt) => run('implement-word.mjs', ['prompt'], { prompt, cwd: p.dir, session_id: p.session });
const stop = (p) => run('implement-word.mjs', ['stop'], { cwd: p.dir, session_id: p.session });

test('implementa: la palabra exacta, sin importar mayúsculas', () => {
  for (const yes of ['implementa', 'Implementa', 'IMPLEMENTA.', 'ok, implementa', 'implementa con la opción 2', '  ¡Implementa!']) assert.equal(saysImplement(yes), true, yes);
  for (const no of ['sí', 'dale', 'hazlo', 'implementar', 'implementación', 'impleméntalo', 'implementado', '']) assert.equal(saysImplement(no), false, no);
  // Un texto largo que la menciona no da el permiso; uno que empieza con ella, sí.
  assert.equal(saysImplement(`${'plan '.repeat(80)} luego se implementa el paso dos`), false);
  assert.equal(saysImplement(`Implementa esto: ${'detalle '.repeat(80)}`), true);
});

test('implementa: sin la palabra no se escribe código, pero sí documentos', () => {
  const p = project();
  const blocked = write(p, 'src/b.ts');
  assert.equal(blocked.permissionDecision, 'deny');
  assert.match(blocked.permissionDecisionReason, /la persona todavía no ha escrito «implementa»/);
  assert.match(blocked.permissionDecisionReason, /«Sí», «dale», «hazlo»/);
  assert.equal(guard(p, 'Edit', { file_path: path.join(p.dir, 'package.json'), old_string: 'a', new_string: 'b' }).permissionDecision, 'deny');
  assert.equal(write(p, 'docs/issues/0001-x.md'), null);
  assert.equal(write(p, 'README.md'), null);
  assert.equal(guard(p, 'Read', { file_path: path.join(p.dir, 'src/a.ts') }), null);
});

test('implementa: tampoco por un comando', () => {
  const p = project();
  for (const command of [
    'echo "x" > src/b.ts',
    'echo "x" > "src/b.ts"',
    "node -e 'console.log(1)' > src/b.ts",
    `cd ${p.dir}/src && sed -i '' 's/a/b/' a.ts`,
    'cp src/a.ts src/c.ts',
    'pnpm add zod',
    'npm create vite@latest web',
    "python3 - <<'EOF'\nopen('src/a.ts','w').write('x')\nEOF",
  ]) {
    assert.equal(bash(p, command)?.permissionDecision, 'deny', command);
  }
  for (const command of ['pnpm test', 'git status', 'echo hola > /tmp/nota.txt', 'echo "plan" >> docs/plan.md', 'ls src', 'pnpm test 2>&1 | tail -5', 'git add docs && git commit -m "plan"', 'node scripts/x.mjs src/a.ts',
    // Un programa entre comillas con una función flecha no escribe en ningún archivo.
    "node -e 'const L=h=>{const c=1;return c};console.log(L(2))'",
    'node -e "[1,2].map((x) => x * 2)"']) {
    assert.notEqual(bash(p, command)?.permissionDecision, 'deny', command);
  }
});

test('implementa: la palabra da el permiso, y se retira al terminar con todo guardado', () => {
  const p = project();
  assert.equal(say(p, 'dale, hazlo'), null);
  assert.equal(write(p, 'src/b.ts').permissionDecision, 'deny');
  assert.match(say(p, 'Implementa').additionalContext, /tienes permiso para programar/);
  // Terminar el turno sin haber programado no retira el permiso (por ejemplo, una pregunta).
  stop(p);
  assert.equal(write(p, 'src/b.ts'), null);
  // Con código sin guardar, el trabajo sigue: el permiso se mantiene.
  writeFileSync(path.join(p.dir, 'src/b.ts'), 'x');
  stop(p);
  assert.equal(write(p, 'src/b.ts'), null);
  // Guardado y terminado: el siguiente cambio necesita la palabra otra vez.
  spawnSync('git', ['add', '.'], { cwd: p.dir });
  spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', 'b'], { cwd: p.dir });
  stop(p);
  assert.equal(write(p, 'src/b.ts').permissionDecision, 'deny');
  assert.equal(say(p, 'implementa también el botón') !== null, true);
  assert.equal(write(p, 'src/b.ts'), null);
});

test('implementa: no actúa fuera de un proyecto con arnés, y se puede apagar', () => {
  const plain = realpathSync(mkdtempSync(path.join(tmpdir(), 'im-')));
  assert.equal(run('guard.mjs', [], { tool_name: 'Write', tool_input: { file_path: path.join(plain, 'a.ts'), content: 'x' }, cwd: plain, session_id: 'z' }), null);
  const off = project({ rules: { implement: 'allow' } });
  assert.equal(write(off, 'src/b.ts'), null);
  assert.equal(say(off, 'implementa'), null);
  // Sin identificador de sesión no se frena nada.
  const p = project();
  assert.equal(run('guard.mjs', [], { tool_name: 'Write', tool_input: { file_path: path.join(p.dir, 'src/b.ts'), content: 'x' }, cwd: p.dir }), null);
});
