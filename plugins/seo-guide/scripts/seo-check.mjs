#!/usr/bin/env node
// Comprueba el SEO básico de un sitio ya construido.
//
//   node seo-check.mjs [carpeta-del-proyecto]
//
// Lee .claude/seo-guide.json:
//   {
//     "dist": "dist",                      carpeta con el sitio construido
//     "site": "https://www.ejemplo.com",   dirección pública, sin barra final
//     "private": ["/cuenta", "/pago"],     zonas que no se indexan
//     "ignore": ["/404.html"]              páginas que no se revisan
//   }
//
// Revisa cada página (.html) y los archivos de la raíz. Las medidas vienen de la
// documentación de Google para buscadores, sitemaps.org y el RFC 9309.

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';

function htmlFiles(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) htmlFiles(full, out);
    else if (/\.html?$/i.test(name)) out.push(full);
  }
  return out;
}

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? (m[1] ?? m[2] ?? m[3] ?? '') : null;
};
const tags = (html, name) => html.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) ?? [];
const text = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

// De un archivo a la dirección con que se pide: /a/index.html -> /a/
function urlOf(dist, file) {
  let rel = '/' + path.relative(dist, file).split(path.sep).join('/');
  if (rel.endsWith('/index.html')) rel = rel.slice(0, -'index.html'.length);
  return rel;
}

export function checkSeo(root, config) {
  const problems = [];
  const notes = [];
  const dist = path.resolve(root, config.dist ?? 'dist');
  if (!existsSync(dist)) {
    return { pages: 0, notes, problems: [`No existe la carpeta del sitio construido (${config.dist ?? 'dist'}). Construye el sitio antes de comprobar.`] };
  }
  const site = (config.site ?? '').replace(/\/$/, '');
  if (!/^https?:\/\//.test(site)) problems.push('Falta "site" en .claude/seo-guide.json: la dirección pública del sitio, con https://.');
  const isPrivate = (url) => (config.private ?? []).some((p) => url === p || url.startsWith(p.replace(/\/$/, '') + '/'));
  const ignored = new Set(config.ignore ?? []);

  const files = htmlFiles(dist);
  const urls = new Set(files.map((f) => urlOf(dist, f)));
  const exists = (href) => {
    const clean = decodeURI(href.split(/[?#]/)[0]);
    if (clean === '' || urls.has(clean) || urls.has(clean + '/') || urls.has(clean + '.html')) return true;
    return existsSync(path.join(dist, clean));
  };
  const titles = new Map();
  const descriptions = new Map();
  const indexable = new Set();
  let pages = 0;

  for (const file of files) {
    const url = urlOf(dist, file);
    if (ignored.has(url) || ignored.has('/' + path.relative(dist, file).split(path.sep).join('/'))) continue;
    pages += 1;
    const say = (t) => problems.push(`${url}: ${t}`);
    const html = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
    const head = (html.match(/<head\b[\s\S]*?<\/head>/i) ?? [html])[0];
    const metas = tags(head, 'meta');
    const meta = (key, by = 'name') => {
      const tag = metas.find((t) => (attr(t, by) ?? '').toLowerCase() === key);
      return tag ? attr(tag, 'content') : null;
    };
    const robots = (meta('robots') ?? '').toLowerCase();
    const noindex = robots.includes('noindex') || robots.includes('none');

    if (isPrivate(url)) {
      if (!noindex) say('es una zona privada y no tiene noindex.');
      continue;
    }
    if (noindex) continue;
    indexable.add(url);

    const htmlTag = tags(html, 'html')[0] ?? '';
    if (!attr(htmlTag, 'lang')) say('falta el idioma de la página (lang en <html>).');

    const title = text((head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i) ?? [])[1] ?? '');
    if (!title) say('falta el título.');
    else titles.set(title, [...(titles.get(title) ?? []), url]);

    const description = (meta('description') ?? '').trim();
    if (!description) say('falta la descripción.');
    else descriptions.set(description, [...(descriptions.get(description) ?? []), url]);

    const h1 = (html.match(/<h1\b/gi) ?? []).length;
    if (h1 === 0) say('falta el título principal (h1).');
    else if (h1 > 1) say(`tiene ${h1} títulos principales (h1); debe haber uno.`);

    const canonical = tags(head, 'link').filter((t) => (attr(t, 'rel') ?? '').toLowerCase() === 'canonical');
    if (canonical.length === 0) say('falta la dirección canónica.');
    else if (canonical.length > 1) say('tiene más de una dirección canónica.');
    else if (!/^https?:\/\//.test(attr(canonical[0], 'href') ?? '')) say('la dirección canónica debe ser completa, con https://.');

    for (const key of ['og:title', 'og:type', 'og:image', 'og:url']) {
      if (!meta(key, 'property')) say(`falta ${key} para compartir en redes.`);
    }

    for (const img of tags(html, 'img')) {
      if (attr(img, 'alt') === null) say(`una imagen no tiene texto alternativo (${(attr(img, 'src') ?? '').slice(0, 60)}).`);
    }

    for (const block of html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
      try {
        JSON.parse(block[1]);
      } catch {
        say('tiene datos estructurados mal escritos (JSON-LD que no se puede leer).');
      }
    }

    const alternates = tags(head, 'link').filter((t) => (attr(t, 'rel') ?? '').toLowerCase() === 'alternate' && attr(t, 'hreflang'));
    if (alternates.length > 0 && !alternates.some((t) => attr(t, 'hreflang').toLowerCase() === 'x-default')) {
      say('declara versiones en otros idiomas sin la versión por defecto (x-default).');
    }

    for (const a of tags(html, 'a')) {
      const href = attr(a, 'href');
      if (!href || !href.startsWith('/') || href.startsWith('//')) continue;
      if (!exists(href)) say(`enlace roto: ${href}`);
    }
  }

  for (const [title, list] of titles) if (list.length > 1) problems.push(`El título "${title.slice(0, 60)}" se repite en: ${list.join(', ')}`);
  for (const [, list] of descriptions) if (list.length > 1) problems.push(`La misma descripción se repite en: ${list.join(', ')}`);

  // ---- Archivos de la raíz ----
  const robotsFile = path.join(dist, 'robots.txt');
  if (!existsSync(robotsFile)) problems.push('Falta robots.txt en la raíz del sitio.');
  else {
    const robots = readFileSync(robotsFile, 'utf8');
    if (!/^\s*sitemap:\s*https?:\/\//im.test(robots)) problems.push('robots.txt no declara el sitemap con su dirección completa.');
    for (const p of config.private ?? []) {
      // Bloquear el rastreo impide que el buscador lea el noindex de esas páginas.
      if (new RegExp(`^\\s*disallow:\\s*${p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'im').test(robots)) {
        notes.push(`robots.txt bloquea ${p}: un buscador no podrá leer el noindex de esas páginas. Elige una de las dos formas.`);
      }
    }
  }

  const sitemapFile = ['sitemap.xml', 'sitemap-index.xml', 'sitemap_index.xml'].map((n) => path.join(dist, n)).find(existsSync);
  if (!sitemapFile) problems.push('Falta sitemap.xml en la raíz del sitio.');
  else {
    const all = [];
    const read = (file, depth = 0) => {
      const xml = readFileSync(file, 'utf8');
      const locs = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => m[1]);
      if (/<sitemapindex\b/i.test(xml) && depth < 2) {
        for (const loc of locs) {
          const local = path.join(dist, loc.replace(/^https?:\/\/[^/]+/, ''));
          if (existsSync(local)) read(local, depth + 1);
          else notes.push(`El índice de sitemaps nombra ${loc}, que no está en la carpeta construida (puede generarse al servir).`);
        }
      } else {
        if (locs.length > 50000) problems.push(`${path.basename(file)} tiene ${locs.length} direcciones; el máximo es 50.000 por archivo.`);
        all.push(...locs);
      }
    };
    read(sitemapFile);
    const paths = new Set();
    for (const loc of all) {
      if (!/^https?:\/\//.test(loc)) problems.push(`El sitemap tiene una dirección que no es completa: ${loc}`);
      else if (site && !loc.startsWith(site)) problems.push(`El sitemap tiene una dirección de otro sitio: ${loc}`);
      const p = loc.replace(/^https?:\/\/[^/]+/, '') || '/';
      paths.add(p);
      if (isPrivate(p)) problems.push(`El sitemap incluye una zona privada: ${p}`);
    }
    const inMap = (url) => paths.has(url) || paths.has(url.replace(/\/$/, '')) || paths.has(url.replace(/\.html$/, ''));
    for (const url of indexable) if (!inMap(url)) problems.push(`${url}: no está en el sitemap.`);
  }

  const llms = path.join(dist, 'llms.txt');
  if (!existsSync(llms)) notes.push('No hay llms.txt. Es una propuesta, no un estándar: es opcional.');
  else if (!/^﻿?# \S/.test(readFileSync(llms, 'utf8'))) problems.push('llms.txt debe empezar con un título: una línea "# Nombre".');

  return { pages, notes, problems };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const root = path.resolve(process.argv[2] ?? process.env.CLAUDE_PROJECT_DIR ?? process.cwd());
  const file = path.join(root, '.claude/seo-guide.json');
  if (!existsSync(file)) {
    console.log('Este proyecto no tiene el SEO configurado (.claude/seo-guide.json): no hay nada que comprobar.');
    process.exit(0);
  }
  let config;
  try {
    config = JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    console.log('El archivo .claude/seo-guide.json está mal escrito y no se puede leer.');
    process.exit(1);
  }
  const { pages, notes, problems } = checkSeo(root, config);
  for (const problem of problems) console.log(problem);
  for (const note of notes) console.log(`Aviso: ${note}`);
  console.log(problems.length === 0 ? `El SEO básico está bien en las ${pages} páginas revisadas.` : `\n${problems.length} problema(s) de SEO en ${pages} páginas.`);
  process.exit(problems.length === 0 ? 0 : 1);
}
