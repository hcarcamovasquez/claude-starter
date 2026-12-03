// El permiso para programar de una sesión. Lo da la persona al escribir la
// palabra «implementa» y dura lo que dura ese trabajo: se acaba cuando el
// asistente termina y lo construido ya quedó guardado.

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

// La palabra exacta, sin importar mayúsculas. «implementar» o «implementación»
// no cuentan. Vale si el mensaje empieza con ella o si es un mensaje corto que
// la contiene: así un texto largo pegado que la mencione no da el permiso.
export function saysImplement(prompt) {
  const text = String(prompt ?? '').trim();
  const word = /(^|[^\p{L}\p{N}_])implementa([^\p{L}\p{N}_]|$)/iu;
  if (!word.test(text)) return false;
  return /^[^\p{L}]*implementa([^\p{L}\p{N}_]|$)/iu.test(text) || text.length <= 300;
}

function file(sessionId) {
  const id = createHash('sha256').update(String(sessionId)).digest('hex').slice(0, 16);
  return path.join(tmpdir(), `starter-implement-${id}.json`);
}

export function readGrant(sessionId) {
  if (!sessionId) return null;
  try {
    return JSON.parse(readFileSync(file(sessionId), 'utf8'));
  } catch {
    return null;
  }
}

export function writeGrant(sessionId, grant) {
  if (sessionId) writeFileSync(file(sessionId), JSON.stringify(grant));
}

export function clearGrant(sessionId) {
  if (sessionId) rmSync(file(sessionId), { force: true });
}
