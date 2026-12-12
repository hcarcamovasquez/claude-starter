#!/usr/bin/env node
// Reúne los hechos de un proyecto que no hace falta adivinar: qué hay en la raíz,
// qué archivos de configuración y dependencias tiene, el estado del control de
// versiones, la configuración de Claude Code y los archivos de secretos que el
// control de versiones no ignora. Solo mira; no cambia nada ni lee secretos.
//
//   node project-scan.mjs [carpeta-del-proyecto]
//
// Lo usa la skill explore.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { rootEntries } from './structure-check.mjs';

// Archivos que dicen con qué está hecho un proyecto.
const MANIFESTS = [
  'package.json', 'pnpm-workspace.yaml', 'deno.json', 'bun.lockb', 'bun.lock',
  'pyproject.toml', 'requirements.txt', 'Pipfile', 'Cargo.toml', 'go.mod',
  'Gemfile', 'composer.json', 'pom.xml', 'build.gradle', 'build.gradle.kts',
  'Dockerfile', 'docker-compose.yml', 'compose.yaml', 'Makefile',
  'wrangler.toml', 'wrangler.json', 'wrangler.jsonc', 'vercel.json', 'netlify.toml',
  'tsconfig.json', 'astro.config.mjs', 'svelte.config.js', 'vite.config.ts', 'vite.config.js',
  'next.config.js', 'next.config.mjs', 'next.config.ts',
];
const DOCS = ['README.md', 'README', 'CONTRIBUTING.md', 'CHANGELOG.md', 'docs'];
const CLAUDE = ['CLAUDE.md', 'AGENTS.md', '.claude/settings.json', '.claude/settings.local.json', '.claude/rules', '.claude/skills', '.claude/agents', '.claude/commands', '.mcp.json'];
const SECRET = /(^|\/)(\.env(\..*)?|.*\.pem|.*\.key|id_rsa.*|credentials(\.json)?|secrets?\.(json|ya?ml|toml)|\.dev\.vars)$/i;
const SECRET_OK = /\.(example|sample|template)$/i;

function git(root, ...args) {
  try {
    return execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 }).trim();
  } catch {
    return null;
  }
}

const isDir = (p) => { try { return statSync(p).isDirectory(); } catch { return false; } };

export function scan(root) {
  const entries = rootEntries(root);
  const tree = entries.map((name) => {
    const full = path.join(root, name);
    if (!isDir(full)) return name;
    const inner = readdirSync(full).filter((n) => !n.startsWith('.') && n !== 'node_modules').sort();
    const shown = inner.slice(0, 12).join(', ');
    return `${name}/ (${shown}${inner.length > 12 ? `, y ${inner.length - 12} más` : ''})`;
  });

  const manifests = MANIFESTS.filter((f) => existsSync(path.join(root, f)));
  let scripts = null;
  if (manifests.includes('package.json')) {
    try {
      scripts = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')).scripts ?? {};
    } catch {
      scripts = 'package.json no se pudo leer';
    }
  }

  const inside = git(root, 'rev-parse', '--is-inside-work-tree') === 'true';
  const vcs = inside
    ? {
        rama: git(root, 'branch', '--show-current') || '(sin rama: HEAD suelto)',
        cambiosSinGuardar: (git(root, 'status', '--porcelain') ?? '').split('\n').filter(Boolean).length,
        remoto: git(root, 'remote', '-v')?.split('\n')[0]?.split(/\s+/)[1] ?? 'ninguno',
        ultimoGuardado: git(root, 'log', '-1', '--format=%cs %s') ?? 'ninguno',
      }
    : null;

  // Archivos de secretos visibles para el control de versiones: los que no ignora.
  const files = inside
    ? (git(root, 'ls-files', '--cached', '--others', '--exclude-standard') ?? '').split('\n').filter(Boolean)
    : entries;
  const secretsExposed = files.filter((f) => SECRET.test(f) && !SECRET_OK.test(f));

  return {
    raiz: tree,
    configuracion: manifests,
    scripts,
    documentacion: DOCS.filter((f) => existsSync(path.join(root, f))),
    claudeCode: CLAUDE.filter((f) => existsSync(path.join(root, f))),
    controlDeVersiones: vcs ?? 'no hay',
    secretosSinIgnorar: inside ? secretsExposed : `sin control de versiones; archivos con forma de secreto: ${secretsExposed.join(', ') || 'ninguno'}`,
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const root = path.resolve(process.argv[2] || process.env.CLAUDE_PROJECT_DIR || process.cwd());
  process.stdout.write(`${JSON.stringify(scan(root), null, 2)}\n`);
}
