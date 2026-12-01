#!/usr/bin/env node
/**
 * Checks every internal link of dist/: the page it points to exists and, for a link with #fragment,
 * the page has an element with that id. Also fails on duplicate ids in a page. Run after a build
 * without SITE_URL (links start at /):
 *
 *   npm run build:offline && npm run check:links
 */
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');

const decode = (value) =>
  value.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

async function pages(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await pages(full)));
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const files = await pages(DIST);
const ids = new Map();
const problems = [];
for (const file of files) {
  const text = await readFile(file, 'utf8');
  const seen = new Set();
  for (const match of text.matchAll(/\sid="([^"]*)"/g)) {
    const id = decode(match[1]);
    if (seen.has(id)) problems.push(`${path.relative(DIST, file)}: duplicate id "${id}"`);
    seen.add(id);
  }
  ids.set(file, { seen, text });
}

let links = 0;
for (const [file, { text }] of ids) {
  for (const match of text.matchAll(/\shref="([^"]*)"/g)) {
    const href = decode(match[1]);
    if (/^(https?:|mailto:)/.test(href)) continue;
    links++;
    const [pathname, fragment] = href.split('#');
    let target = file;
    if (pathname) {
      if (!pathname.startsWith('/')) {
        problems.push(`${path.relative(DIST, file)}: relative link "${href}"`);
        continue;
      }
      const clean = decodeURIComponent(pathname.split('?')[0]);
      const candidates = [path.join(DIST, clean), path.join(DIST, clean, 'index.html')];
      target = candidates.find((candidate) => ids.has(candidate)) ?? null;
      if (!target) {
        // Assets (css, js, images, feeds) are not pages: they only need to exist.
        const asset = path.join(DIST, clean);
        try {
          await readFile(asset);
        } catch {
          problems.push(`${path.relative(DIST, file)}: "${href}" leads nowhere`);
        }
        continue;
      }
    }
    if (fragment && !ids.get(target).seen.has(decodeURIComponent(fragment))) {
      problems.push(`${path.relative(DIST, file)}: "${href}" has no #${fragment} there`);
    }
  }
}

if (problems.length) {
  console.error(`${problems.length} problem(s) in ${files.length} pages:\n  ${[...new Set(problems)].slice(0, 60).join('\n  ')}`);
  process.exitCode = 1;
} else {
  console.log(`${links} internal links in ${files.length} pages: all lead somewhere`);
}
