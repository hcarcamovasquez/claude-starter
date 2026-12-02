// Estado de las comprobaciones del proyecto: cuándo se corrieron por última vez y
// con qué resultado. Lo escribe run-checks.mjs y lo lee el guard.

import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

// El resultado se guarda fuera del proyecto, para no ensuciarlo.
export function stampPath(projectDir) {
  const id = createHash('sha256').update(path.resolve(projectDir)).digest('hex').slice(0, 16);
  return path.join(tmpdir(), `starter-checks-${id}.json`);
}

export function writeStamp(projectDir, failed) {
  writeFileSync(stampPath(projectDir), JSON.stringify({ time: Date.now(), failed }));
}

// Archivos nuevos o modificados que git aún no ha guardado.
export function pendingFiles(cwd) {
  try {
    const out = execFileSync('git', ['status', '--porcelain', '-uall'], {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 5000,
    });
    return out
      .split('\n')
      .filter(Boolean)
      .map((line) => line.slice(3).split(' -> ').pop().replace(/^"|"$/g, ''));
  } catch {
    return [];
  }
}

// passed: se corrieron después del último cambio y pasaron.
// failed: se corrieron y alguna falló.
// stale: hubo cambios después de la última vez que se corrieron.
// missing: nunca se han corrido.
export function checksState(projectDir) {
  let stamp;
  try {
    stamp = JSON.parse(readFileSync(stampPath(projectDir), 'utf8'));
  } catch {
    return { status: 'missing', failed: [] };
  }
  for (const file of pendingFiles(projectDir)) {
    try {
      if (statSync(path.join(projectDir, file)).mtimeMs > stamp.time) return { status: 'stale', failed: [] };
    } catch {
      // Archivo borrado: no cuenta.
    }
  }
  const failed = Array.isArray(stamp.failed) ? stamp.failed : [];
  return failed.length > 0 ? { status: 'failed', failed } : { status: 'passed', failed: [] };
}
