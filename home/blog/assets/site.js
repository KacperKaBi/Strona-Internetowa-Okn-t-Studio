const root = document.currentScript.dataset.root;

function pageUrl(href) {
  const url = new URL(href, document.baseURI);
  if (location.protocol === 'file:' && url.protocol === 'file:' && url.pathname.endsWith('/')) {
    url.pathname += 'index.html';
    return url.href;
  }
  return href;
}

if (location.protocol === 'file:') {
  document.querySelectorAll('a[href]').forEach(link => {
    link.href = pageUrl(link.getAttribute('href'));
  });
}

const date = document.querySelector('[data-dateline]');
if (date) {
  date.textContent = new Intl.DateTimeFormat('pl', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Warsaw',
  }).format(new Date());
}

const searchForm = document.querySelector('.search-form');
if (searchForm) {
  const input = searchForm.querySelector('input');
  const status = document.querySelector('.search-status');
  const list = document.querySelector('.search-results');
  const entries = JSON.parse(document.getElementById('search-index').textContent);

  function normalize(value) {
    return value.toLocaleLowerCase('pl').normalize('NFD')
      .replace(/\p{Diacritic}/gu, '').replaceAll('ł', 'l');
  }

  function search() {
    const terms = normalize(input.value.trim()).split(/\s+/).filter(Boolean);
    list.replaceChildren();
    if (!terms.length) {
      status.textContent = 'Wpisz słowo, aby wyszukać artykuły.';
      return;
    }
    const results = entries.filter(entry => {
      const text = normalize([entry.title, entry.summary, entry.category, entry.author].join(' '));
      return terms.every(term => text.includes(term));
    });
    status.textContent = results.length ? `Znalezione artykuły (${results.length})` : 'Brak wyników. Spróbuj innego słowa.';
    const rows = results.map(entry => {
      const row = document.createElement('li');
      const link = document.createElement('a');
      const category = document.createElement('span');
      const title = document.createElement('strong');
      const summary = document.createElement('p');
      link.href = pageUrl(root + entry.url);
      category.textContent = entry.category;
      title.textContent = entry.title;
      summary.textContent = entry.summary;
      link.append(category, title, summary);
      row.append(link);
      return row;
    });
    list.append(...rows);
  }

  searchForm.addEventListener('submit', event => {
    event.preventDefault();
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      const query = input.value.trim();
      if (query) url.searchParams.set('q', query);
      else url.searchParams.delete('q');
      history.replaceState(null, '', url);
    }
    search();
  });
  input.value = new URLSearchParams(location.search).get('q') || '';
  if (input.value) search();
}

const share = document.querySelector('.share-button');
if (share && location.protocol !== 'file:') {
  share.hidden = false;
  const status = document.querySelector('.share-status');
  share.addEventListener('click', async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url: location.href });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    status.hidden = false;
    try {
      await navigator.clipboard.writeText(location.href);
      status.textContent = 'Skopiowano link do artykułu.';
    } catch {
      const field = document.createElement('input');
      field.type = 'url';
      field.readOnly = true;
      field.value = location.href;
      field.setAttribute('aria-label', 'Link do artykułu');
      status.replaceChildren(field);
      field.select();
    }
  });
}
