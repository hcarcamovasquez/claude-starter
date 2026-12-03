// Pruebas del programa que reúne el trabajo de los agentes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const GATHER = path.join(path.dirname(fileURLToPath(import.meta.url)), '../plugins/git-guide/scripts/gather.sh');

function repo() {
  const dir = mkdtempSync(path.join(tmpdir(), 'gather-'));
  const git = (cwd, ...args) => {
    const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
  };
  git(dir, 'init', '-q', '-b', 'main');
  mkdirSync(path.join(dir, '.claude'));
  writeFileSync(path.join(dir, '.claude/git-guide.json'), '{ "flow": "git-flow", "main": "main", "integration": "develop" }');
  writeFileSync(path.join(dir, '.gitignore'), '.claude/worktrees/\n');
  writeFileSync(path.join(dir, 'a.txt'), 'a\n');
  git(dir, 'add', '-A');
  git(dir, 'commit', '-qm', 'inicio');
  git(dir, 'branch', 'develop');
  git(dir, 'switch', '-qc', 'feature/x', 'develop');
  const agent = (name, file, content, dirty) => {
    const wt = path.join(dir, '.claude/worktrees', name);
    git(dir, 'worktree', 'add', '-q', wt, '-b', `worktree-${name}`);
    writeFileSync(path.join(wt, file), content);
    git(wt, 'add', '-A');
    git(wt, 'commit', '-qm', name);
    if (dirty) writeFileSync(path.join(wt, 'pendiente.txt'), 'x');
    return wt;
  };
  const gather = (...args) =>
    spawnSync('sh', [GATHER, ...args], {
      cwd: dir,
      encoding: 'utf8',
      env: { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' },
    });
  return { dir, git, agent, gather };
}

test('gather: lista, reúne y limpia la rama de un agente', () => {
  const { dir, agent, gather } = repo();
  const wt = agent('one', 'b.txt', 'b\n');
  assert.match(gather('--list').stdout, /worktree-one: 1 puntos de guardado/);
  const r = gather('worktree-one', '--clean');
  assert.equal(r.status, 0, r.stderr);
  assert.ok(existsSync(path.join(dir, 'b.txt')));
  assert.ok(!existsSync(wt));
  assert.match(gather('--list').stdout, /No hay ramas/);
});

test('gather: un choque no une nada y deja todo como estaba', () => {
  const { dir, git, agent, gather } = repo();
  agent('two', 'a.txt', 'agente\n');
  writeFileSync(path.join(dir, 'a.txt'), 'principal\n');
  git(dir, 'commit', '-qam', 'choque');
  const r = gather('--agents');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /choca .* a\.txt/);
  assert.equal(spawnSync('git', ['status', '--porcelain'], { cwd: dir, encoding: 'utf8' }).stdout, '');
});

test('gather: se niega con cambios sin guardar del agente y en ramas protegidas', () => {
  const { dir, git, agent, gather } = repo();
  agent('three', 'c.txt', 'c\n', true);
  assert.match(gather('worktree-three').stderr, /cambios sin guardar/);
  git(dir, 'switch', '-q', 'develop');
  assert.match(gather('--agents').stderr, /no recibe cambios directos/);
});

test('gather: --check falla mientras quede trabajo de agentes sin reunir', () => {
  const { agent, gather } = repo();
  assert.equal(gather('--check').status, 0);
  agent('four', 'd.txt', 'd\n');
  const pending = gather('--check');
  assert.equal(pending.status, 1);
  assert.match(pending.stderr, /worktree-four/);
  assert.equal(gather('worktree-four', '--clean').status, 0);
  assert.equal(gather('--check').status, 0);
});
