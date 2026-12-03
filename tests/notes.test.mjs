// Pruebas del formato de las notas del proyecto.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkNotes, migrateNote, parseNote } from '../plugins/starter/scripts/notes.mjs';

const TEMPLATES = path.join(path.dirname(fileURLToPath(import.meta.url)), '../plugins/starter/shared/templates');

function docs(files) {
  const dir = mkdtempSync(path.join(tmpdir(), 'notes-'));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    writeFileSync(path.join(dir, name), text);
  }
  return dir;
}

const ISSUE = `---
type: issue
kind: error
status: abierta
priority: alta
created: 2026-01-31
aliases:
  - La nave se sale
tags:
  - incidencia
  - incidencia/error
related:
  - "[[0001-tech-stack]]"
---

# La nave se sale

Ver [[0001-tech-stack|las tecnologías]].
`;
const DECISION = `---
type: decision
status: vigente
created: 2026-01-30
aliases:
  - Tecnologías
tags:
  - decision
---

# Tecnologías
`;

test('notas: una nota bien escrita pasa y sus enlaces se resuelven', () => {
  const dir = docs({ 'issues/0001-ship.md': ISSUE, 'knowledge/decisions/0001-tech-stack.md': DECISION });
  assert.deepEqual(checkNotes(dir).problems, []);
  assert.deepEqual(parseNote(ISSUE).props.related, ['[[0001-tech-stack]]']);
});

test('notas: detecta bloque ausente, valores no válidos y enlaces rotos', () => {
  const dir = docs({
    'issues/0001-ship.md': ISSUE.replace('status: abierta', 'status: pendiente').replace('  - incidencia\n', '  - "#incidencia"\n'),
    'knowledge/notes/plain.md': '# Sin bloque\n',
  });
  const text = checkNotes(dir).problems.join('\n');
  assert.match(text, /0001-ship\.md: status debe ser uno de/);
  assert.match(text, /va sin #/);
  assert.match(text, /\[\[0001-tech-stack\]\] no lleva a ninguna nota/);
  assert.match(text, /plain\.md: no tiene bloque de propiedades/);
});

test('notas: convierte una nota antigua y queda válida', () => {
  const old = '# La nave se sale\n\n- Tipo: error\n- Importancia: alta\n- Estado: en curso\n- Fecha: 2026-01-31\n\n## Qué pasa\n\nSe sale.\n';
  const next = migrateNote(old, path.join('docs', 'issues', '0001-ship.md'), '2026-02-01');
  const { props, body } = parseNote(next);
  assert.equal(props.kind, 'error');
  assert.equal(props.status, 'en curso');
  assert.equal(props.created, '2026-01-31');
  assert.deepEqual(props.tags, ['incidencia', 'incidencia/error']);
  assert.doesNotMatch(body, /- Tipo:/);
  assert.equal(migrateNote(next, 'docs/issues/0001-ship.md', '2026-02-01'), null);
  assert.deepEqual(checkNotes(docs({ 'issues/0001-ship.md': next })).problems, []);
});

test('notas: todas las plantillas de notas traen su bloque de propiedades', () => {
  for (const name of readdirSync(TEMPLATES).filter((f) => f.endsWith('.md') && f !== 'CLAUDE.md')) {
    const { props } = parseNote(readFileSync(path.join(TEMPLATES, name), 'utf8'));
    assert.ok(props, name);
    for (const key of ['type', 'created', 'tags', 'aliases']) assert.ok(key in props, `${name}: ${key}`);
  }
});
