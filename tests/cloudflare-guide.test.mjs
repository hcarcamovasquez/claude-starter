import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { parseJsonc, checkFile, checkProject, findConfigs, checkPublishing } from '../plugins/cloudflare-guide/scripts/config-check.mjs';

const good = {
  name: 'tk-api',
  compatibility_date: '2026-10-01',
  observability: { enabled: true },
};

test('cloudflare: lee JSON con comentarios y comas finales sin romper los textos', () => {
  const parsed = parseJsonc('{\n  // comentario\n  "url": "https://a.b/c, }", /* otro */\n  "list": [1, 2,],\n}');
  assert.deepEqual(parsed, { url: 'https://a.b/c, }', list: [1, 2] });
});

test('cloudflare: una configuración ordenada pasa', () => {
  assert.deepEqual(checkFile('wrangler.jsonc', good, {}), []);
});

test('cloudflare: avisa de fecha de compatibilidad, y de registros solo si están apagados', () => {
  const problems = checkFile('w', { name: 'x' }, {});
  assert.equal(problems.length, 1);
  assert.match(problems[0], /compatibility_date/);
  assert.match(checkFile('w', { ...good, observability: { enabled: false } }, {})[0], /registros están apagados/);
});

test('cloudflare: un secreto en vars falla y no muestra su valor', () => {
  const problems = checkFile('w', { ...good, vars: { API_KEY: 'abc123', SITE_NAME: 'Tienda', EMPTY_TOKEN: '' } }, {});
  assert.equal(problems.length, 1);
  assert.match(problems[0], /API_KEY/);
  assert.doesNotMatch(problems[0], /abc123/);
});

test('cloudflare: cada clase de Durable Object debe estar declarada, en la forma nueva o en la anterior', () => {
  const bindings = { bindings: [{ name: 'ROOM', class_name: 'Room' }, { name: 'OTHER', class_name: 'Other', script_name: 'tk-other' }] };
  assert.match(checkFile('w', { ...good, durable_objects: bindings }, {})[0], /"Room" no está declarada/);
  assert.deepEqual(checkFile('w', { ...good, durable_objects: bindings, migrations: [{ tag: 'v1', new_sqlite_classes: ['Room'] }] }, {}), []);
  const exportsNew = { Room: { type: 'durable-object', storage: 'sqlite' } };
  assert.deepEqual(checkFile('w', { ...good, durable_objects: bindings, exports: exportsNew }, {}), []);
  const tombstone = { Room: { type: 'durable-object', state: 'deleted' } };
  assert.match(checkFile('w', { ...good, durable_objects: bindings, exports: tombstone }, {})[0], /"Room" no está declarada/);
  const both = checkFile('w', { ...good, durable_objects: bindings, exports: exportsNew, migrations: [{ tag: 'v1', new_sqlite_classes: ['Room'] }] }, {});
  assert.match(both.join('\n'), /solo puede usar una de las dos formas/);
  const renamed = [{ tag: 'v1', new_sqlite_classes: ['Old'] }, { tag: 'v2', renamed_classes: [{ from: 'Old', to: 'Room' }] }];
  assert.deepEqual(checkFile('w', { ...good, durable_objects: bindings, migrations: renamed }, {}), []);
  const deleted = [{ tag: 'v1', new_sqlite_classes: ['Room'] }, { tag: 'v1', deleted_classes: ['Room'] }];
  const problems = checkFile('w', { ...good, durable_objects: bindings, migrations: deleted }, {}).join('\n');
  assert.match(problems, /repetidas: v1/);
  assert.match(problems, /"Room" no está declarada/);
});

test('cloudflare: un ambiente debe declarar sus propias conexiones', () => {
  const config = { ...good, kv_namespaces: [{ binding: 'CACHE', id: '1' }], vars: { MODE: 'a' }, env: { qa: { vars: { MODE: 'b' } } } };
  const problems = checkFile('w', config, {});
  assert.equal(problems.length, 1);
  assert.match(problems[0], /ambiente "qa" no declara: kv_namespaces/);
});

test('cloudflare: los nombres siguen proyecto-qué-ambiente solo si el proyecto lo pide', () => {
  const config = {
    ...good,
    d1_databases: [{ binding: 'DB', database_name: 'tk-db-main' }],
    r2_buckets: [{ binding: 'FILES', bucket_name: 'archivos' }],
    env: {
      qa: {
        name: 'tk-api-qa',
        d1_databases: [{ binding: 'DB', database_name: 'tk-db-main' }],
        r2_buckets: [{ binding: 'FILES', bucket_name: 'tk-files-qa' }],
      },
      prueba: { d1_databases: [], r2_buckets: [] },
    },
  };
  assert.deepEqual(checkFile('w', config, {}), []); // sin "project" no se revisa
  const problems = checkFile('w', config, { project: 'tk', environments: ['main', 'qa'] }).join('\n');
  assert.match(problems, /bucket R2 "archivos" no empieza con "tk-"/);
  assert.match(problems, /"tk-db-main" es del ambiente "qa" pero no termina en "-qa"/);
  assert.match(problems, /ambiente "prueba" no está entre los del proyecto/);
  assert.doesNotMatch(problems, /tk-files-qa/);
  assert.deepEqual(checkFile('w', config, { project: 'tk', rules: { naming: false } }), []);
});

test('cloudflare: cada regla se puede apagar', () => {
  const rules = { compatibility: false, secrets: false, migrations: false, environments: false };
  const messy = { name: 'x', vars: { TOKEN: 'a' }, durable_objects: { bindings: [{ class_name: 'A' }] }, env: { qa: {} } };
  assert.deepEqual(checkFile('w', messy, { rules }), []);
});

test('cloudflare: revisa los archivos del proyecto y deja nota de lo que no puede leer', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'cf-'));
  mkdirSync(path.join(root, 'apps/api'), { recursive: true });
  mkdirSync(path.join(root, 'node_modules/x'), { recursive: true });
  writeFileSync(path.join(root, 'apps/api/wrangler.jsonc'), '{ "name": "tk-api", // nombre\n }');
  writeFileSync(path.join(root, 'wrangler.toml'), 'name = "x"\n');
  writeFileSync(path.join(root, 'node_modules/x/wrangler.json'), '{}');
  mkdirSync(path.join(root, 'apps/api/test'), { recursive: true });
  writeFileSync(path.join(root, 'apps/api/test/wrangler.jsonc'), '{ "vars": { "API_KEY": "de-prueba" } }');
  assert.deepEqual(findConfigs(root).sort(), ['apps/api/wrangler.jsonc', 'wrangler.toml']);
  const result = checkProject(root, {});
  assert.equal(result.checked, 1);
  assert.equal(result.problems.length, 1);
  assert.match(result.notes.join('\n'), /TOML/);
  assert.match(result.notes.join('\n'), /falta "project"/);
});

test('cloudflare: los ambientes acordados tienen que estar declarados', () => {
  const guide = { environments: ['main', 'qa'] };
  assert.match(checkFile('w', good, guide).join('\n'), /acordó los ambientes main, qa y esta configuración no declara: main, qa/);
  assert.match(checkFile('w', { ...good, env: { qa: {} } }, guide).join('\n'), /no declara: main\./);
  assert.deepEqual(checkFile('w', { ...good, env: { qa: {}, main: {} } }, guide), []);
  // La parte principal cuenta como un ambiente si el Worker lleva su nombre.
  assert.deepEqual(checkFile('w', { ...good, name: 'tk-api-main', env: { qa: {} } }, guide), []);
  assert.deepEqual(checkFile('w', good, { ...guide, rules: { environments: false } }), []);
  assert.deepEqual(checkFile('w', good, {}), []);
});

test('cloudflare: publicar sin decir el ambiente falla cuando hay ambientes acordados', () => {
  const guide = { environments: ['main', 'qa'] };
  const config = { ...good, name: 'tk-api', env: { qa: {}, main: {} } };
  const bad = checkPublishing('w', config, guide, { deploy: 'wrangler deploy', dev: 'wrangler dev' });
  assert.equal(bad.problems.length, 1);
  assert.match(bad.problems[0], /"deploy" publica sin decir a qué ambiente/);
  const ok = { 'deploy:qa': 'vite build && wrangler deploy --env qa', 'deploy:main': 'wrangler deploy -e main', check: 'wrangler deploy --dry-run' };
  assert.deepEqual(checkPublishing('w', config, guide, ok).problems, []);
  // Sin ambientes acordados, o si la parte principal ya es un ambiente, no aplica.
  assert.deepEqual(checkPublishing('w', config, {}, { deploy: 'wrangler deploy' }).problems, []);
  assert.deepEqual(checkPublishing('w', { ...config, name: 'tk-api-main' }, guide, { deploy: 'wrangler deploy' }).problems, []);
});

test('cloudflare: un recurso sin identificador deja una nota, y se puede apagar', () => {
  const config = { ...good, env: { qa: { d1_databases: [{ binding: 'DB', database_name: 'tk-db-qa' }], kv_namespaces: [{ binding: 'CACHE', id: '1' }] } } };
  const { notes, problems } = checkPublishing('w', config, {}, {});
  assert.deepEqual(problems, []);
  assert.equal(notes.length, 1);
  assert.match(notes[0], /la base D1 "tk-db-qa" del ambiente "qa" no tiene identificador/);
  assert.deepEqual(checkPublishing('w', config, { rules: { provisioning: false } }, {}).notes, []);
});
