import { escape, html, raw } from '../lib/html.mjs';
import { renderMarkdown } from '../lib/markdown.mjs';
import { format } from '../i18n/index.mjs';
import { icon, sectionHead, title } from './partials.mjs';

/*
 * The documentation for mod authors: the guides (Markdown in content/docs, one per locale) and the
 * reference, rendered from the Loader's api.json. The reference text is English in every locale
 * (it is the code's own documentation); the words around it follow the page's language.
 *
 *   /docs/                          overview (the guide "overview") and the contents
 *   /docs/<guide>/                  a guide
 *   /docs/reference/<package>/      one page per package, an anchor per type and member
 *   /docs/reference/events/         the events catalog, by area, with each contract
 *   /docs/reference/steinmod-json/  the manifest's fields
 *   /docs/reference/rewritten-targets/  what a mixin cannot change, and what to use instead
 */

const PACKAGE_PREFIX = 'dev.xavier.stein.loader.';
const EVENT_PACKAGE = 'dev.xavier.stein.loader.api.event';
const SPECIAL = { catalog: '/docs/reference/events/', targets: '/docs/reference/rewritten-targets/', steinmod: '/docs/reference/steinmod-json/' };

/** The page slug of a package: dev.xavier.stein.loader.api.event → api-event. */
export const packageSlug = (name) => name.replace(PACKAGE_PREFIX, '').replace(/\./g, '-');

/**
 * Lookups over api.json, made once per build: types by address and by simple name, and every
 * member anchor, so links are checked while the pages are written.
 */
export function indexApi(api) {
  const types = new Map();
  const byName = new Map();
  const anchors = new Set();
  for (const pkg of api.packages) {
    for (const type of pkg.types) {
      types.set(`${pkg.name}/${type.name}`, { pkg, type });
      byName.set(type.name, [...(byName.get(type.name) ?? []), pkg.name]);
      anchors.add(`${pkg.name}/${type.name}`);
      for (const member of type.members) anchors.add(`${pkg.name}/${member.anchor}`);
    }
  }
  return { api, types, byName, anchors, packages: new Set(api.packages.map((pkg) => pkg.name)) };
}

/**
 * The site path of an api: address. Full form api:<package>/<Type>[:<member>]; the guides may write
 * api:<Type>[:<member>] when the name is unique, api:<package>, or api:catalog / targets / steinmod.
 * An address that leads nowhere fails the build.
 */
export function apiPath(index, address, where = '') {
  const target = address.replace(/^api:/, '');
  if (SPECIAL[target]) return SPECIAL[target];
  if (index.packages.has(target)) return `/docs/reference/${packageSlug(target)}/`;
  let full = target;
  if (!target.includes('/')) {
    const typeName = target.split(':')[0];
    const owners = index.byName.get(typeName) ?? [];
    if (owners.length !== 1) throw new Error(`${where}: link "${address}" ${owners.length ? 'is ambiguous' : 'names no API type'}`);
    full = `${owners[0]}/${target}`;
  }
  if (!index.anchors.has(full)) throw new Error(`${where}: link "${address}" leads to nothing in api.json`);
  const [pkg, fragment] = [full.slice(0, full.indexOf('/')), full.slice(full.indexOf('/') + 1)];
  return `/docs/reference/${packageSlug(pkg)}/#${fragment}`;
}

/** Markdown with api: links and site paths resolved to the page's locale. */
const md = (ctx, text, where) =>
  raw(
    renderMarkdown(text ?? '', {
      resolveUrl: (href) => {
        if (href.startsWith('api:')) return ctx.href(apiPath(ctx.docs.index, href, where));
        // A site path in a guide is written without the locale: it stays in the reader's.
        return href.startsWith('/') ? ctx.href(href) : href;
      },
    }),
  );

/** The menu of the documentation, on every docs page. */
function docsNav(ctx, current) {
  const { t, docs } = ctx;
  const d = t.docs;
  const link = (path, label, mono = false) => html`<li><a class="docs-nav__link${mono ? ' mono' : ''}" href="${ctx.href(path)}"${path === current ? html` aria-current="page"` : ''}>${label}</a></li>`;
  return html`
      <nav class="docs-nav" aria-label="${d.contents}">
        <p class="docs-nav__head mono">${d.guides}</p>
        <ul>
          ${link('/docs/', d.overview)}
          ${docs.guides.filter((guide) => guide.slug !== 'overview').map((guide) => link(`/docs/${guide.slug}/`, guide.title))}
        </ul>
        <p class="docs-nav__head mono">${d.reference}</p>
        <ul>
          ${docs.api.packages.map((pkg) => link(`/docs/reference/${packageSlug(pkg.name)}/`, pkg.title))}
          ${link(SPECIAL.catalog, d.eventsTitle)}
          ${link(SPECIAL.steinmod, 'steinmod.json', true)}
          ${link(SPECIAL.targets, d.targetsTitle)}
        </ul>
      </nav>`;
}

/** The frame of every docs page: header, menu and content. */
function frame(ctx, path, { label, heading, lead, english = false }, content) {
  const { t } = ctx;
  return html`
    <header class="page-head">
      <div class="wrap">
        ${sectionHead('VII', label)}
        <h1 class="page-head__title">${title(heading)}</h1>
        ${lead ? html`<p class="section__lead">${lead}</p>` : ''}
      </div>
    </header>
    <section class="section section--tight">
      <div class="wrap docs">
        ${docsNav(ctx, path)}
        <div class="docs__main"${english && ctx.locale.lang !== 'en' ? html` lang="en"` : ''}>
          ${english ? html`<p class="docs__note mono"${ctx.locale.lang !== 'en' ? html` lang="${ctx.locale.lang}"` : ''}>${format(t.docs.referenceNote, { version: ctx.docs.api.loader })}</p>` : ''}
          ${content}
        </div>
      </div>
    </section>`;
}

/* ── guides ─────────────────────────────────────────────────────────────── */

/** /docs/: the overview guide, then the guides and the reference as cards. */
export function docsHome(ctx) {
  const { t, docs } = ctx;
  const d = t.docs;
  const overview = docs.guides.find((guide) => guide.slug === 'overview');
  return frame(ctx, '/docs/', { label: d.label, heading: d.heading, lead: d.lead }, html`
          ${guideBody(ctx, overview)}
          <h2 class="docs__h2">${d.guides}</h2>
          <div class="cards cards--2">
            ${docs.guides.filter((guide) => guide.slug !== 'overview').map((guide) => html`
            <a class="card card--hover docs-card" href="${ctx.href(`/docs/${guide.slug}/`)}"${guide.fallback ? html` lang="${guide.lang}"` : ''}>
              <h3 class="card__title">${guide.title}</h3>
              ${guide.summary ? html`<p>${guide.summary}</p>` : ''}
            </a>`)}
          </div>
          <h2 class="docs__h2">${d.reference}</h2>
          <div class="cards cards--2" lang="en">
            ${docs.api.packages.map((pkg) => html`
            <a class="card card--hover docs-card" href="${ctx.href(`/docs/reference/${packageSlug(pkg.name)}/`)}">
              <span class="card__k mono">${pkg.name}</span>
              <h3 class="card__title">${pkg.title}</h3>
              <p>${plain(pkg.summary)}</p>
            </a>`)}
          </div>
          <ul class="docs-links">
            <li><a class="inline-link" href="${ctx.href(SPECIAL.catalog)}">${d.eventsTitle} ${icon('arrow', 12)}</a></li>
            <li><a class="inline-link" href="${ctx.href(SPECIAL.steinmod)}"><span class="mono">steinmod.json</span> ${icon('arrow', 12)}</a></li>
            <li><a class="inline-link" href="${ctx.href(SPECIAL.targets)}">${d.targetsTitle} ${icon('arrow', 12)}</a></li>
          </ul>`);
}

export function guidePage(ctx, guide) {
  const { t, docs } = ctx;
  const list = docs.guides.filter((item) => item.slug !== 'overview');
  const index = list.findIndex((item) => item.slug === guide.slug);
  const prev = list[index - 1];
  const next = list[index + 1];
  return frame(ctx, `/docs/${guide.slug}/`, { label: t.docs.guides, heading: guide.title, lead: guide.summary }, html`
          ${guideBody(ctx, guide)}
          <nav class="post__nav" aria-label="${t.docs.guides}">
            ${prev ? html`<a class="post__nav-item" href="${ctx.href(`/docs/${prev.slug}/`)}"><span class="mono">${t.common.previous}</span>${prev.title}</a>` : html`<a class="post__nav-item" href="${ctx.href('/docs/')}"><span class="mono">${t.common.previous}</span>${t.docs.overview}</a>`}
            ${next ? html`<a class="post__nav-item post__nav-item--next" href="${ctx.href(`/docs/${next.slug}/`)}"><span class="mono">${t.common.next}</span>${next.title}</a>` : ''}
          </nav>`);
}

function guideBody(ctx, guide) {
  const { t } = ctx;
  return html`
          ${guide.fallback ? html`<p class="fallback mono">${format(t.docs.fallback, { language: t.languages[guide.fallback.code] })}</p>` : ''}
          <div class="prose prose--docs"${guide.fallback ? html` lang="${guide.lang}"` : ''}>${md(ctx, guide.filled, `guide ${guide.slug} (${guide.lang})`)}</div>`;
}

/* ── reference ──────────────────────────────────────────────────────────── */

/** One package: its description, an index of its types, then every type with its members. */
export function packagePage(ctx, pkg) {
  const { t } = ctx;
  const d = t.docs;
  const path = `/docs/reference/${packageSlug(pkg.name)}/`;
  return frame(ctx, path, { label: d.reference, heading: pkg.title, lead: '', english: true }, html`
          <p class="api-pkg mono">package ${pkg.name}</p>
          <div class="prose prose--docs">${md(ctx, pkg.description, pkg.name)}</div>
          <h2 class="docs__h2">${d.types}</h2>
          <div class="table-scroll">
            <table class="api-index">
              <tbody>
                ${pkg.types.map((type) => html`
                <tr${type.deprecated ? html` class="is-deprecated"` : ''}>
                  <th scope="row"><a href="#${type.name}"><code>${type.name}</code></a></th>
                  <td class="api-index__kind mono">${type.contract ? 'event' : type.kind}</td>
                  <td>${plain(type.summary)}</td>
                </tr>`)}
              </tbody>
            </table>
          </div>
          ${pkg.types.map((type) => typeSection(ctx, pkg, type))}`);
}

function typeSection(ctx, pkg, type) {
  const d = ctx.t.docs;
  const where = `${pkg.name}/${type.name}`;
  return html`
          <section class="api-type" id="${type.name}" aria-labelledby="h-${type.name}">
            <h2 class="api-type__name" id="h-${type.name}"><a class="api-anchor" href="#${type.name}" aria-label="${d.anchor}">#</a><code>${type.name}</code></h2>
            ${badges(ctx, type)}
            <pre class="api-sig"><code>${signature(ctx, type.signature, type.refs)}</code></pre>
            ${type.deprecated ? deprecation(ctx, type.deprecated, where) : ''}
            ${type.contract ? contract(ctx, type.contract) : ''}
            <div class="prose prose--docs">${md(ctx, type.description, where)}</div>
            ${type.inherits?.length ? html`<p class="api-inherits">${d.inherits}: ${type.inherits.map((address, index) => html`${index ? ', ' : ''}<a href="${ctx.href(apiPath(ctx.docs.index, address, where))}"><code>${address.split('/').pop()}</code></a>`)}</p>` : ''}
            ${type.members.length ? html`<div class="api-members">${type.members.map((member) => memberEntry(ctx, pkg, type, member))}</div>` : ''}
          </section>`;
}

function memberEntry(ctx, pkg, type, member) {
  const d = ctx.t.docs;
  const where = `${pkg.name}/${member.anchor}`;
  const params = (member.params ?? []).filter((param) => param.description);
  return html`
              <article class="api-member${member.deprecated ? ' is-deprecated' : ''}" id="${member.anchor}">
                <h3 class="api-member__sig"><a class="api-anchor" href="#${member.anchor}" aria-label="${d.anchor}">#</a><code>${signature(ctx, member.signature, member.refs)}</code></h3>
                ${badges(ctx, member, type)}
                ${member.deprecated ? deprecation(ctx, member.deprecated, where) : ''}
                ${member.description ? html`<div class="prose prose--docs">${md(ctx, member.description, where)}</div>` : ''}
                ${member.value != null ? html`<p class="api-value"><span class="mono">${d.value}</span> <code>${member.value}</code></p>` : ''}
                ${params.length || member.returns?.description || member.throws?.length ? html`
                <dl class="api-params">
                  ${params.length ? html`<dt class="mono">${d.parameters}</dt>${params.map((param) => html`<dd><code>${param.name}</code> ${md(ctx, param.description, where)}</dd>`)}` : ''}
                  ${member.returns?.description ? html`<dt class="mono">${d.returns}</dt><dd>${md(ctx, member.returns.description, where)}</dd>` : ''}
                  ${member.throws?.length ? html`<dt class="mono">${d.throws}</dt>${member.throws.map((item) => html`<dd><code>${item.type}</code> ${md(ctx, item.description, where)}</dd>`)}` : ''}
                </dl>` : ''}
              </article>`;
}

/** Kind, @Experimental version and deprecation, as tags. A member shows its version only when it differs from its type's. */
function badges(ctx, item, owner) {
  const d = ctx.t.docs;
  const tags = [];
  if (!owner) tags.push(html`<span class="sl-tag sl-tag--pill">${item.contract ? 'event' : item.kind}</span>`);
  if (item.since && (!owner || owner.since !== item.since)) tags.push(html`<span class="sl-tag sl-tag--pill sl-tag--ritual">${format(d.since, { version: item.since })}</span>`);
  if (item.deprecated) tags.push(html`<span class="sl-tag sl-tag--pill api-warn">${item.deprecated.forRemoval ? d.forRemoval : d.deprecated}</span>`);
  return tags.length ? html`<p class="api-tags">${tags}</p>` : '';
}

function deprecation(ctx, deprecated, where) {
  const d = ctx.t.docs;
  return html`
                <div class="api-deprecated">
                  <p class="mono">${deprecated.forRemoval ? d.forRemoval : d.deprecated}${deprecated.replacement ? html` · ${d.replacement}: <a href="${ctx.href(apiPath(ctx.docs.index, deprecated.replacement, where))}"><code>${deprecated.replacementLabel}</code></a>` : ''}</p>
                  ${deprecated.text ? html`<div class="prose prose--docs">${md(ctx, deprecated.text, where)}</div>` : ''}
                </div>`;
}

/** An event's contract, each value linked to the constant that explains it. */
function contract(ctx, c) {
  const d = ctx.t.docs;
  const value = (enumName, constant) => html`<a href="${ctx.href(apiPath(ctx.docs.index, `api:${EVENT_PACKAGE}/${enumName}:${constant}`))}"><code>${constant}</code></a>`;
  const area = ctx.docs.api.eventAreas.find((item) => item.id === c.area);
  return html`
            <dl class="api-contract">
              <div><dt class="mono">${d.phase}</dt><dd>${value('Phase', c.phase)}</dd></div>
              <div><dt class="mono">${d.capabilities}</dt><dd>${c.capabilities.map((cap) => html`${value('Capability', cap)} `)}</dd></div>
              <div><dt class="mono">${d.chain}</dt><dd>${value('Chain', c.chain)}</dd></div>
              <div><dt class="mono">${d.thread}</dt><dd>${value('EventThread', c.thread)}</dd></div>
              ${area ? html`<div><dt class="mono">${d.area}</dt><dd><a href="${ctx.href(`${SPECIAL.catalog}#area-${area.id}`)}">${area.title}</a></dd></div>` : ''}
            </dl>`;
}

/** A signature with the API types it names linked to their place. */
function signature(ctx, text, refs = {}) {
  const names = Object.keys(refs).sort((a, b) => b.length - a.length);
  if (!names.length) return text;
  const pattern = new RegExp(`(?<![\\w.])(${names.map((name) => name.replace(/[.$]/g, '\\$&')).join('|')})(?![\\w])`, 'g');
  const out = [];
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    out.push(escape(text.slice(last, match.index)));
    out.push(`<a href="${escape(ctx.href(apiPath(ctx.docs.index, refs[match[1]])))}">${escape(match[1])}</a>`);
    last = match.index + match[0].length;
  }
  out.push(escape(text.slice(last)));
  return raw(out.join(''));
}

/** A first sentence without its Markdown marks, for tables and cards. */
function plain(text) {
  return (text ?? '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\\(.)/g, '$1').replace(/[*`]/g, '');
}

/* ── catalog, manifest, rewritten targets ──────────────────────────────── */

export function eventsPage(ctx) {
  const { t, docs } = ctx;
  const d = t.docs;
  const enumType = (name) => docs.index.types.get(`${EVENT_PACKAGE}/${name}`)?.type;
  return frame(ctx, SPECIAL.catalog, { label: d.reference, heading: d.eventsTitle, lead: d.eventsLead, english: true }, html`
          <nav class="docs-toc" aria-label="${d.onThisPage}">
            <ul>${docs.api.eventAreas.map((area) => html`<li><a href="#area-${area.id}">${area.title}</a></li>`)}<li><a href="#contracts">${d.legend}</a></li></ul>
          </nav>
          ${docs.api.eventAreas.map((area) => html`
          <section class="api-area" id="area-${area.id}" aria-labelledby="h-area-${area.id}">
            <h2 class="docs__h2" id="h-area-${area.id}">${area.title}</h2>
            <p class="api-area__lead">${area.description}</p>
            <div class="table-scroll">
              <table class="api-events">
                <thead><tr><th scope="col">${d.event}</th><th scope="col">${d.phase}</th><th scope="col">${d.capabilities}</th><th scope="col">${d.chain}</th><th scope="col">${d.thread}</th><th scope="col">${d.summary}</th></tr></thead>
                <tbody>
                  ${area.events.map((address) => {
                    const { type } = docs.index.types.get(address.replace(/^api:/, ''));
                    const c = type.contract;
                    return html`
                  <tr>
                    <th scope="row"><a href="${ctx.href(apiPath(docs.index, address))}"><code>${type.name}</code></a></th>
                    <td class="mono">${c.phase}</td>
                    <td class="mono">${c.capabilities.filter((cap) => cap !== 'OBSERVE').join(' ') || '—'}</td>
                    <td class="mono">${c.chain}</td>
                    <td class="mono">${c.thread}</td>
                    <td>${plain(type.summary)}</td>
                  </tr>`;
                  })}
                </tbody>
              </table>
            </div>
          </section>`)}
          <section class="api-area" id="contracts" aria-labelledby="h-contracts">
            <h2 class="docs__h2" id="h-contracts">${d.legend}</h2>
            ${['Phase', 'Capability', 'Chain', 'EventThread'].map((name) => enumType(name)).filter(Boolean).map((type) => html`
            <h3 class="docs__h3"><a href="${ctx.href(apiPath(docs.index, `api:${EVENT_PACKAGE}/${type.name}`))}"><code>${type.name}</code></a></h3>
            <dl class="api-legend">
              ${type.members.filter((member) => member.kind === 'enumConstant').map((member) => html`<div><dt><code>${member.name}</code></dt><dd>${md(ctx, member.description, type.name)}</dd></div>`)}
            </dl>`)}
          </section>`);
}

export function steinmodPage(ctx) {
  const { t, docs } = ctx;
  const d = t.docs;
  const s = docs.api.steinmod;
  return frame(ctx, SPECIAL.steinmod, { label: d.reference, heading: 'steinmod.json', lead: '', english: true }, html`
          <div class="prose prose--docs">${md(ctx, s.description, 'steinmod')}</div>
          <h2 class="docs__h2">${d.example}</h2>
          <pre class="api-sig"><code>${JSON.stringify(s.example, null, 2)}</code></pre>
          <h2 class="docs__h2">${d.fields}</h2>
          <div class="table-scroll">
            <table class="api-events">
              <thead><tr><th scope="col">${d.field}</th><th scope="col">${d.type}</th><th scope="col">${d.required}</th><th scope="col">${d.loader}</th><th scope="col">${d.meaning}</th></tr></thead>
              <tbody>
                ${s.fields.map((field) => html`
                <tr id="field-${field.name}">
                  <th scope="row"><code>${field.name}</code></th>
                  <td class="mono">${field.type}</td>
                  <td class="mono">${field.required ? d.yes : ''}</td>
                  <td class="mono">${field.since}</td>
                  <td>${md(ctx, field.description, `steinmod ${field.name}`)}</td>
                </tr>`)}
              </tbody>
            </table>
          </div>`);
}

export function targetsPage(ctx) {
  const { t, docs } = ctx;
  const d = t.docs;
  // Overloads read the same once the descriptor is left out: one row each.
  const seen = new Set();
  const rows = docs.api.rewrittenTargets.targets.filter((row) => {
    const key = [row.kind, row.mcp, row.severity, row.use].join('\u0000');
    return seen.has(key) ? false : seen.add(key);
  });
  const kinds = ['gfx', 'body', 'redirect'];
  return frame(ctx, SPECIAL.targets, { label: d.reference, heading: d.targetsTitle, lead: d.targetsLead, english: true }, html`
          <div class="prose prose--docs" lang="${ctx.locale.lang}">${raw(format(d.targetsHtml, { mixins: escape(ctx.href('/docs/mixins/')) }))}</div>
          <nav class="docs-toc" aria-label="${d.onThisPage}">
            <ul>${kinds.map((kind) => html`<li><a href="#kind-${kind}">${d.kinds[kind]}</a> <span class="mono dim">${rows.filter((row) => row.kind === kind).length}</span></li>`)}</ul>
          </nav>
          ${kinds.map((kind) => html`
          <section class="api-area" id="kind-${kind}" aria-labelledby="h-kind-${kind}">
            <h2 class="docs__h2" id="h-kind-${kind}">${d.kinds[kind]}</h2>
            <p class="api-area__lead" lang="${ctx.locale.lang}">${d.kindsLead[kind]}</p>
            <div class="table-scroll">
              <table class="api-events">
                <thead><tr><th scope="col">${d.method}</th><th scope="col">${d.ifTargeted}</th><th scope="col">${d.use}</th></tr></thead>
                <tbody>
                  ${rows.filter((row) => row.kind === kind).map((row) => html`
                  <tr>
                    <th scope="row"><code>${row.mcp}</code></th>
                    <td class="mono">${row.severity === 'warn' ? d.severityWarn : d.severityError}</td>
                    <td>${row.use}</td>
                  </tr>`)}
                </tbody>
              </table>
            </div>
          </section>`)}`);
}
