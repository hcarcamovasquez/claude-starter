// Pruebas de las comprobaciones de estructura web y de SEO.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { checkStructure } from '../plugins/web-structure/scripts/structure-check.mjs';
import { checkSeo } from '../plugins/seo-guide/scripts/seo-check.mjs';

function project(files) {
  const dir = mkdtempSync(path.join(tmpdir(), 'web-'));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    writeFileSync(path.join(dir, name), text);
  }
  return dir;
}

const STRUCTURE = {
  files: ['src'],
  ui: 'src/ui',
  layers: [
    { in: 'src/ui', cannotImport: ['src/pages', 'src/data'] },
    { in: 'src/pages', cannotImport: ['src/data'] },
  ],
};

test('estructura: un proyecto ordenado pasa', () => {
  const dir = project({
    'src/ui/button.jsx': 'export const Button = (p) => <button {...p} />;',
    'src/ui/buy-button.jsx': 'import { Button } from "./button.jsx";\nexport const BuyButton = (p) => <Button {...p} />;',
    'src/pages/home.jsx': 'import { BuyButton } from "../ui/buy-button.jsx";\nimport { orders } from "../lib/orders.js";\nexport default () => <BuyButton>Comprar</BuyButton>;',
    'src/styles/fonts.css': '@font-face { font-family: "A"; src: url(/fonts/a.woff2); }',
  });
  assert.deepEqual(checkStructure(dir, STRUCTURE).problems, []);
});

test('estructura: encuentra letras externas, elementos a mano, capas mezcladas y repetidos', () => {
  const dir = project({
    'src/ui/button.jsx': 'import { x } from "../pages/home.jsx";\nexport const Button = (p) => <button {...p} />;',
    'src/pages/home.jsx': 'import { o } from "../data/orders.js";\nexport default () => <button>Comprar</button>;',
    'src/sections/button.jsx': 'export const B = 1;',
    'src/site.css': '@import url("https://fonts.example.com/css?family=A");\n@font-face { src: url(https://cdn.example.com/a.woff2); }',
  });
  const text = checkStructure(dir, STRUCTURE).problems.join('\n');
  assert.match(text, /ui\/button\.jsx:1: esta carpeta no debe importar de src\/pages/);
  assert.match(text, /pages\/home\.jsx:1: esta carpeta no debe importar de src\/data/);
  assert.match(text, /pages\/home\.jsx:2: <button> escrito a mano/);
  assert.match(text, /site\.css:1: se cargan letras desde fonts\.example\.com/);
  assert.match(text, /site\.css:2: una letra se carga desde una dirección externa/);
  assert.match(text, /sections\/button\.jsx: ya existe un componente con ese nombre/);
});

const HEAD = (title, url, extra = '') =>
  `<head><title>${title}</title><meta name="description" content="Sobre ${title}."><link rel="canonical" href="https://www.ejemplo.com${url}">` +
  `<meta property="og:title" content="${title}"><meta property="og:type" content="website"><meta property="og:image" content="https://www.ejemplo.com/a.jpg"><meta property="og:url" content="https://www.ejemplo.com${url}">${extra}</head>`;
const SEO = { dist: 'dist', site: 'https://www.ejemplo.com', private: ['/cuenta'] };

test('seo: un sitio completo pasa', () => {
  const dir = project({
    'dist/index.html': `<html lang="es">${HEAD('Inicio', '/')}<body><h1>Inicio</h1><img src="/a.jpg" alt="Pan"><a href="/pan/">Pan</a></body></html>`,
    'dist/pan/index.html': `<html lang="es">${HEAD('Pan', '/pan/', '<script type="application/ld+json">{"@type":"Product"}</script>')}<body><h1>Pan</h1></body></html>`,
    'dist/cuenta/index.html': '<html lang="es"><head><title>Cuenta</title><meta name="robots" content="noindex"></head><body></body></html>',
    'dist/a.jpg': '',
    'dist/robots.txt': 'User-agent: *\nAllow: /\nSitemap: https://www.ejemplo.com/sitemap.xml\n',
    'dist/sitemap.xml': '<urlset><url><loc>https://www.ejemplo.com/</loc></url><url><loc>https://www.ejemplo.com/pan/</loc></url></urlset>',
    'dist/llms.txt': '# Ejemplo\n\n> Un sitio de ejemplo.\n',
  });
  const result = checkSeo(dir, SEO);
  assert.deepEqual(result.problems, []);
  assert.equal(result.pages, 3);
});

test('seo: encuentra lo que falta en las páginas y en la raíz', () => {
  const dir = project({
    'dist/index.html': `<html lang="es">${HEAD('Inicio', '/')}<body><h1>Inicio</h1><a href="/no-existe">x</a></body></html>`,
    'dist/pan/index.html': '<html><head><title>Inicio</title><link rel="canonical" href="/pan/"><script type="application/ld+json">{mal}</script></head><body><h1>a</h1><h1>b</h1><img src="/b.jpg"></body></html>',
    'dist/cuenta/index.html': '<html lang="es"><head><title>Cuenta</title></head><body></body></html>',
    'dist/robots.txt': 'User-agent: *\nDisallow: /cuenta\n',
    'dist/sitemap.xml': '<urlset><url><loc>https://www.ejemplo.com/</loc></url><url><loc>https://www.ejemplo.com/cuenta/</loc></url><url><loc>/relativa</loc></url></urlset>',
  });
  const { problems, notes } = checkSeo(dir, SEO);
  const text = problems.join('\n');
  for (const expected of [
    /\/cuenta\/: es una zona privada y no tiene noindex/,
    /\/: enlace roto: \/no-existe/,
    /\/pan\/: falta el idioma/,
    /\/pan\/: falta la descripción/,
    /\/pan\/: tiene 2 títulos principales/,
    /\/pan\/: la dirección canónica debe ser completa/,
    /\/pan\/: falta og:image/,
    /\/pan\/: una imagen no tiene texto alternativo/,
    /\/pan\/: tiene datos estructurados mal escritos/,
    /El título "Inicio" se repite/,
    /robots\.txt no declara el sitemap/,
    /El sitemap incluye una zona privada/,
    /dirección que no es completa: \/relativa/,
    /\/pan\/: no está en el sitemap/,
  ]) assert.match(text, expected);
  assert.match(notes.join('\n'), /robots\.txt bloquea \/cuenta/);
  assert.match(notes.join('\n'), /No hay llms\.txt/);
});
