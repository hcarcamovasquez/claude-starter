#!/usr/bin/env node
// Diagnóstico: revisa el estado del proyecto sin cambiar nada y lo cuenta en
// simple. Es el primer paso de la skill `help`: mirar antes de proponer.
//
//   node doctor.mjs [carpeta]
//
// Cada hallazgo es una línea "[nivel] qué pasa". Niveles: bien, aviso, problema.

import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { hasHarness, loadConfig } from './config-file.mjs';
import { checksState } from './checks-state.mjs';

export function diagnose(dir) {
  const findings = [];
  const add = (level, text) => findings.push({ level, text });
  const git = (...args) =>
    execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000 }).trim();
  const tryGit = (...args) => {
    try {
      return git(...args);
    } catch {
      return null;
    }
  };

  // ---- Control de versiones ----
  if (tryGit('--version') === null) {
    add('aviso', 'No está instalado git: no hay puntos de guardado ni vuelta atrás.');
  } else if (tryGit('rev-parse', '--git-dir') === null) {
    add('aviso', 'El proyecto no tiene puntos de guardado activados: no hay forma de deshacer.');
  } else {
    const gitDir = path.resolve(dir, git('rev-parse', '--git-dir'));
    const branch = tryGit('symbolic-ref', '--short', 'HEAD');
    if (branch) add('bien', `Estás en la rama "${branch}".`);
    else add('aviso', 'No hay una rama abierta: estás parado en un punto de guardado suelto.');

    const midway = [
      ['MERGE_HEAD', 'una unión de ramas'],
      ['rebase-merge', 'una puesta al día de la rama'],
      ['rebase-apply', 'una puesta al día de la rama'],
      ['CHERRY_PICK_HEAD', 'un traslado de un punto de guardado'],
      ['REVERT_HEAD', 'un deshacer'],
    ].find(([file]) => existsSync(path.join(gitDir, file)));
    if (midway) add('problema', `Quedó ${midway[1]} a medias. Hay que terminarla o cancelarla antes de seguir.`);

    const status = tryGit('status', '--porcelain') ?? '';
    const lines = status.split('\n').filter(Boolean);
    const conflicts = lines.filter((l) => /^(UU|AA|DD|AU|UA|DU|UD) /.test(l));
    if (conflicts.length > 0) {
      add('problema', `Hay ${conflicts.length} archivo(s) con choque sin resolver: ${conflicts.map((l) => l.slice(3)).join(', ')}.`);
    }
    const pending = lines.length - conflicts.length;
    if (pending > 0) add('aviso', `Hay ${pending} archivo(s) con cambios sin guardar.`);
    else if (conflicts.length === 0) add('bien', 'No hay cambios sin guardar.');

    if (branch) {
      const upstream = tryGit('rev-parse', '--abbrev-ref', `${branch}@{upstream}`);
      if (upstream === null) {
        if ((tryGit('remote') ?? '') === '') add('aviso', 'El proyecto no tiene copia en la nube: solo existe en este equipo.');
        else add('aviso', `La rama "${branch}" no se ha subido a la copia en la nube.`);
      } else {
        const [ahead, behind] = (tryGit('rev-list', '--left-right', '--count', `${branch}...${upstream}`) ?? '0\t0').split(/\s+/).map(Number);
        if (ahead > 0) add('aviso', `Hay ${ahead} punto(s) de guardado sin subir.`);
        if (behind > 0) add('aviso', `La copia en la nube tiene ${behind} punto(s) de guardado que no has traído. La última vez que se miró.`);
      }
      const agents = (tryGit('worktree', 'list', '--porcelain') ?? '')
        .split('\n')
        .filter((l) => l.startsWith('branch refs/heads/worktree-'))
        .map((l) => l.slice('branch refs/heads/'.length))
        .filter((b) => Number(tryGit('rev-list', '--count', `${branch}..${b}`) ?? 0) > 0);
      if (agents.length > 0) add('aviso', `Hay trabajo de agentes sin reunir en: ${agents.join(', ')}.`);
    }
    const stashes = (tryGit('stash', 'list') ?? '').split('\n').filter(Boolean).length;
    if (stashes > 0) add('aviso', `Hay ${stashes} grupo(s) de cambios guardados aparte, sin retomar.`);
  }

  // ---- El arnés ----
  if (!hasHarness(dir)) {
    add('aviso', 'Este proyecto no tiene las protecciones del arnés.');
  } else {
    for (const file of ['.claude/starter-guard.json', '.claude/starter-guard.local.json']) {
      const full = path.join(dir, file);
      if (!existsSync(full)) continue;
      try {
        JSON.parse(readFileSync(full, 'utf8'));
      } catch {
        add('problema', `El archivo de protecciones ${file} está mal escrito y no se puede leer.`);
      }
    }
    const { config, warnings } = loadConfig(dir);
    for (const warning of warnings) add('aviso', `Protecciones: ${warning}`);
    const off = Object.entries(config.rules).filter(([, level]) => level === 'allow').map(([rule]) => rule);
    if (off.length > 0) add('bien', `Protecciones sin confirmación: ${off.join(', ')}.`);
    if (config.checks.length === 0) {
      add('aviso', 'El proyecto no tiene comprobaciones registradas: nada revisa el trabajo antes de guardar.');
    } else {
      const { status, failed } = checksState(dir);
      if (status === 'passed') add('bien', 'Las comprobaciones pasaron la última vez.');
      else if (status === 'failed') add('problema', `Fallaron comprobaciones la última vez: ${failed.join(', ')}.`);
      else if (status === 'stale') add('aviso', 'Hubo cambios después de la última vez que se corrieron las comprobaciones.');
      else add('aviso', 'Las comprobaciones no se han corrido todavía.');
    }
  }
  return findings;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const dir = path.resolve(process.argv[2] ?? process.env.CLAUDE_PROJECT_DIR ?? process.cwd());
  const order = { problema: 0, aviso: 1, bien: 2 };
  const findings = diagnose(dir).sort((a, b) => order[a.level] - order[b.level]);
  for (const f of findings) process.stdout.write(`[${f.level}] ${f.text}\n`);
  const problems = findings.filter((f) => f.level === 'problema').length;
  process.stdout.write(problems > 0 ? `\n${problems} problema(s) por resolver.\n` : '\nNo se encontró nada roto en lo que este diagnóstico revisa.\n');
}
