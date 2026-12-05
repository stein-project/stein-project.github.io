import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseFrontMatter } from './frontmatter.mjs';
import { apiHeaders, fetchJson } from './github.mjs';
import { LOCALES } from '../i18n/index.mjs';

const API = 'https://api.github.com';
/** A fenced block whose info string names a file: ```java file=sdk:<path> from="..." to="..."``` and an empty body. */
const SNIPPET = /^```(\w*)[ \t]+([^\n]*\bfile=[^\n]*)\n```[ \t]*$/gm;
const ATTR = /(\w+)=(?:"([^"]*)"|(\S+))/g;

/**
 * The guides of the documentation: one folder per guide in content/docs/<NN>-<slug>/, with one
 * file per locale (index.en.md, index.es.md, index.pt.md). NN is the order in the menu.
 * Front matter: title (required), summary.
 */
export async function loadGuides(dir) {
  const folders = (await readdir(dir, { withFileTypes: true })).filter((entry) => entry.isDirectory());
  const guides = [];
  for (const { name } of folders) {
    const naming = /^(\d+)-([a-z0-9-]+)$/.exec(name);
    if (!naming) throw new Error(`${dir}/${name}: the folder must be named NN-slug`);
    const folder = path.join(dir, name);
    const files = await readdir(folder);
    const translations = {};
    for (const locale of LOCALES) {
      const file = `index.${locale.code}.md`;
      if (!files.includes(file)) continue;
      const full = path.join(folder, file);
      const { data, body } = parseFrontMatter(await readFile(full, 'utf8'), full);
      if (!data.title) throw new Error(`${full}: "title" is missing from the front matter`);
      translations[locale.code] = { title: String(data.title), summary: data.summary ? String(data.summary) : '', body, file: full };
    }
    if (!translations.en) throw new Error(`${folder}: every guide needs index.en.md`);
    guides.push({ order: Number(naming[1]), slug: naming[2], translations });
  }
  return guides.sort((a, b) => a.order - b.order);
}

/** The code samples the guides name, as "sdk:<path>" / "loader:<path>", without repeats. */
export function snippetFiles(guides) {
  const files = new Set();
  for (const guide of guides) {
    for (const translation of Object.values(guide.translations)) {
      for (const match of translation.body.matchAll(SNIPPET)) files.add(attrs(match[2]).file);
    }
  }
  return [...files].sort();
}

/**
 * The reference (api.json) and the files the code samples come from:
 *
 *   local     from the checkouts (config.docs.local, or STEIN_LOADER_DIR / STEIN_SDK_DIR): the
 *             Loader's build/docs/api.json and the files as they are on disk
 *   online    from the latest release of the Loader (its api.json asset), and each file at the tag
 *             of its repository's latest release; cached in .cache/docs.json
 *   offline   from that cache
 *
 * Returns null when there is no reference (no release carries api.json yet, or an offline build
 * without the cache): the site then leaves the documentation out, as it does with a product that
 * has no release.
 */
export async function loadDocs({ config, root, cacheDir, offline, local, files }) {
  const cacheFile = path.join(cacheDir, 'docs.json');
  if (local) return loadLocal(config, root, files);
  if (offline) {
    try {
      return JSON.parse(await readFile(cacheFile, 'utf8'));
    } catch {
      console.warn('warning: no documentation in the cache (.cache/docs.json); the docs are left out');
      return null;
    }
  }

  const loader = await latestRelease(config.docs.repos.loader);
  const asset = loader?.assets.find((item) => item.name === config.docs.asset);
  if (!asset) {
    console.warn(`warning: the latest release of ${config.docs.repos.loader} has no ${config.docs.asset}; the docs are left out`);
    return null;
  }
  const api = await fetchJson(asset.browser_download_url);
  const tags = { loader: loader.tag_name };
  const sdk = await latestRelease(config.docs.repos.sdk);
  tags.sdk = sdk?.tag_name ?? 'main';

  const sources = {};
  await Promise.all(
    files.map(async (ref) => {
      const { repo, file } = splitRef(ref);
      const url = `https://raw.githubusercontent.com/${config.docs.repos[repo]}/${tags[repo]}/${file}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`code sample ${ref}: ${url} answered ${response.status}`);
      sources[ref] = await response.text();
    }),
  );

  const docs = { api, tags, sources, local: false };
  await mkdir(cacheDir, { recursive: true });
  await writeFile(cacheFile, JSON.stringify(docs));
  return docs;
}

async function loadLocal(config, root, files) {
  const dirs = {
    loader: path.resolve(root, process.env.STEIN_LOADER_DIR || config.docs.local.loader),
    sdk: path.resolve(root, process.env.STEIN_SDK_DIR || config.docs.local.sdk),
  };
  const apiFile = path.join(dirs.loader, 'build', 'docs', 'api.json');
  let api;
  try {
    api = JSON.parse(await readFile(apiFile, 'utf8'));
  } catch {
    throw new Error(`no ${apiFile}: run "./gradlew build" (or "./gradlew apiDocs") in the Loader first`);
  }
  const sources = {};
  for (const ref of files) {
    const { repo, file } = splitRef(ref);
    try {
      sources[ref] = await readFile(path.join(dirs[repo], file), 'utf8');
    } catch {
      throw new Error(`code sample ${ref}: no ${path.join(dirs[repo], file)}`);
    }
  }
  return { api, tags: { loader: 'main', sdk: 'main' }, sources, local: true };
}

async function latestRelease(repo) {
  const response = await fetch(`${API}/repos/${repo}/releases/latest`, { headers: apiHeaders() });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${repo}: ${await response.text()}`);
  return response.json();
}

function splitRef(ref) {
  const match = /^(loader|sdk):(.+)$/.exec(ref ?? '');
  if (!match) throw new Error(`code sample "${ref}": write file=loader:<path> or file=sdk:<path>`);
  return { repo: match[1], file: match[2] };
}

function attrs(text) {
  const out = {};
  for (const match of text.matchAll(ATTR)) out[match[1]] = match[2] ?? match[3];
  return out;
}

/**
 * Fills each code sample of a guide with the lines it names in its file, and puts the file's
 * address under it. A sample whose `from` (or `to`) text is no longer in the file fails the build:
 * the guides only show code that is still in a project that compiles.
 *
 *   file=sdk:<path>        the whole file (its licence header left out)
 *   from="text"            from the first line containing the text to the end of the block it opens
 *                          (balanced braces), or to the end of the statement
 *   to="text"              or to the first line from there on containing this text
 */
export function fillSnippets(body, docs, config, where) {
  return body.replace(SNIPPET, (whole, lang, info) => {
    const { file: ref, from, to } = attrs(info);
    const { repo, file } = splitRef(ref);
    const source = docs.sources[ref];
    if (source == null) throw new Error(`${where}: code sample ${ref} was not loaded`);
    const code = extract(source, { from, to }, `${where}: ${ref}`);
    const tag = docs.tags[repo];
    const link = `https://github.com/${config.docs.repos[repo]}/blob/${tag}/${file}`;
    const fence = code.includes('```') ? '````' : '```';
    return `${fence}${lang}\n${code}\n${fence}\n\n<p class="snippet-src mono"><a href="${link}" rel="noopener">${file}</a></p>`;
  });
}

function extract(text, { from, to }, where) {
  const lines = text.replace(/\r/g, '').split('\n');
  if (!from) {
    // The licence header and the blank lines after it are not part of the sample.
    const joined = lines.join('\n').replace(/^\/\*[\s\S]*?\*\/\s*/, '');
    return joined.replace(/\s+$/, '');
  }
  const start = lines.findIndex((line) => line.includes(from));
  if (start < 0) throw new Error(`${where}: the code sample starts at "${from}", which is no longer in the file`);
  let end = -1;
  if (to) {
    end = lines.findIndex((line, index) => index >= start && line.includes(to));
    if (end < 0) throw new Error(`${where}: the code sample ends at "${to}", which is no longer in the file`);
  } else {
    // To the end of the statement or block: braces and parentheses balanced, on a line ending in ";" or "}".
    let braces = 0;
    let parens = 0;
    for (let index = start; index < lines.length && end < 0; index++) {
      const code = lines[index].replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, '""').replace(/\/\/.*$/, '').trimEnd();
      for (const char of code) {
        if (char === '{') braces++;
        else if (char === '}') braces--;
        else if (char === '(') parens++;
        else if (char === ')') parens--;
      }
      if (braces <= 0 && parens <= 0 && /[;}]$/.test(code)) end = index;
    }
    if (end < 0) throw new Error(`${where}: the code sample from "${from}" never closes`);
  }
  return dedent(lines.slice(start, end + 1));
}

function dedent(lines) {
  const indent = Math.min(...lines.filter((line) => line.trim()).map((line) => line.length - line.trimStart().length));
  return lines.map((line) => line.slice(indent)).join('\n').replace(/\s+$/, '');
}
