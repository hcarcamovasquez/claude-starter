#!/usr/bin/env node
// Ejecuta un comando con los secretos del proyecto cargados, sin mostrarlos.
// Si el valor de un secreto aparece en la salida del comando, se reemplaza por ***.
//
// Uso:
//   with-secrets.mjs -- comando [argumentos]   ejecuta el comando con los secretos
//   with-secrets.mjs --list                    muestra los nombres (nunca los valores)
//   with-secrets.mjs --check                   dice cuáles tienen valor y cuáles faltan
//   with-secrets.mjs --init NOMBRE [NOMBRE]    registra nombres; en archivo, los deja vacíos
//   with-secrets.mjs --set NOMBRE              guarda un valor en el llavero (lo pide el sistema)
// Opción: --project <carpeta> (por defecto, la carpeta actual).
//
// Configuración (solo nombres, nunca valores): .claude/starter-secrets.json
//   { "store": "env-file" | "keychain", "file": ".env", "service": "nombre", "names": [] }

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import path from 'node:path';

export const SECRETS_CONFIG = '.claude/starter-secrets.json';
const MASK = '***';
// Un valor más corto que esto no se oculta: taparía texto normal por coincidencia.
const MIN_LENGTH = 4;

export function parseEnvFile(text) {
  const values = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const match = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match) continue;
    let value = match[2];
    const quoted = value.match(/^(["'])([\s\S]*)\1$/);
    if (quoted) value = quoted[2];
    else value = value.replace(/\s+#.*$/, '');
    values[match[1]] = quoted?.[1] === '"' ? value.replace(/\\n/g, '\n') : value;
  }
  return values;
}

// Reemplaza por *** cada valor secreto que aparezca en el texto.
export function maskText(text, secrets) {
  const pieces = [];
  for (const value of secrets) {
    for (const line of String(value).split(/\r?\n/)) {
      if (line.length >= MIN_LENGTH) pieces.push(line);
    }
  }
  pieces.sort((a, b) => b.length - a.length);
  let out = text;
  for (const piece of pieces) out = out.split(piece).join(MASK);
  return out;
}

function loadConfig(projectDir) {
  const defaults = { store: 'env-file', file: '.env', service: path.basename(projectDir), names: [] };
  const file = path.join(projectDir, SECRETS_CONFIG);
  if (!existsSync(file)) return defaults;
  const user = JSON.parse(readFileSync(file, 'utf8'));
  return { ...defaults, ...user, names: Array.isArray(user.names) ? user.names : [] };
}

function saveConfig(projectDir, config) {
  mkdirSync(path.join(projectDir, '.claude'), { recursive: true });
  writeFileSync(path.join(projectDir, SECRETS_CONFIG), JSON.stringify(config, null, 2) + '\n');
}

function keychainGet(config, name) {
  const run = (cmd, args) => spawnSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  let result;
  if (process.platform === 'darwin') {
    result = run('security', ['find-generic-password', '-s', config.service, '-a', name, '-w']);
  } else if (process.platform === 'linux') {
    result = run('secret-tool', ['lookup', 'service', config.service, 'name', name]);
  } else {
    throw new Error('El llavero del sistema todavía no está disponible en este sistema operativo. Usa un archivo de secretos.');
  }
  if (result.error) throw new Error('No se encontró la herramienta del llavero del sistema.');
  return result.status === 0 ? result.stdout.replace(/\r?\n$/, '') : undefined;
}

// Devuelve { nombres, valores }. Los valores nunca se imprimen.
function loadSecrets(projectDir, config) {
  const values = {};
  if (config.store === 'keychain') {
    for (const name of config.names) {
      const value = keychainGet(config, name);
      if (value !== undefined && value !== '') values[name] = value;
    }
    return { names: [...config.names], values };
  }
  const file = path.join(projectDir, config.file);
  const fromFile = existsSync(file) ? parseEnvFile(readFileSync(file, 'utf8')) : {};
  const names = [...new Set([...config.names, ...Object.keys(fromFile)])];
  for (const [name, value] of Object.entries(fromFile)) if (value !== '') values[name] = value;
  return { names, values };
}

function validName(name) {
  return /^[A-Za-z_][A-Za-z0-9_]*$/.test(name);
}

function init(projectDir, config, names) {
  const bad = names.filter((n) => !validName(n));
  if (names.length === 0 || bad.length > 0) {
    console.error(`Nombres no válidos: ${bad.join(', ') || '(ninguno)'}. Usa letras, números y guion bajo.`);
    return 2;
  }
  config.names = [...new Set([...config.names, ...names])];
  saveConfig(projectDir, config);
  if (config.store === 'env-file') {
    const file = path.join(projectDir, config.file);
    const text = existsSync(file) ? readFileSync(file, 'utf8') : '';
    const existing = Object.keys(parseEnvFile(text));
    const missing = names.filter((n) => !existing.includes(n));
    if (missing.length > 0) {
      const prefix = text && !text.endsWith('\n') ? '\n' : '';
      writeFileSync(file, text + prefix + missing.map((n) => `${n}=\n`).join(''));
    }
    console.log(`Registrados: ${names.join(', ')}. Completa los valores en ${config.file} con tu editor.`);
  } else {
    console.log(`Registrados: ${names.join(', ')}. Guarda cada valor en tu propia terminal con --set NOMBRE.`);
  }
  return 0;
}

function setInKeychain(config, name) {
  if (config.store !== 'keychain') {
    console.error(`Este proyecto guarda los secretos en ${config.file}. Edita ese archivo con tu editor.`);
    return 2;
  }
  if (!validName(name ?? '')) {
    console.error('Indica el nombre del secreto.');
    return 2;
  }
  // El propio sistema pide el valor, sin mostrarlo. No pasa por este programa.
  let result;
  if (process.platform === 'darwin') {
    result = spawnSync('security', ['add-generic-password', '-U', '-s', config.service, '-a', name, '-w'], { stdio: 'inherit' });
  } else if (process.platform === 'linux') {
    result = spawnSync('secret-tool', ['store', '--label', `${config.service} ${name}`, 'service', config.service, 'name', name], { stdio: 'inherit' });
  } else {
    console.error('El llavero del sistema todavía no está disponible en este sistema operativo.');
    return 2;
  }
  if (result.error) {
    console.error('No se encontró la herramienta del llavero del sistema.');
    return 2;
  }
  return result.status ?? 1;
}

function run(projectDir, config, command) {
  const { values } = loadSecrets(projectDir, config);
  const secrets = Object.values(values);
  const child = spawn(command[0], command.slice(1), {
    cwd: process.cwd(),
    env: { ...process.env, ...values },
    stdio: ['inherit', 'pipe', 'pipe'],
    shell: process.platform === 'win32',
  });
  // La salida se revisa por líneas completas, para no dejar pasar un valor partido
  // en dos trozos. Lo que queda sin salto de línea se suelta tras una pausa corta.
  const pipe = (stream, target) => {
    let pending = '';
    let timer;
    const flush = () => {
      if (pending) target.write(maskText(pending, secrets));
      pending = '';
    };
    stream.setEncoding('utf8');
    stream.on('data', (chunk) => {
      clearTimeout(timer);
      pending += chunk;
      const cut = pending.lastIndexOf('\n');
      if (cut >= 0) {
        target.write(maskText(pending.slice(0, cut + 1), secrets));
        pending = pending.slice(cut + 1);
      }
      timer = setTimeout(flush, 200);
    });
    stream.on('end', () => {
      clearTimeout(timer);
      flush();
    });
  };
  pipe(child.stdout, process.stdout);
  pipe(child.stderr, process.stderr);
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
  child.on('error', (error) => {
    console.error(`No se pudo ejecutar "${command[0]}": ${error.message}`);
    process.exitCode = 127;
  });
  child.on('close', (code) => {
    process.exitCode = code ?? 1;
  });
}

function main(argv) {
  const args = [...argv];
  let projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  if (args[0] === '--project') {
    projectDir = path.resolve(args[1] ?? '.');
    args.splice(0, 2);
  }
  const config = loadConfig(projectDir);
  const [mode, ...rest] = args;
  if (mode === '--list') {
    const { names } = loadSecrets(projectDir, config);
    console.log(names.length ? names.join('\n') : 'Este proyecto no tiene secretos registrados.');
  } else if (mode === '--check') {
    const { names, values } = loadSecrets(projectDir, config);
    if (names.length === 0) console.log('Este proyecto no tiene secretos registrados.');
    for (const name of names) console.log(`${name}: ${name in values ? 'tiene valor' : 'falta el valor'}`);
    process.exitCode = names.every((n) => n in values) ? 0 : 1;
  } else if (mode === '--init') {
    process.exitCode = init(projectDir, config, rest);
  } else if (mode === '--set') {
    process.exitCode = setInKeychain(config, rest[0]);
  } else if (mode === '--' && rest.length > 0) {
    run(projectDir, config, rest);
  } else {
    console.error('Uso: with-secrets.mjs [--project carpeta] (--list | --check | --init NOMBRE... | --set NOMBRE | -- comando)');
    process.exitCode = 2;
  }
}

if (process.argv[1] && import.meta.url === new URL(`file://${path.resolve(process.argv[1])}`).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
