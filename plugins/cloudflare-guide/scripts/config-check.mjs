#!/usr/bin/env node
// Comprueba la configuración de Cloudflare de un proyecto.
//
//   node config-check.mjs [carpeta-del-proyecto]
//
// Lee .claude/cloudflare-guide.json. Todo es opcional: cada proyecto decide qué
// prácticas de la guía sigue.
//   {
//     "project": "tk",                     nombre corto del proyecto, para los nombres
//     "environments": ["main", "qa"],      los ambientes que usa este proyecto
//     "files": ["apps/api/wrangler.jsonc"],  si no está, se buscan solos, sin las
//                                          carpetas de pruebas
//     "rules": {                           cada una se puede apagar con false
//       "naming": true,        nombres: proyecto-qué-ambiente (necesita "project")
//       "secrets": true,       ningún secreto escrito en "vars"
//       "migrations": true,    cada clase de Durable Object declarada
//       "environments": true,  cada ambiente declara sus propias conexiones
//       "provisioning": true,  avisa de recursos sin identificador, que se crean solos al publicar
//       "observability": true, registros no apagados
//       "compatibility": true  fecha de compatibilidad declarada
//     }
//   }

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';

// Quita comentarios y comas finales de un JSON con comentarios, respetando los textos.
export function parseJsonc(text) {
  let out = '';
  let i = 0;
  let inString = false;
  while (i < text.length) {
    const c = text[i];
    const next = text[i + 1];
    if (inString) {
      out += c;
      if (c === '\\') {
        out += next ?? '';
        i += 2;
        continue;
      }
      if (c === '"') inString = false;
      i += 1;
    } else if (c === '"') {
      inString = true;
      out += c;
      i += 1;
    } else if (c === '/' && next === '/') {
      while (i < text.length && text[i] !== '\n') i += 1;
    } else if (c === '/' && next === '*') {
      i += 2;
      while (i < text.length && !(text[i] === '*' && text[i + 1] === '/')) i += 1;
      i += 2;
    } else {
      out += c;
      i += 1;
    }
  }
  // Comas antes de un cierre, fuera de textos (ya no quedan comentarios).
  let clean = '';
  inString = false;
  for (let j = 0; j < out.length; j += 1) {
    const c = out[j];
    if (inString) {
      clean += c;
      if (c === '\\') {
        clean += out[j + 1] ?? '';
        j += 1;
      } else if (c === '"') inString = false;
    } else if (c === '"') {
      inString = true;
      clean += c;
    } else if (c === ',') {
      let k = j + 1;
      while (k < out.length && /\s/.test(out[k])) k += 1;
      if (out[k] !== '}' && out[k] !== ']') clean += c;
    } else {
      clean += c;
    }
  }
  return JSON.parse(clean);
}

const TEST_DIR = /^(tests?|__tests__|e2e|fixtures?|examples?)$/i;

// Busca los archivos de configuración del proyecto, sin entrar a dependencias.
export function findConfigs(root, depth = 4, dir = root, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || name.startsWith('.')) continue;
    // Las configuraciones de prueba no se publican: no se revisan.
    if (TEST_DIR.test(name)) continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) {
      if (depth > 0) findConfigs(root, depth - 1, full, out);
    } else if (/^wrangler\.(jsonc|json|toml)$/.test(name)) {
      out.push(path.relative(root, full));
    }
  }
  return out;
}

// Las conexiones que un ambiente no hereda de la configuración general.
const BINDINGS = [
  'vars', 'kv_namespaces', 'd1_databases', 'r2_buckets', 'durable_objects', 'queues', 'services',
  'workflows', 'ai', 'vectorize', 'hyperdrive', 'analytics_engine_datasets', 'send_email', 'browser',
];
const SECRET_NAME = /(SECRET|TOKEN|PASSWORD|PASSWD|PRIVATE_KEY|API_?KEY|CREDENTIAL)/i;

const list = (value) => (Array.isArray(value) ? value : []);

function migratedClasses(blocks) {
  const live = new Set();
  const tags = [];
  for (const m of blocks) {
    if (m.tag) tags.push(m.tag);
    for (const c of [...list(m.new_sqlite_classes), ...list(m.new_classes)]) live.add(c);
    for (const r of list(m.renamed_classes)) {
      live.delete(r.from);
      live.add(r.to);
    }
    for (const c of list(m.deleted_classes)) live.delete(c);
  }
  return { live, tags };
}

// Los nombres de recursos que se pueden leer de una sección de la configuración.
function resourceNames(section) {
  const names = [];
  for (const d of list(section.d1_databases)) if (d.database_name) names.push(['base D1', d.database_name]);
  for (const b of list(section.r2_buckets)) if (b.bucket_name) names.push(['bucket R2', b.bucket_name]);
  for (const q of list(section.queues?.producers)) if (q.queue) names.push(['cola', q.queue]);
  for (const q of list(section.queues?.consumers)) if (q.queue) names.push(['cola', q.queue]);
  for (const w of list(section.workflows)) if (w.name) names.push(['workflow', w.name]);
  return names;
}

export function checkFile(file, config, guide = {}) {
  const problems = [];
  const rule = (name) => guide.rules?.[name] !== false;
  const say = (text) => problems.push(`${file}: ${text}`);
  const envs = Object.entries(config.env ?? {});

  if (rule('compatibility') && !config.compatibility_date) {
    say('falta "compatibility_date". Sin esa fecha, el comportamiento del Worker puede cambiar solo.');
  }
  // En un Worker nuevo los registros vienen activos aunque no se declaren, así
  // que solo es un problema cuando están apagados a propósito.
  if (rule('observability') && config.observability?.enabled === false) {
    say('los registros están apagados ("observability": { "enabled": false }). Sin ellos no se puede ver qué falló.');
  }

  if (rule('secrets')) {
    for (const [where, section] of [['', config], ...envs.map(([n, s]) => [` del ambiente "${n}"`, s])]) {
      for (const [key, value] of Object.entries(section.vars ?? {})) {
        if (SECRET_NAME.test(key) && typeof value === 'string' && value !== '') {
          say(`"${key}" en "vars"${where} parece un secreto y quedaría a la vista en el repositorio. Los secretos se guardan aparte, no en este archivo.`);
        }
      }
    }
  }

  if (rule('migrations')) {
    // Hay dos formas de declarar una clase: la nueva ("exports") y la anterior
    // ("migrations"). Un mismo Worker no puede usar las dos.
    const exported = (section) =>
      Object.entries(section.exports ?? {}).filter(([, e]) => e?.type === 'durable-object');
    const top = migratedClasses(list(config.migrations));
    const repeated = top.tags.filter((t, i) => top.tags.indexOf(t) !== i);
    if (repeated.length > 0) say(`hay etiquetas de migración repetidas: ${[...new Set(repeated)].join(', ')}.`);
    if (exported(config).length > 0 && list(config.migrations).length > 0) {
      say('declara clases de Durable Object en "exports" y también en "migrations". Un Worker solo puede usar una de las dos formas.');
    }
    for (const [where, section] of [['', config], ...envs.map(([n, s]) => [` del ambiente "${n}"`, s])]) {
      const live = new Set(section.migrations ? migratedClasses(list(section.migrations)).live : top.live);
      for (const [name, entry] of [...exported(config), ...exported(section)]) {
        if (entry.state === 'deleted') live.delete(name);
        else live.add(name);
      }
      for (const b of list(section.durable_objects?.bindings)) {
        if (b.script_name || !b.class_name) continue; // la clase vive en otro Worker
        if (!live.has(b.class_name)) {
          say(`la clase de Durable Object "${b.class_name}"${where} no está declarada en "exports" ni en "migrations". Sin eso, Cloudflare no la crea.`);
        }
      }
    }
  }

  if (rule('environments')) {
    // Los ambientes acordados tienen que existir en la configuración. La parte
    // principal cuenta como uno si el nombre del Worker termina en ese ambiente.
    const agreed = list(guide.environments);
    const declared = new Set(envs.map(([name]) => name));
    const undeclared = agreed.filter((e) => !declared.has(e) && !String(config.name ?? '').endsWith(`-${e}`));
    if (undeclared.length > 0) {
      say(`el proyecto acordó los ambientes ${agreed.join(', ')} y esta configuración no declara: ${undeclared.join(', ')}. Sin su sección en "env", publicar no distingue un ambiente de otro.`);
    }
    for (const [name, section] of envs) {
      const missing = BINDINGS.filter((key) => config[key] !== undefined && section[key] === undefined);
      if (missing.length > 0) {
        say(`el ambiente "${name}" no declara: ${missing.join(', ')}. Las conexiones no se heredan: ese ambiente quedaría sin ellas.`);
      }
    }
  }

  if (rule('naming') && guide.project) {
    const prefix = `${guide.project}-`;
    const known = list(guide.environments);
    const check = (kind, value, env) => {
      if (!value.startsWith(prefix)) {
        say(`${kind} "${value}" no empieza con "${prefix}". Convención del proyecto: proyecto-qué-ambiente.`);
      } else if (env && !value.endsWith(`-${env}`)) {
        say(`${kind} "${value}" es del ambiente "${env}" pero no termina en "-${env}".`);
      } else if (!env && known.length > 0 && !known.some((e) => value.endsWith(`-${e}`))) {
        say(`${kind} "${value}" no termina en un ambiente conocido (${known.join(', ')}).`);
      }
    };
    if (config.name && !config.name.startsWith(prefix)) {
      say(`el Worker "${config.name}" no empieza con "${prefix}".`);
    }
    for (const [kind, value] of resourceNames(config)) check(kind, value, null);
    for (const [name, section] of envs) {
      if (known.length > 0 && !known.includes(name)) {
        say(`el ambiente "${name}" no está entre los del proyecto (${known.join(', ')}).`);
      }
      if (section.name) check('el Worker', section.name, name);
      for (const [kind, value] of resourceNames(section)) check(kind, value, name);
    }
  }
  return problems;
}

// Lo que se ve mirando más allá del archivo: cómo se publica y qué recursos
// todavía no existen. Devuelve problemas y notas.
export function checkPublishing(file, config, guide = {}, scripts = {}) {
  const problems = [];
  const notes = [];
  const rule = (name) => guide.rules?.[name] !== false;
  const agreed = list(guide.environments);
  const envs = Object.entries(config.env ?? {});
  const topIsEnv = agreed.some((e) => String(config.name ?? '').endsWith(`-${e}`));

  // Publicar sin decir a qué ambiente: sale el Worker de la parte principal,
  // que no es ninguno de los ambientes acordados.
  if (rule('environments') && agreed.length > 0 && envs.length > 0 && !topIsEnv) {
    for (const [name, script] of Object.entries(scripts)) {
      if (typeof script !== 'string') continue;
      for (const part of script.split(/&&|\|\||;/)) {
        if (!/\bwrangler\s+(deploy|versions\s+(upload|deploy))\b/.test(part)) continue;
        if (/(\s--env[=\s]|\s-e\s|CLOUDFLARE_ENV=|\s--dry-run\b)/.test(` ${part}`)) continue;
        problems.push(`${file}: el comando "${name}" publica sin decir a qué ambiente. Así se publicaría "${config.name ?? 'el Worker principal'}", que no es ninguno de los acordados (${agreed.join(', ')}). Agrega --env con el ambiente.`);
      }
    }
  }

  // Un recurso sin identificador se crea solo al publicar.
  if (rule('provisioning')) {
    const sections = envs.length > 0 ? envs : [[null, config]];
    for (const [env, section] of sections) {
      const missing = [
        ...list(section.d1_databases).filter((d) => !d.database_id).map((d) => `la base D1 "${d.database_name ?? d.binding}"`),
        ...list(section.kv_namespaces).filter((k) => !k.id).map((k) => `el espacio KV "${k.binding}"`),
      ];
      for (const what of missing) {
        notes.push(`${file}: ${what}${env ? ` del ambiente "${env}"` : ''} no tiene identificador. Al publicar, Wrangler la crea por su cuenta y escribe el identificador en este archivo. Si prefieres decidirlo tú, créala antes y anota su identificador.`);
      }
    }
  }
  return { problems, notes };
}

export function checkProject(root, guide = {}) {
  const problems = [];
  const notes = [];
  const files = guide.files ?? findConfigs(root);
  let checked = 0;
  for (const file of files) {
    const full = path.resolve(root, file);
    if (!existsSync(full)) {
      problems.push(`${file}: no existe.`);
    } else if (file.endsWith('.toml')) {
      notes.push(`${file}: está en formato TOML y esta comprobación solo lee JSON. Revísalo a mano.`);
    } else {
      try {
        const config = parseJsonc(readFileSync(full, 'utf8'));
        problems.push(...checkFile(file, config, guide));
        let scripts = {};
        try {
          scripts = JSON.parse(readFileSync(path.join(path.dirname(full), 'package.json'), 'utf8')).scripts ?? {};
        } catch {
          // Sin package.json al lado: no hay comandos que revisar.
        }
        const publishing = checkPublishing(file, config, guide, scripts);
        problems.push(...publishing.problems);
        notes.push(...publishing.notes);
        checked += 1;
      } catch (error) {
        problems.push(`${file}: no se pudo leer (${error.message}).`);
      }
    }
  }
  if (guide.rules?.naming !== false && !guide.project) {
    notes.push('Los nombres no se revisan: falta "project" en .claude/cloudflare-guide.json.');
  }
  return { files: files.length, checked, problems, notes };
}

function main() {
  const root = path.resolve(process.argv[2] || process.cwd());
  const guideFile = path.join(root, '.claude/cloudflare-guide.json');
  let guide = {};
  if (existsSync(guideFile)) {
    try {
      guide = JSON.parse(readFileSync(guideFile, 'utf8'));
    } catch (error) {
      console.error(`No se pudo leer .claude/cloudflare-guide.json: ${error.message}`);
      process.exit(1);
    }
  }
  const result = checkProject(root, guide);
  if (result.files === 0) {
    console.log('No se encontró ningún archivo de configuración de Cloudflare en este proyecto.');
    process.exit(0);
  }
  for (const note of result.notes) console.log(`Nota: ${note}`);
  if (result.problems.length === 0) {
    console.log(`Configuración de Cloudflare: ${result.checked} archivo(s) revisado(s), sin problemas.`);
    process.exit(0);
  }
  console.log(`Configuración de Cloudflare: ${result.problems.length} problema(s) en ${result.checked} archivo(s).`);
  for (const problem of result.problems) console.log(`  - ${problem}`);
  process.exit(1);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
