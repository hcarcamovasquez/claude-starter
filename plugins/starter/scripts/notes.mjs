#!/usr/bin/env node
// Notas del proyecto: comprueba que los documentos de docs/ tengan su bloque de
// propiedades y enlaces válidos, y convierte las notas antiguas.
//
//   node notes.mjs --check [carpeta]            revisa; falla si hay problemas
//   node notes.mjs --migrate [carpeta]          muestra qué notas convertiría
//   node notes.mjs --migrate --write [carpeta]  las convierte
//
// El formato está en shared/notes-format.md.

import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';
import { readDefinition } from './config-file.mjs';

const TYPES = ['decision', 'note', 'issue', 'idea', 'index', 'rules', 'requirements', 'open-decisions', 'commitments', 'external-tasks'];
// De dónde sale un requerimiento: lo dijo la persona, lo propuso otro (un
// documento, otra conversación, un asistente) o lo supuso el asistente.
export const ORIGINS = ['persona', 'propuesta', 'supuesto'];
const DECIDERS = ['persona', 'asistente'];
const STATUS = { decision: ['vigente', 'reemplazada'], issue: ['abierta', 'en curso', 'cerrada'] };
const KINDS = ['requerimiento', 'error', 'vulnerabilidad', 'regla'];
const PRIORITIES = ['alta', 'media', 'baja'];
const LISTS = ['tags', 'aliases', 'related'];
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function markdownFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) out.push(...markdownFiles(full));
    else if (name.endsWith('.md')) out.push(full);
  }
  return out;
}

// Las filas de la primera tabla que tenga una columna con ese título.
export function tableColumn(body, title) {
  const rows = body.split('\n').filter((l) => l.trim().startsWith('|')).map((l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));
  const head = rows.findIndex((r) => r.some((c) => c.toLowerCase() === title.toLowerCase()));
  if (head === -1) return null;
  const col = rows[head].findIndex((c) => c.toLowerCase() === title.toLowerCase());
  return rows.slice(head + 1).filter((r) => !r.every((c) => /^:?-+:?$/.test(c) || c === '')).map((r) => ({ first: r[0] ?? '', value: (r[col] ?? '').toLowerCase() }));
}

// El texto de una sección, sin los avisos de la plantilla.
function section(body, title) {
  const m = body.match(new RegExp(`^## ${title}\\s*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, 'm'));
  return m ? m[1].replace(/\{\{[\s\S]*?\}\}/g, '').trim() : null;
}

const unquote = (v) => v.replace(/^(["'])(.*)\1$/, '$2');

// Lee el bloque de propiedades: solo "clave: valor" y listas simples.
export function parseNote(text) {
  const lines = text.split('\n');
  if (lines[0] !== '---') return { props: null, body: text };
  const end = lines.indexOf('---', 1);
  if (end === -1) return { props: null, body: text, broken: true };
  const props = {};
  const errors = [];
  let list = null;
  for (const line of lines.slice(1, end)) {
    if (line.trim() === '') continue;
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item) {
      if (list) props[list].push(unquote(item[1].trim()));
      else errors.push(`línea suelta: ${line.trim()}`);
      continue;
    }
    const pair = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (!pair) {
      errors.push(`no se entiende la línea: ${line.trim()}`);
      continue;
    }
    const [, key, value] = pair;
    if (key in props) errors.push(`propiedad repetida: ${key}`);
    if (value === '') {
      props[key] = [];
      list = key;
    } else {
      const inline = value.match(/^\[(.*)\]$/);
      props[key] = inline && !value.startsWith('[[') ? inline[1].split(',').map((v) => unquote(v.trim())).filter(Boolean) : unquote(value);
      list = null;
    }
  }
  return { props, body: lines.slice(end + 1).join('\n'), errors };
}

function inferType(file) {
  const rel = file.split(path.sep).join('/');
  if (/\/README\.md$/.test(rel)) return 'index';
  if (/\/issues\//.test(rel)) return 'issue';
  if (/\/decisions\//.test(rel)) return 'decision';
  if (/\/rules\.md$/.test(rel)) return 'rules';
  if (/\/idea\.md$/.test(rel)) return 'idea';
  return 'note';
}

// definition: el registro de la definición del proyecto, si existe. Con él se
// exige además lo que hace falta para no construir sobre supuestos.
export function checkNotes(docsDir, definition = null) {
  let requirements = 0;
  let assumptions = 0;
  let proposals = 0;
  const files = markdownFiles(docsDir);
  const names = new Map();
  for (const file of files) {
    const name = path.basename(file, '.md');
    names.set(name, [...(names.get(name) ?? []), file]);
  }
  const problems = [];
  for (const file of files) {
    const rel = path.relative(docsDir, file);
    const say = (text) => problems.push(`${rel}: ${text}`);
    const text = readFileSync(file, 'utf8');
    const parsed = parseNote(text);
    const { props, broken, errors } = parsed;
    // Los ejemplos dentro de comentarios y de bloques de código no son enlaces.
    const body = parsed.body.replace(/<!--[\s\S]*?-->/g, '').replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
    if (broken) { say('el bloque de propiedades no se cierra con ---'); continue; }
    if (!props) { say('no tiene bloque de propiedades'); continue; }
    for (const error of errors) say(error);
    if (!TYPES.includes(props.type)) say(`type debe ser uno de: ${TYPES.join(', ')}`);
    if (!DATE.test(props.created ?? '')) say('created debe ser una fecha AAAA-MM-DD');
    if (props.updated !== undefined && !DATE.test(props.updated)) say('updated debe ser una fecha AAAA-MM-DD');
    for (const key of LISTS) {
      if (props[key] !== undefined && !Array.isArray(props[key])) say(`${key} debe ser una lista`);
    }
    const tags = Array.isArray(props.tags) ? props.tags : [];
    if (tags.length === 0) say('falta al menos una etiqueta en tags');
    for (const tag of tags) {
      if (tag.startsWith('#')) say(`la etiqueta ${tag} va sin #`);
      else if (!/^[\p{L}\p{N}_/-]+$/u.test(tag) || !/[^\d]/.test(tag)) say(`etiqueta no válida: ${tag}`);
    }
    if (STATUS[props.type] && !STATUS[props.type].includes(props.status)) {
      say(`status debe ser uno de: ${STATUS[props.type].join(', ')}`);
    }
    if (props.type === 'decision') {
      if (props.decided_by !== undefined && !DECIDERS.includes(props.decided_by)) say(`decided_by debe ser uno de: ${DECIDERS.join(', ')}`);
      else if (definition && props.decided_by === undefined) say('falta decided_by: quién tomó la decisión (persona o asistente)');
    }
    if (props.type === 'requirements') {
      const rows = tableColumn(body, 'Origen');
      if (!rows) say('falta la tabla de requerimientos con la columna Origen');
      for (const row of rows ?? []) {
        requirements += 1;
        if (!ORIGINS.includes(row.value)) say(`el requerimiento "${row.first}" no dice su origen (${ORIGINS.join(', ')})`);
        else if (row.value === 'supuesto') assumptions += 1;
        else if (row.value === 'propuesta') proposals += 1;
      }
    }
    if (definition && props.type === 'issue' && ['en curso', 'cerrada'].includes(props.status) && !section(body, 'Plan')) {
      say('está en curso o cerrada y no tiene plan escrito');
    }
    if (props.type === 'issue') {
      if (!KINDS.includes(props.kind)) say(`kind debe ser uno de: ${KINDS.join(', ')}`);
      if (!PRIORITIES.includes(props.priority)) say(`priority debe ser uno de: ${PRIORITIES.join(', ')}`);
    }
    const links = [...(Array.isArray(props.related) ? props.related : []), ...(body.match(/\[\[[^\]]+\]\]/g) ?? [])];
    for (const link of links) {
      const target = link.replace(/^\[\[|\]\]$/g, '').split(/[|#]/)[0].trim();
      if (!link.startsWith('[[')) say(`related: "${link}" debe ser un enlace [[nombre]]`);
      else if (!names.has(path.basename(target))) say(`el enlace [[${target}]] no lleva a ninguna nota`);
    }
    for (const [, target] of body.matchAll(/\]\((?!https?:|mailto:|#)([^)\s]+\.md)(#[^)]*)?\)/g)) {
      if (!existsSync(path.resolve(path.dirname(file), decodeURI(target)))) say(`el enlace a ${target} no lleva a ningún archivo`);
    }
  }
  for (const [name, list] of names) {
    if (name !== 'README' && list.length > 1) problems.push(`nombre repetido "${name}": ${list.map((f) => path.relative(docsDir, f)).join(', ')}`);
  }
  if (definition?.status === 'approved' && requirements === 0) {
    problems.push('La definición está aprobada pero no hay requerimientos escritos (docs/knowledge/requirements.md).');
  }
  return { files: files.length, problems, requirements, assumptions, proposals };
}

// Convierte una nota antigua: pasa las líneas "- Clave: valor" del principio a
// propiedades. Devuelve el texto nuevo, o null si la nota ya tiene bloque.
export function migrateNote(text, file, today) {
  if (text.startsWith('---\n')) return null;
  const type = inferType(file);
  const old = {};
  const lines = text.split('\n');
  const kept = [];
  let inHeader = true;
  for (const line of lines) {
    const m = inHeader && line.match(/^- (Tipo|Importancia|Estado|Fecha):\s*(.+)$/);
    if (m) { old[m[1]] = m[2].trim(); continue; }
    if (inHeader && /^## /.test(line)) inHeader = false;
    kept.push(line);
  }
  const title = (lines.find((l) => /^# /.test(l)) ?? '').slice(2).trim();
  const fm = ['---', `type: ${type}`];
  if (type === 'issue') {
    fm.push(`kind: ${(old.Tipo ?? 'requerimiento').toLowerCase()}`);
    fm.push(`status: ${(old.Estado ?? 'abierta').toLowerCase()}`);
    fm.push(`priority: ${(old.Importancia ?? 'media').toLowerCase()}`);
  }
  if (type === 'decision') fm.push(`status: ${/^reemplazada/i.test(old.Estado ?? '') ? 'reemplazada' : 'vigente'}`);
  fm.push(`created: ${DATE.test(old.Fecha ?? '') ? old.Fecha : today}`);
  if (title) fm.push('aliases:', `  - ${/[:#\[\]{}]|^["'&*!|>%@`-]/.test(title) ? JSON.stringify(title) : title}`);
  const firstTag = { issue: 'incidencia', decision: 'decision', note: 'nota', idea: 'idea', index: 'indice', rules: 'reglas' }[type];
  fm.push('tags:', `  - ${firstTag}`);
  if (type === 'issue') fm.push(`  - incidencia/${(old.Tipo ?? 'requerimiento').toLowerCase()}`);
  fm.push('---', '');
  return `${fm.join('\n')}\n${kept.join('\n').replace(/^\n+/, '').replace(/\n{3,}/g, '\n\n')}`;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const args = process.argv.slice(2);
  const flags = args.filter((a) => a.startsWith('--'));
  const root = path.resolve(args.find((a) => !a.startsWith('--')) ?? process.env.CLAUDE_PROJECT_DIR ?? process.cwd());
  const docs = path.join(root, 'docs');
  if (!existsSync(docs)) {
    console.log('Este proyecto no tiene carpeta docs/: no hay notas que revisar.');
    process.exit(0);
  }
  if (flags.includes('--migrate')) {
    const write = flags.includes('--write');
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    let count = 0;
    for (const file of markdownFiles(docs)) {
      const next = migrateNote(readFileSync(file, 'utf8'), file, today);
      if (next === null) continue;
      count += 1;
      if (write) writeFileSync(file, next);
      console.log(`${write ? 'Convertida' : 'Se convertiría'}: ${path.relative(root, file)}`);
    }
    console.log(count === 0 ? 'Todas las notas ya tienen su bloque de propiedades.' : write ? `${count} nota(s) convertida(s). Revisa las etiquetas y los enlaces.` : `${count} nota(s) por convertir. Repite con --write para hacerlo.`);
    process.exit(0);
  }
  const { files, problems, assumptions, proposals } = checkNotes(docs, readDefinition(root));
  for (const problem of problems) console.log(problem);
  if (assumptions > 0) console.log(`Aviso: ${assumptions} requerimiento(s) son supuestos del asistente, sin confirmar por la persona.`);
  if (proposals > 0) console.log(`Aviso: ${proposals} requerimiento(s) vienen de una propuesta de otro, sin confirmar por la persona.`);
  console.log(problems.length === 0 ? `Las ${files} notas de docs/ están bien.` : `\n${problems.length} problema(s) en las notas de docs/.`);
  process.exit(problems.length === 0 ? 0 : 1);
}
