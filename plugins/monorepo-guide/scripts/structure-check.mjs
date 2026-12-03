#!/usr/bin/env node
// Comprueba la estructura de un monorepo.
//
//   node structure-check.mjs [carpeta-del-proyecto]
//
// Lee .claude/monorepo-guide.json. Todo es opcional: cada proyecto decide qué
// prácticas de la guía sigue.
//   {
//     "scope": "@atenda",        prefijo de los nombres de los paquetes
//     "rules": {                 cada una se puede apagar con false
//       "layout": true,      existen apps/ y packages/, y el espacio de trabajo los declara
//       "root": true,        la raíz no tiene código de una pieza
//       "names": true,       cada paquete se llama prefijo/carpeta (necesita "scope")
//       "internal": true,    un paquete depende de otro del proyecto con workspace:
//       "migrations": true,  las migraciones van en migrations/[base]/, en la raíz
//       "db": true,          packages/db/[base]/ con schemas/ y queries/ separados
//       "tests": true,       las pruebas van al lado del código, no en carpetas aparte
//       "tools": true        un solo gestor de paquetes
//     }
//   }

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';

const SKIP = new Set(['node_modules', 'dist', 'build', '.git']);
const LOCKS = { 'pnpm-lock.yaml': 'pnpm', 'package-lock.json': 'npm', 'yarn.lock': 'yarn', 'bun.lock': 'bun', 'bun.lockb': 'bun' };
const TEST_DIRS = new Set(['test', 'tests', '__tests__']);

const isDir = (p) => existsSync(p) && statSync(p).isDirectory();
const dirs = (p) => (isDir(p) ? readdirSync(p).filter((n) => !n.startsWith('.') && !SKIP.has(n) && isDir(path.join(p, n))) : []);
const files = (p) => (isDir(p) ? readdirSync(p).filter((n) => !isDir(path.join(p, n))) : []);

function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

// Las carpetas que el espacio de trabajo declara como paquetes.
export function workspaceGlobs(root) {
  const globs = [];
  const yaml = path.join(root, 'pnpm-workspace.yaml');
  if (existsSync(yaml)) {
    let inside = false;
    for (const line of readFileSync(yaml, 'utf8').split('\n')) {
      if (/^packages\s*:/.test(line)) inside = true;
      else if (inside && /^\s+-\s+/.test(line)) globs.push(line.replace(/^\s+-\s+/, '').replace(/["']/g, '').trim());
      else if (inside && /^\S/.test(line)) inside = false;
    }
  }
  // pnpm solo lee su propio archivo: no mira "workspaces" del package.json.
  if (existsSync(yaml) || existsSync(path.join(root, 'pnpm-lock.yaml'))) return globs;
  const pkg = readJson(path.join(root, 'package.json'));
  const ws = Array.isArray(pkg?.workspaces) ? pkg.workspaces : pkg?.workspaces?.packages;
  if (Array.isArray(ws)) globs.push(...ws);
  return globs;
}

// Los paquetes del proyecto: cada carpeta de apps/ y packages/ con package.json.
function members(root) {
  const out = [];
  for (const group of ['apps', 'packages']) {
    for (const name of dirs(path.join(root, group))) {
      const dir = path.join(root, group, name);
      const pkg = readJson(path.join(dir, 'package.json'));
      // Una carpeta sin package.json que agrupa paquetes: cuentan los de adentro.
      const inner = pkg ? [] : dirs(dir).filter((n) => existsSync(path.join(dir, n, 'package.json')));
      if (inner.length > 0) {
        for (const n of inner) {
          out.push({ group, name: n, dir: path.join(dir, n), rel: `${group}/${name}/${n}`, pkg: readJson(path.join(dir, n, 'package.json')), nested: true });
        }
      } else {
        out.push({ group, name, dir, rel: `${group}/${name}`, pkg });
      }
    }
  }
  return out;
}

function findDirs(start, wanted, depth, out = []) {
  for (const name of dirs(start)) {
    const full = path.join(start, name);
    if (wanted.has(name)) out.push(full);
    else if (depth > 0) findDirs(full, wanted, depth - 1, out);
  }
  return out;
}

export function checkMonorepo(root, guide = {}) {
  const problems = [];
  const notes = [];
  const rule = (name) => guide.rules?.[name] !== false;
  const rel = (p) => path.relative(root, p).split(path.sep).join('/');
  const all = members(root);
  const rootPkg = readJson(path.join(root, 'package.json'));

  if (rule('layout')) {
    for (const group of ['apps', 'packages']) {
      if (!isDir(path.join(root, group))) problems.push(`falta la carpeta ${group}/. Un monorepo las tiene las dos desde el primer día, aunque una parta casi vacía.`);
    }
    const globs = workspaceGlobs(root);
    if (globs.length === 0) {
      problems.push('el espacio de trabajo no declara sus paquetes. Sin eso el gestor de paquetes ve un solo paquete, no un monorepo.');
    } else {
      for (const group of ['apps', 'packages']) {
        if (isDir(path.join(root, group)) && !globs.some((g) => g.replace(/^\.\//, '').startsWith(`${group}/`))) {
          problems.push(`el espacio de trabajo no incluye ${group}/* entre sus paquetes.`);
        }
      }
    }
    for (const m of all) {
      if (!m.pkg) problems.push(`${m.rel} no tiene package.json: no es un paquete del espacio de trabajo.`);
    }
  }

  if (rule('root')) {
    for (const name of ['src', 'lib', 'app', 'worker', 'server', 'client']) {
      if (isDir(path.join(root, name))) problems.push(`${name}/ está en la raíz. El código de una pieza va dentro de apps/ o de packages/.`);
    }
    const deps = Object.keys(rootPkg?.dependencies ?? {});
    if (deps.length > 0) {
      problems.push(`el package.json de la raíz tiene dependencias de una aplicación (${deps.slice(0, 4).join(', ')}${deps.length > 4 ? '...' : ''}). Van en la app o el paquete que las usa.`);
    }
  }

  if (rule('names')) {
    if (!guide.scope) {
      notes.push('Los nombres no se revisan: falta "scope" en .claude/monorepo-guide.json.');
    } else {
      for (const m of all) {
        const expected = `${guide.scope}/${m.name}`;
        if (m.pkg && !m.nested && m.pkg.name !== expected) problems.push(`${m.rel} se llama "${m.pkg.name ?? ''}" y debería llamarse "${expected}".`);
      }
    }
  }

  const lockManagers = [...new Set(files(root).filter((n) => LOCKS[n]).map((n) => LOCKS[n]))];
  if (rule('internal') && lockManagers.length === 1 && lockManagers[0] === 'npm') {
    notes.push('Las dependencias internas no se revisan: la documentación de npm no describe "workspace:*".');
  } else if (rule('internal')) {
    const names = new Set(all.map((m) => m.pkg?.name).filter(Boolean));
    for (const m of all) {
      for (const key of ['dependencies', 'devDependencies', 'peerDependencies']) {
        for (const [dep, version] of Object.entries(m.pkg?.[key] ?? {})) {
          if (names.has(dep) && !String(version).startsWith('workspace:')) {
            problems.push(`${m.rel} depende de "${dep}" con "${version}". Un paquete del mismo proyecto se pide con "workspace:*".`);
          }
        }
      }
    }
  }

  if (rule('migrations')) {
    const rootMigrations = path.join(root, 'migrations');
    const loose = files(rootMigrations).filter((n) => !/^(readme\.md|\.gitkeep)$/i.test(n));
    if (loose.length > 0) {
      problems.push(`migrations/ tiene archivos sueltos (${loose.slice(0, 3).join(', ')}${loose.length > 3 ? '...' : ''}). Cada base tiene su carpeta: migrations/[base]/.`);
    }
    for (const m of all) {
      for (const found of findDirs(m.dir, new Set(['migrations']), 3)) {
        problems.push(`${rel(found)} está dentro de un paquete. Las migraciones van en la raíz, en migrations/[base]/.`);
      }
    }
  }

  if (rule('db')) {
    const db = path.join(root, 'packages/db');
    if (isDir(db)) {
      const bases = dirs(db).filter((n) => !['src', 'schemas', 'queries'].includes(n));
      for (const single of ['schemas', 'queries']) {
        if (isDir(path.join(db, single))) problems.push(`packages/db/${single}/ no dice de qué base es. Va dentro de la base: packages/db/[base]/${single}/.`);
      }
      for (const base of bases) {
        for (const part of ['schemas', 'queries']) {
          const dir = path.join(db, base, part);
          const single = files(path.join(db, base)).find((n) => new RegExp(`^(${part}|${part.replace(/s$/, '')})\\.[a-z]+$`, 'i').test(n));
          if (single) problems.push(`packages/db/${base}/${single} junta todo en un archivo. Va separado en packages/db/${base}/${part}/, un archivo o carpeta por tema.`);
          else if (!isDir(dir)) problems.push(`falta packages/db/${base}/${part}/.`);
        }
      }
      for (const base of dirs(path.join(root, 'migrations'))) {
        if (!bases.includes(base)) problems.push(`migrations/${base}/ no tiene su definición en packages/db/${base}/.`);
      }
      for (const base of bases) {
        if (isDir(path.join(root, 'migrations')) && !isDir(path.join(root, 'migrations', base))) {
          notes.push(`packages/db/${base}/ no tiene carpeta en migrations/${base}/. Está bien si esa base no usa archivos de migración.`);
        }
      }
    }
  }

  if (rule('tests')) {
    const apart = [...dirs(root).filter((n) => TEST_DIRS.has(n)).map((n) => path.join(root, n))];
    for (const m of all) apart.push(...findDirs(m.dir, TEST_DIRS, 2));
    for (const found of apart) {
      problems.push(`${rel(found)}/ junta las pruebas aparte. Cada prueba va al lado del código que prueba.`);
    }
  }

  if (rule('tools')) {
    const managers = lockManagers;
    if (managers.length > 1) problems.push(`hay más de un gestor de paquetes en uso (${managers.join(', ')}). Un proyecto usa uno solo.`);
    if (managers.length === 1) {
      const others = ['npm', 'pnpm', 'yarn', 'bun'].filter((m) => m !== managers[0]);
      for (const [where, pkg] of [['package.json', rootPkg], ...all.map((m) => [`${m.rel}/package.json`, m.pkg])]) {
        for (const [name, script] of Object.entries(pkg?.scripts ?? {})) {
          const used = others.find((o) => new RegExp(`(^|[;&|]\\s*)${o}\\s+(run|install|exec|test|i)\\b`).test(String(script)));
          if (used) problems.push(`${where}: el comando "${name}" llama a ${used}, y el proyecto usa ${managers[0]}.`);
        }
      }
    }
  }

  return { members: all.length, problems, notes };
}

function main() {
  const root = path.resolve(process.argv[2] || process.env.CLAUDE_PROJECT_DIR || process.cwd());
  const guideFile = path.join(root, '.claude/monorepo-guide.json');
  let guide = {};
  if (existsSync(guideFile)) {
    guide = readJson(guideFile);
    if (!guide) {
      console.error('No se pudo leer .claude/monorepo-guide.json.');
      process.exit(1);
    }
  }
  const result = checkMonorepo(root, guide);
  for (const note of result.notes) console.log(`Nota: ${note}`);
  if (result.problems.length === 0) {
    console.log(`Estructura del monorepo: ${result.members} paquete(s) revisado(s), sin problemas.`);
    process.exit(0);
  }
  console.log(`Estructura del monorepo: ${result.problems.length} problema(s).`);
  for (const problem of result.problems) console.log(`  - ${problem}`);
  process.exit(1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) main();
