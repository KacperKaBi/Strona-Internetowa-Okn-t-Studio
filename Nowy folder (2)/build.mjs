import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import matter from 'gray-matter';
import MarkdownIt from 'markdown-it';

const categories = [
  { id: 'swiat', name: 'Świat', lead: 'Miejsca, ludzie i to, jak zmienia się przestrzeń wokół nas.' },
  { id: 'technologia', name: 'Technologia', lead: 'Sprzęt, pomysły i nawyki, które zmieniają naszą codzienność.' },
  { id: 'kultura', name: 'Kultura', lead: 'O muzyce, sztuce i tym, co zostaje z nami po ostatnim utworze.' },
  { id: 'lifestyle', name: 'Lifestyle', lead: 'Rzeczy, które składają się na dobrze spędzony dzień.' },
  { id: 'podroze', name: 'Podróże', lead: 'Opowieści z drogi i pomysły na następny wyjazd.' },
];
const categoryById = new Map(categories.map(item => [item.id, item]));
const site = JSON.parse(await readFile('tresci/ustawienia.json', 'utf8'));
const blog = 'home/blog';
const mediaFolder = join(blog, 'media');
const homeHtml = await readFile(join(blog, 'blog.html'), 'utf8');
const markdown = new MarkdownIt({ html: false, linkify: true });
const out = 'dist';
const words = new Intl.Segmenter('pl', { granularity: 'word' });
const shortDate = new Intl.DateTimeFormat('pl', { day: 'numeric', month: 'long', timeZone: 'Europe/Warsaw' });
const longDate = new Intl.DateTimeFormat('pl', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Warsaw' });

function escape(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

const icons = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  diagonal: '<path d="M6 18 18 6M8 6h10v10"/>',
  dots: '<path d="M12 3v18M3 12h18m-15.4-6.4 12.8 12.8m0-12.8L5.6 18.4"/>',
  pen: '<path d="m16 4 4 4M4 20l4.8-1 11-11a2.8 2.8 0 0 0-4-4l-11 11Z"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  share: '<path d="M12 15V3m-4 4 4-4 4 4M6 12H4v9h16v-9h-2"/>',
};
function icon(name, size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}

function mediaName(value) {
  const clean = String(value ?? '').replace(/^\/?media\//, '');
  if (!clean || !/\.(avif|gif|jpe?g|png|webp)$/iu.test(clean) || clean.includes('\\')) return '';
  const folder = resolve(mediaFolder);
  const target = resolve(folder, clean);
  return target.startsWith(folder + sep) ? relative(folder, target).split(sep).join('/') : '';
}

function mediaUrl(root, filename) {
  return root + 'media/' + filename.split('/').map(encodeURIComponent).join('/');
}

function parseDate(value, slug) {
  const date = value instanceof Date ? value : new Date(String(value));
  if (!value || Number.isNaN(date.getTime())) throw new Error(`Nieprawidłowa data wpisu ${slug}`);
  return date;
}

const posts = [];
for (const filename of await readdir('tresci/wpisy')) {
  if (!filename.endsWith('.md')) continue;
  const slug = filename.slice(0, -3);
  const { data, content } = matter(await readFile(join('tresci/wpisy', filename), 'utf8'));
  if (data.draft === true) continue;

  const category = categoryById.get(data.category);
  if (!category || !data.title?.trim() || !data.summary?.trim() || !data.author?.trim() || !content.trim()) {
    throw new Error(`Uzupełnij tytuł, zajawkę, dział, autora i treść we wpisie ${filename}`);
  }

  const image = mediaName(data.image);
  if (data.image && (!image || !await stat(join(mediaFolder, image)).then(file => file.isFile()).catch(() => false))) {
    throw new Error(`Sprawdź zdjęcie okładkowe we wpisie ${filename}`);
  }

  const date = parseDate(data.date, slug);
  const html = markdown.render(content);
  const wordCount = Array.from(words.segment(content)).filter(word => word.isWordLike).length;
  posts.push({
    title: data.title, summary: data.summary, category, author: data.author, image,
    imageAlt: data.imageAlt || '', featured: data.featured === true,
    slug, url: `wpis/${encodeURIComponent(slug)}/`, date, content: html,
    duration: Math.max(1, Math.ceil(wordCount / 210)),
  });
}
posts.sort((a, b) => b.date - a.date || a.slug.localeCompare(b.slug, 'pl'));

function brand(root) {
  return `<a class="brand" href="${root}blog.html" aria-label="${escape(site.name)} – strona główna">
    <img class="brand-mark" src="${root}../img/logo.png" width="36" height="36" alt="">
    <span class="brand-name">OKN’T<span> MAGAZYN</span></span>
  </a>`;
}

function layout({ root = '', title, description = site.description, active, body }) {
  const name = escape(site.name);
  const pageTitle = title ? `${escape(title)} | ${name}` : name;
  const links = [{ id: 'studio', name: 'Studio', url: `${root}../home.html` },
    { id: 'start', name: 'Blog', url: `${root}blog.html` }, ...categories.map(category => ({
    ...category, url: `${root}dzial/${category.id}/`,
  }))];
  return `<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0a0a0a">
  <meta name="description" content="${escape(description)}">
  <meta property="og:title" content="${pageTitle}">
  <meta property="og:description" content="${escape(description)}">
  <title>${pageTitle}</title>
  <link rel="icon" href="${root}../img/logo.png" type="image/png">
  <link rel="stylesheet" href="${root}assets/fonts.css">
  <link rel="stylesheet" href="${root}assets/style.css">
  <script defer src="${root}assets/site.js" data-root="${root}"></script>
</head>
<body>
  <a class="skip" href="#tresc">Przejdź do treści</a>
  <header class="site-header">
    <div class="shell header-layout">
      ${brand(root)}
      <nav class="site-nav" aria-label="Główne działy">
        ${links.map(link => `<a href="${link.url}"${active === link.id ? ' aria-current="page"' : ''}>${link.name}</a>`).join('')}
      </nav>
      <div class="header-actions">
        <a class="icon-button search-trigger" aria-label="Szukaj" href="${root}szukaj/">${icon('search')}</a>
        <a class="staff-button" aria-label="Redakcja" href="${root}redakcja/"${active === 'redakcja' ? ' aria-current="page"' : ''}>${icon('pen', 15)}<span>Redakcja</span></a>
      </div>
    </div>
  </header>
  ${body}
  <footer class="site-footer">
    <div class="shell footer-layout">
      <div>${brand(root)}<p>${escape(site.description)}</p></div>
      <nav aria-label="Menu w stopce">
        <a href="${root}../home.html">Studio</a>
        <a href="${root}artykuly/">Wszystkie artykuły</a>
        <a href="${root}redakcja/">Panel redakcji</a>
      </nav>
      <p class="copyright">Projekt OKN’T Studio</p>
    </div>
  </footer>
</body>
</html>`;
}

function cover(post, root, { alt = '', highPriority = false, eager = false } = {}) {
  if (!post.image) return '<span class="cover-placeholder" aria-hidden="true"></span>';
  return `<img src="${mediaUrl(root, post.image)}" alt="${escape(alt)}" ${highPriority ? 'fetchpriority="high"' : eager ? '' : 'loading="lazy" decoding="async"'}>`;
}

function label(post) {
  return `<span class="category-label">${escape(post.category.name)}</span>`;
}

function publishedDate(post, full = false) {
  return `<time datetime="${post.date.toISOString().slice(0, 10)}">${(full ? longDate : shortDate).format(post.date)}</time>`;
}

function card(post, root, heading, eager) {
  return `<article class="card">
    <a class="card-link" href="${root + post.url}">
      <div class="card-image">${cover(post, root, { eager })}</div>
      <div class="card-copy">
        <div class="card-meta">${label(post)}${publishedDate(post)}</div>
        <${heading}>${escape(post.title)}</${heading}>
        <p>${escape(post.summary)}</p>
      </div>
    </a>
  </article>`;
}

function grid(items, root, { heading = 'h3', eager = false } = {}) {
  if (!items.length) return '<p class="empty">Wkrótce pojawią się tu pierwsze artykuły.</p>';
  return `<div class="card-grid">${items.map((post, index) => card(post, root, heading, eager && index < 4)).join('')}</div>`;
}

function home() {
  const lead = posts.find(post => post.featured) || posts[0];
  const rest = posts.filter(post => post !== lead);
  const fragments = {
    'wpis-glowny': lead ? `<article class="hero">
          <a class="hero-link" href="${lead.url}">
            <div class="hero-image">${cover(lead, '', { highPriority: true })}</div>
            <div class="hero-copy">
              <div class="hero-meta"><span class="hero-pill">${escape(lead.category.name)}</span><span>${lead.duration} min czytania</span></div>
              <h2>${escape(lead.title)}</h2>
              <p>${escape(lead.summary)}</p>
              <span class="hero-cta">Czytaj artykuł ${icon('arrow', 19)}</span>
            </div>
          </a>
        </article>` : '<p class="empty">Wkrótce pojawią się tu pierwsze artykuły.</p>',
    'polecane-wpisy': rest.length ? `<ul class="pick-list">${rest.slice(0, 3).map(post => `<li>
            <a href="${post.url}" class="pick">
              <div class="pick-image">${cover(post, '', { eager: true })}</div>
              <div class="pick-copy">${label(post)}<h3>${escape(post.title)}</h3></div>
              <span class="pick-arrow">${icon('diagonal', 15)}</span>
            </a>
          </li>`).join('')}</ul>` : '<p class="picks-empty">Wkrótce więcej artykułów.</p>',
    'najnowsze-wpisy': grid((rest.length ? rest : posts).slice(0, 8), '', { eager: true }),
  };
  return homeHtml.replace(/^([ \t]*)<!-- CMS: (wpis-glowny|polecane-wpisy|najnowsze-wpisy) -->[\s\S]*?^ *<!-- \/CMS: \2 -->/gm,
    (_, indent, section) => `${indent}${fragments[section]}`);
}

function breadcrumb(root, name, category) {
  return `<nav class="breadcrumbs" aria-label="Ścieżka strony">
    <a href="${root}blog.html">Blog</a>${icon('chevron', 13)}
    ${category ? `<a href="${root}dzial/${category.id}/">${escape(category.name)}</a>${icon('chevron', 13)}` : ''}
    <span aria-current="page">${escape(name)}</span>
  </nav>`;
}

function listing(category) {
  const root = category ? '../../' : '../';
  const name = category?.name || 'Wszystkie artykuły';
  const body = `<main id="tresc" class="shell interior listing">
    ${breadcrumb(root, name)}
    <div class="page-heading"><h1>${escape(name)}<span>.</span></h1>${category ? `<p>${escape(category.lead)}</p>` : ''}</div>
    <nav class="chips" aria-label="Filtruj według działu">
      <a href="${root}artykuly/"${category ? '' : ' aria-current="page"'}>Wszystkie</a>
      ${categories.map(item => `<a href="${root}dzial/${item.id}/"${category === item ? ' aria-current="page"' : ''}>${escape(item.name)}</a>`).join('')}
    </nav>
    ${grid(category ? posts.filter(post => post.category === category) : posts, root, { heading: 'h2' })}
  </main>`;
  return layout({ root, title: name, description: category?.lead, active: category?.id, body });
}

function article(post) {
  const root = '../../';
  const related = posts.filter(item => item !== post).sort((a, b) =>
    Number(b.category === post.category) - Number(a.category === post.category)
  ).slice(0, 3);
  const body = `<main id="tresc" class="shell interior">
    ${breadcrumb(root, post.title, post.category)}
    <article class="story">
      <header class="story-heading">
        ${label(post)}
        <h1>${escape(post.title)}</h1>
        <p class="story-summary">${escape(post.summary)}</p>
        <div class="story-info">
          <span>${escape(post.author)}</span>
          ${publishedDate(post, true)}
          <span class="reading-time">${icon('clock', 16)} ${post.duration} min czytania</span>
          <button type="button" class="share-button" hidden>${icon('share', 17)} Udostępnij</button>
        </div>
        <p class="share-status" role="status" hidden></p>
      </header>
      ${post.image ? `<div class="story-image">${cover(post, root, { alt: post.imageAlt, highPriority: true })}</div>` : ''}
      <div class="story-text">${post.content.replaceAll('src="/media/', 'src="../../media/')}</div>
    </article>
    ${related.length ? `<section class="related"><div class="section-heading"><h2>Czytaj dalej</h2></div>${grid(related, root)}</section>` : ''}
  </main>`;
  return layout({ root, title: post.title, description: post.summary, active: post.category.id, body });
}

function editorial() {
  const root = '../';
  const cmsUrl = new URL(site.cmsUrl);
  if (cmsUrl.protocol !== 'https:' || cmsUrl.origin !== 'https://app.pagescms.org') {
    throw new Error('Adres panelu musi prowadzić do https://app.pagescms.org/');
  }
  const body = `<main id="tresc" class="shell interior">
    ${breadcrumb(root, 'Redakcja')}
    <section class="editor-panel">
      <div class="editor-mark">${icon('pen', 29)}</div>
      <h1>Panel redakcji</h1>
      <p>Dodawaj artykuły, zdjęcia i szkice w edytorze Pages CMS. Zaloguj się adresem e-mail, na który przyszło zaproszenie od redakcji.</p>
      <a class="primary-button" href="${escape(cmsUrl.href)}">Otwórz Pages CMS ${icon('diagonal', 16)}</a>
    </section>
  </main>`;
  return layout({ root, title: 'Panel redakcji', active: 'redakcja', body });
}

function search() {
  const root = '../';
  const index = JSON.stringify(posts.map(({ title, url, category, summary, author }) => ({
    title, url, category: category.name, summary, author,
  }))).replaceAll('<', '\\u003c');
  const body = `<main id="tresc" class="shell interior search-page">
    ${breadcrumb(root, 'Szukaj')}
    <div class="page-heading"><h1>Szukaj w magazynie<span>.</span></h1></div>
    <form class="search-form" role="search" method="get" action="./">
      <label class="sr-only" for="search">Słowo lub tytuł artykułu</label>
      <div class="search-field">${icon('search')}<input id="search" name="q" type="search" placeholder="Słowo lub tytuł artykułu" autocomplete="off"></div>
      <button class="primary-button" type="submit">Szukaj</button>
    </form>
    <p class="search-status" role="status"></p>
    <ul class="search-results"></ul>
    <script id="search-index" type="application/json">${index}</script>
    <noscript><p>Włącz JavaScript, aby skorzystać z wyszukiwarki, lub przejdź do <a href="../artykuly/">wszystkich artykułów</a>.</p></noscript>
  </main>`;
  return layout({ root, title: 'Szukaj', body });
}

async function emit(path, value) {
  const target = join(out, path);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, value);
}

const basePath = '/' + (process.env.BASE_PATH || '').split('/').filter(Boolean).map(encodeURIComponent).join('/');
const homePath = basePath.replace(/\/$/, '') + '/';
const blogPath = homePath + blog + '/';
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await Promise.all([
  ...['index.html', 'logo.png', 'music1.mp3'].map(file => cp(file, join(out, file))),
  cp('home', join(out, 'home'), {
    recursive: true,
    filter: source => {
      const entry = relative('home', source);
      return entry !== 'blog' && !entry.endsWith('desktop.ini')
        && entry !== join('botoknt', 'docs', 'Nowy Dokument tekstowy.txt');
    },
  }),
]);
await Promise.all([
  ...['assets', 'media'].map(dir => cp(join(blog, dir), join(out, blog, dir), { recursive: true })),
  emit(join(blog, 'blog.html'), home()),
  emit(join(blog, 'index.html'), home()),
  emit(join(blog, 'artykuly/index.html'), listing()),
  emit(join(blog, 'redakcja/index.html'), editorial()),
  emit(join(blog, 'szukaj/index.html'), search()),
  emit('404.html', layout({ root: blogPath, title: 'Strona nieznaleziona', body: `<main id="tresc" class="shell interior"><div class="page-heading"><h1>Strona nieznaleziona<span>.</span></h1><p>Ten adres mógł się zmienić.</p></div><a class="primary-button" href="${homePath}home/home.html">Wróć do studia</a></main>` })),
  emit('.nojekyll', ''),
  ...categories.map(category => emit(join(blog, `dzial/${category.id}/index.html`), listing(category))),
  ...posts.map(post => emit(join(blog, `wpis/${post.slug}/index.html`), article(post))),
]);
console.log(`Zbudowano OKN’T Studio i magazyn w ${out}/. Opublikowane wpisy: ${posts.length}.`);
