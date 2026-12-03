import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { checkMonorepo, workspaceGlobs } from '../plugins/monorepo-guide/scripts/structure-check.mjs';

function repo(files) {
  const dir = realpathSync(mkdtempSync(path.join(tmpdir(), 'mono-')));
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    writeFileSync(path.join(dir, name), typeof content === 'string' ? content : JSON.stringify(content));
  }
  return dir;
}

const tidy = {
  'pnpm-workspace.yaml': 'packages:\n  - "apps/*"\n  - packages/*\nallowBuilds:\n  esbuild: true\n',
  'pnpm-lock.yaml': '',
  'package.json': { name: 'atenda', private: true, scripts: { dev: 'pnpm -r dev' }, devDependencies: { typescript: '1' } },
  'apps/web/package.json': { name: '@atenda/web', dependencies: { '@atenda/domain': 'workspace:*', react: '19' } },
  'apps/web/src/main.ts': '',
  'apps/web/src/main.test.ts': '',
  'apps/api/package.json': { name: '@atenda/api', dependencies: { '@atenda/db': 'workspace:*' } },
  'packages/domain/package.json': { name: '@atenda/domain' },
  'packages/db/package.json': { name: '@atenda/db' },
  'packages/db/directory/schemas/workspaces.ts': '',
  'packages/db/directory/queries/workspaces.ts': '',
  'packages/db/project/schemas/tickets.ts': '',
  'packages/db/project/queries/tickets.ts': '',
  'migrations/directory/0001_init.sql': '',
  'migrations/project/0001_init.sql': '',
};
const guide = { scope: '@atenda' };

test('monorepo: lee los paquetes declarados en cualquiera de las dos formas', () => {
  assert.deepEqual(workspaceGlobs(repo(tidy)), ['apps/*', 'packages/*']);
  assert.deepEqual(workspaceGlobs(repo({ 'package.json': { workspaces: ['apps/*'] } })), ['apps/*']);
  assert.deepEqual(workspaceGlobs(repo({ 'package.json': { workspaces: { packages: ['packages/*'] } } })), ['packages/*']);
  assert.deepEqual(workspaceGlobs(repo({ 'pnpm-workspace.yaml': 'allowBuilds:\n  esbuild: true\n' })), []);
  // pnpm no mira "workspaces" del package.json.
  assert.deepEqual(workspaceGlobs(repo({ 'pnpm-lock.yaml': '', 'package.json': { workspaces: ['apps/*'] } })), []);
});

test('monorepo: una estructura ordenada pasa', () => {
  const result = checkMonorepo(repo(tidy), guide);
  assert.deepEqual(result.problems, []);
  assert.equal(result.members, 4);
});

test('monorepo: un proyecto con todo en la raíz falla en lo que corresponde', () => {
  const flat = repo({
    'pnpm-workspace.yaml': 'allowBuilds:\n  esbuild: true\n',
    'pnpm-lock.yaml': '',
    'package.json': { name: 'atenda', scripts: { deploy: 'npm run build && wrangler deploy' }, dependencies: { react: '19' } },
    'src/App.tsx': '',
    'worker/index.ts': '',
    'test/worker.test.ts': '',
    'migrations/0001_directory.sql': '',
  });
  const text = checkMonorepo(flat, guide).problems.join('\n');
  assert.match(text, /falta la carpeta apps\//);
  assert.match(text, /falta la carpeta packages\//);
  assert.match(text, /no declara sus paquetes/);
  assert.match(text, /src\/ está en la raíz/);
  assert.match(text, /worker\/ está en la raíz/);
  assert.match(text, /dependencias de una aplicación \(react\)/);
  assert.match(text, /migrations\/ tiene archivos sueltos \(0001_directory\.sql\)/);
  assert.match(text, /test\/ junta las pruebas aparte/);
  assert.match(text, /el comando "deploy" llama a npm, y el proyecto usa pnpm/);
});

test('monorepo: nombres, dependencias internas, base de datos y migraciones', () => {
  const messy = repo({
    ...tidy,
    'apps/web/package.json': { name: 'web', dependencies: { '@atenda/domain': '^1.0.0' } },
    'apps/api/migrations/0001.sql': '',
    'apps/api/tests/a.test.ts': '',
    'packages/db/project/schemas.ts': '',
    'packages/db/workspace/queries/members.ts': '',
    'migrations/billing/0001.sql': '',
    'package-lock.json': '',
  });
  const text = checkMonorepo(messy, guide).problems.join('\n');
  assert.match(text, /apps\/web se llama "web" y debería llamarse "@atenda\/web"/);
  assert.match(text, /depende de "@atenda\/domain" con "\^1\.0\.0"/);
  assert.match(text, /apps\/api\/migrations está dentro de un paquete/);
  assert.match(text, /apps\/api\/tests\/ junta las pruebas aparte/);
  assert.match(text, /packages\/db\/project\/schemas\.ts junta todo en un archivo/);
  assert.match(text, /falta packages\/db\/workspace\/schemas\//);
  assert.match(text, /migrations\/billing\/ no tiene su definición en packages\/db\/billing\//);
  assert.match(text, /más de un gestor de paquetes en uso/);
});

test('monorepo: cada regla se puede apagar, y sin prefijo los nombres no se revisan', () => {
  const flat = repo({ 'package.json': { dependencies: { react: '19' } }, 'src/a.ts': '', 'test/a.test.ts': '', 'migrations/1.sql': '' });
  const rules = { layout: false, root: false, names: false, internal: false, migrations: false, db: false, tests: false, tools: false };
  assert.deepEqual(checkMonorepo(flat, { rules }).problems, []);
  const noScope = checkMonorepo(repo(tidy), {});
  assert.deepEqual(noScope.problems, []);
  assert.match(noScope.notes.join('\n'), /falta "scope"/);
});

test('monorepo: con npm no se exige workspace:*, y una carpeta que agrupa paquetes no cuenta como paquete', () => {
  const npm = repo({
    'package-lock.json': '',
    'package.json': { workspaces: ['apps/*', 'packages/*'] },
    'apps/web/package.json': { name: '@x/web', dependencies: { '@x/ui': '^1.0.0' } },
    'packages/ui/package.json': { name: '@x/ui' },
    'packages/modules/orders/package.json': { name: '@x/orders' },
    'packages/modules/shop/package.json': { name: '@x/shop' },
  });
  const result = checkMonorepo(npm, { scope: '@x' });
  assert.deepEqual(result.problems, []);
  assert.equal(result.members, 4);
  assert.match(result.notes.join('\n'), /npm no describe "workspace:\*"/);
});
