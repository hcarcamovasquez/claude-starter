import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, readFileSync, chmodSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../scripts/install.sh');
const skip = process.platform === 'win32';

// Un equipo de mentira: una carpeta personal vacía y un "claude" falso que
// muestra qué carpeta de configuración recibió.
function machine({ withClaude = true } = {}) {
  const home = mkdtempSync(path.join(tmpdir(), 'install-'));
  const tools = path.join(home, 'tools');
  mkdirSync(tools);
  if (withClaude) {
    const fake = path.join(tools, 'claude');
    writeFileSync(fake, '#!/bin/sh\nif [ "$1" = "--version" ]; then echo "9.9.9 (Claude Code)"; else echo "config=${CLAUDE_CONFIG_DIR:-por-defecto} args=$*"; fi\n');
    chmodSync(fake, 0o755);
  }
  const env = { HOME: home, PATH: `${path.join(home, '.local/bin')}:${tools}:/usr/bin:/bin` };
  const run = (args, input = '') => spawnSync('sh', [SCRIPT, ...args], { env, input, encoding: 'utf8' });
  return { home, env, run };
}

test('instalador: crea un ambiente con su comando y su carpeta, sin tocar lo demás', { skip }, () => {
  const { home, env, run } = machine();
  const created = run(['--new', 'empresa-a']);
  assert.equal(created.status, 0, created.stderr);
  assert.match(created.stdout, /Claude Code ya está instalado: 9\.9\.9/);
  assert.ok(existsSync(path.join(home, '.claude-empresa-a')));
  assert.ok(!existsSync(path.join(home, '.claude')));

  const used = spawnSync('claude-empresa-a', ['hola'], { env, encoding: 'utf8' });
  assert.equal(used.stdout.trim(), `config=${home}/.claude-empresa-a args=hola`);
  const normal = spawnSync('claude', ['hola'], { env, encoding: 'utf8' });
  assert.equal(normal.stdout.trim(), 'config=por-defecto args=hola');

  assert.match(run(['--new', 'empresa-a']).stdout, /ya existe\. No se cambió nada/);
  assert.match(run(['--list']).stdout, /claude-empresa-a/);
});

test('instalador: rechaza nombres raros y comandos que no creó', { skip }, () => {
  const { home, run } = machine();
  for (const name of ['Empresa', 'con espacio', '../x', '-a', 'a;rm']) {
    assert.equal(run(['--new', name]).status, 1, name);
  }
  mkdirSync(path.join(home, '.local/bin'), { recursive: true });
  const other = path.join(home, '.local/bin/claude-otro');
  writeFileSync(other, '#!/bin/sh\necho mio\n');
  assert.equal(run(['--new', 'otro']).status, 1);
  assert.equal(readFileSync(other, 'utf8'), '#!/bin/sh\necho mio\n');
  assert.equal(run(['--remove', 'otro']).status, 1);
});

test('instalador: quitar pide confirmación y conserva la carpeta salvo que se escriba el nombre', { skip }, () => {
  const { home, run } = machine();
  run(['--new', 'cliente']);
  const command = path.join(home, '.local/bin/claude-cliente');
  const dir = path.join(home, '.claude-cliente');

  run(['--remove', 'cliente'], 'n\n');
  assert.ok(existsSync(command));

  run(['--remove', 'cliente'], 's\n\n');
  assert.ok(!existsSync(command));
  assert.ok(existsSync(dir));

  run(['--new', 'cliente']);
  run(['--remove', 'cliente'], 's\ncliente\n');
  assert.ok(!existsSync(dir));
});

test('instalador: sin Claude Code no instala nada sin un sí', { skip }, () => {
  const { home, run } = machine({ withClaude: false });
  const result = run([], 'n\n');
  assert.equal(result.status, 0);
  assert.match(result.stdout, /no está instalado/);
  assert.match(result.stdout, /No se instaló nada/);
  assert.ok(!existsSync(path.join(home, '.local')));
});

test('instalador: el comando puede llevar el nombre que la persona elija', { skip }, () => {
  const { home, env, run } = machine();
  const created = run(['--new', 'empresa-a', '--command', 'claudeA']);
  assert.equal(created.status, 0, created.stderr);
  const used = spawnSync('claudeA', ['hola'], { env, encoding: 'utf8' });
  assert.equal(used.stdout.trim(), `config=${home}/.claude-empresa-a args=hola`);
  assert.match(run(['--list']).stdout, /empresa-a\s+comando: claudeA/);

  assert.equal(run(['--new', 'otra', '--command', 'claudeA']).status, 1); // el comando ya existe
  for (const bad of ['claude', 'con espacio', '../x', 'a;b']) {
    assert.equal(run(['--new', 'otra', '--command', bad]).status, 1, bad);
  }
  // Paso a paso: nombre y comando.
  const asked = run([], 's\nempresa-b\nclaudeB\n');
  assert.equal(asked.status, 0, asked.stderr);
  assert.ok(existsSync(path.join(home, '.local/bin/claudeB')));

  run(['--remove', 'empresa-a'], 's\n\n');
  assert.ok(!existsSync(path.join(home, '.local/bin/claudeA')));
  assert.ok(existsSync(path.join(home, '.claude-empresa-a')));
});
