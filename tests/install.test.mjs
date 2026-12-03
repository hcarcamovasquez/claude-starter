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

test('instalador: funciona sin descargarlo, recibido por una tubería', { skip }, () => {
  const { home, env } = machine();
  const piped = (args) => spawnSync('sh', ['-s', '--', ...args], { env, input: readFileSync(SCRIPT, 'utf8'), encoding: 'utf8', cwd: home });
  const created = piped(['--new', 'empresa-a']);
  assert.equal(created.status, 0, created.stderr);
  assert.ok(existsSync(path.join(home, '.local/bin/claude-empresa-a')));
  assert.match(piped(['--list']).stdout, /empresa-a/);
  // Sin teclado para responder, quitar no borra nada.
  piped(['--remove', 'empresa-a']);
  assert.ok(existsSync(path.join(home, '.local/bin/claude-empresa-a')));
});

test('instalador: se deja en el equipo como comando, desde el archivo, y se quita', { skip }, () => {
  const { home, env, run } = machine();
  const installed = path.join(home, '.local/bin/starter-envs');
  const done = run(['--install']);
  assert.equal(done.status, 0, done.stderr);
  assert.equal(readFileSync(installed, 'utf8'), readFileSync(SCRIPT, 'utf8'));
  // El comando instalado funciona por sí solo y no aparece como un ambiente.
  const viaCommand = spawnSync('starter-envs', ['--new', 'empresa-a'], { env, encoding: 'utf8' });
  assert.equal(viaCommand.status, 0, viaCommand.stderr);
  const list = spawnSync('starter-envs', ['--list'], { env, encoding: 'utf8' }).stdout;
  assert.match(list, /empresa-a/);
  assert.doesNotMatch(list, /starter-envs/);
  // Instalar de nuevo desde el archivo no da error; quitarlo conserva los ambientes.
  assert.equal(run(['--install']).status, 0);
  assert.match(run(['--uninstall']).stdout, /Se quitó el comando starter-envs/);
  assert.ok(!existsSync(installed));
  assert.ok(existsSync(path.join(home, '.local/bin/claude-empresa-a')));
});

test('instalador: recibido por una tubería se descarga a sí mismo, y rechaza lo que no es el script', { skip }, () => {
  const { home, env } = machine();
  const installed = path.join(home, '.local/bin/starter-envs');
  const piped = (args, url) =>
    spawnSync('sh', ['-s', '--', ...args], { env: { ...env, STARTER_SELF_URL: url }, input: readFileSync(SCRIPT, 'utf8'), encoding: 'utf8', cwd: home });
  const other = path.join(home, 'otro.txt');
  writeFileSync(other, 'esto no es el script\n');
  assert.notEqual(piped(['--install'], `file://${other}`).status, 0);
  assert.ok(!existsSync(installed));
  const done = piped(['--install'], `file://${SCRIPT}`);
  assert.equal(done.status, 0, done.stderr);
  assert.equal(readFileSync(installed, 'utf8'), readFileSync(SCRIPT, 'utf8'));
});

test('instalador: no pisa un starter-envs ajeno ni deja usar ese nombre para un ambiente', { skip }, () => {
  const { home, run } = machine();
  mkdirSync(path.join(home, '.local/bin'), { recursive: true });
  const foreign = path.join(home, '.local/bin/starter-envs');
  writeFileSync(foreign, '#!/bin/sh\necho ajeno\n');
  assert.notEqual(run(['--install']).status, 0);
  assert.equal(readFileSync(foreign, 'utf8'), '#!/bin/sh\necho ajeno\n');
  assert.match(run(['--uninstall']).stdout, /no está instalado/);
  assert.notEqual(run(['--new', 'empresa-a', '--command', 'starter-envs']).status, 0);
});

test('instalador: paso a paso ofrece dejarse en el equipo, y solo con un sí', { skip }, () => {
  const { home, run } = machine();
  const installed = path.join(home, '.local/bin/starter-envs');
  run([], 'n\nn\n');
  assert.ok(!existsSync(installed));
  const yes = run([], 'n\ns\n');
  assert.match(yes.stdout, /quedó en tu equipo como el comando starter-envs/);
  assert.ok(existsSync(installed));
});

test('instalador: la ayuda lista todas las opciones, y una opción desconocida la muestra', { skip }, () => {
  const { env, run } = machine();
  const help = run(['--help']);
  assert.equal(help.status, 0);
  for (const option of ['--new', '--command', '--list', '--rename', '--remove', '--install', '--uninstall', '--help']) {
    assert.ok(help.stdout.includes(option), option);
  }
  assert.match(help.stdout, /install\.sh --remove NOMBRE/);
  assert.equal(run(['-h']).stdout, help.stdout);
  const unknown = run(['--borrar']);
  assert.notEqual(unknown.status, 0);
  assert.match(unknown.stderr, /No conozco la opción "--borrar"/);
  assert.match(unknown.stderr, /--remove NOMBRE/);
  // Desde el comando instalado, la ayuda usa su nombre.
  run(['--install']);
  assert.match(spawnSync('starter-envs', ['--help'], { env, encoding: 'utf8' }).stdout, /starter-envs --remove NOMBRE/);
});

test('instalador: el comando instalado se actualiza descargando, no copiándose a sí mismo', { skip }, () => {
  const { home, env, run } = machine();
  const installed = path.join(home, '.local/bin/starter-envs');
  run(['--install']);
  // Una versión "nueva" publicada: el mismo script con una línea más.
  const published = path.join(home, 'publicado.sh');
  writeFileSync(published, `${readFileSync(SCRIPT, 'utf8')}# version nueva\n`);
  const updated = spawnSync('starter-envs', ['--install'], { env: { ...env, STARTER_SELF_URL: `file://${published}` }, encoding: 'utf8' });
  assert.equal(updated.status, 0, updated.stderr);
  assert.match(readFileSync(installed, 'utf8'), /# version nueva/);
});

test('instalador: cambia el comando de un ambiente sin tocar su configuración', { skip }, () => {
  const { home, env, run } = machine();
  const bin = (name) => path.join(home, '.local/bin', name);
  run(['--new', 'empresa-a']);
  writeFileSync(path.join(home, '.claude-empresa-a/dato.txt'), 'se conserva');
  const renamed = run(['--rename', 'empresa-a', '--command', 'ea']);
  assert.equal(renamed.status, 0, renamed.stderr);
  assert.match(renamed.stdout, /ahora se abre con ea/);
  assert.ok(existsSync(bin('ea')) && !existsSync(bin('claude-empresa-a')));
  assert.match(spawnSync('ea', [], { env, encoding: 'utf8' }).stdout, /config=.*\.claude-empresa-a/);
  assert.equal(readFileSync(path.join(home, '.claude-empresa-a/dato.txt'), 'utf8'), 'se conserva');
  assert.match(run(['--list']).stdout, /empresa-a\s+comando: ea/);
  // Mismo comando: no cambia nada. Comando ocupado, reservado o ambiente inexistente: se niega.
  assert.match(run(['--rename', 'empresa-a', '--command', 'ea']).stdout, /No se cambió nada/);
  run(['--new', 'empresa-b']);
  assert.notEqual(run(['--rename', 'empresa-b', '--command', 'ea']).status, 0);
  assert.notEqual(run(['--rename', 'empresa-b', '--command', 'claude']).status, 0);
  assert.notEqual(run(['--rename', 'empresa-b', '--command', 'ls']).status, 0);
  assert.notEqual(run(['--rename', 'no-existe', '--command', 'x1']).status, 0);
  assert.notEqual(run(['--rename', 'empresa-b']).status, 0);
  assert.ok(existsSync(bin('claude-empresa-b')));
});
