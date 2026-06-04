type Locale = 'en' | 'es' | 'ja' | 'fr';
type SearchScope = 'all' | 'sites' | 'categories' | 'topics';

const localeOrder: Locale[] = ['en', 'es', 'ja', 'fr'];

const storageKeys = {
  favorites: 'navigation-portal:favorites',
  recent: 'navigation-portal:recent',
  locale: 'navigation-portal:locale',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

function getPathLocale(pathname: string): Locale {
  const segment = pathname.split('/').filter(Boolean)[0];
  return localeOrder.includes(segment as Locale) ? (segment as Locale) : 'en';
}

function prefixPath(pathname: string, locale: Locale) {
  const parts = pathname.split('/').filter(Boolean);
  if (!parts.length) return `/${locale}/`;
  const [, ...rest] = parts;
  return `/${locale}/${rest.join('/')}/`.replace(/\/+/g, '/');
}

function normalizeSet(values: unknown): string[] {
  return Array.isArray(values) ? values.filter((item): item is string => typeof item === 'string') : [];
}

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s+/.-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function setupSearch() {
  const form = document.querySelector<HTMLFormElement>('[data-search-form]');
  const input = document.querySelector<HTMLInputElement>('[data-search-input]');
  const results = document.querySelector<HTMLElement>('[data-search-results]');
  const scopeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-search-scope]'));
  if (!form || !input || !results) return;

  let scope: SearchScope = (scopeButtons.find((button) => button.classList.contains('active'))?.dataset.searchScope as SearchScope) ?? 'all';
  const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-search-item]'));

  const apply = () => {
    const query = normalize(input.value);
    let visibleCount = 0;

    for (const card of cards) {
      const kind = card.dataset.kind as 'site' | 'category' | 'topic';
      if (scope !== 'all') {
        if (scope === 'sites' && kind !== 'site') {
          card.hidden = true;
          continue;
        }
        if (scope === 'categories' && kind !== 'category') {
          card.hidden = true;
          continue;
        }
        if (scope === 'topics' && kind !== 'topic') {
          card.hidden = true;
          continue;
        }
      }

      const haystack = normalize(
        [card.dataset.searchKeywords, card.dataset.title, card.dataset.subtitle, card.dataset.tags]
          .filter(Boolean)
          .join(' '),
      );
      const visible = !query || haystack.includes(query);
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    }

    results.textContent = query && visibleCount === 0 ? 'No results. Try another keyword or language.' : '';
  };

  scopeButtons.forEach((button) => {
    button.addEventListener('click', () => {
      scopeButtons.forEach((item) => item.classList.remove('active'));
      button.classList.add('active');
      scope = (button.dataset.searchScope as SearchScope) ?? 'all';
      apply();
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    apply();
  });

  input.addEventListener('input', apply);
  apply();
}

function setupFavorites() {
  const favoriteButtons = document.querySelectorAll<HTMLButtonElement>('[data-favorite-button]');
  const favoriteCount = document.querySelector<HTMLElement>('[data-favorite-count]');
  const favoritesPageList = document.querySelector<HTMLElement>('[data-favorites-list]');
  const favoritesPageEmpty = document.querySelector<HTMLElement>('[data-favorites-empty]');
  const favoritesPageCards = favoritesPageList
    ? Array.from(favoritesPageList.querySelectorAll<HTMLElement>('[data-favorite-target]'))
    : [];
  const favorites = new Set(normalizeSet(safeRead(storageKeys.favorites, [])));

  const syncButtons = () => {
    favoriteButtons.forEach((button) => {
      const id = button.dataset.siteId;
      if (!id) return;
      const active = favorites.has(id);
      const siteName = button.dataset.siteName ?? 'site';
      button.textContent = active ? 'Saved' : 'Save';
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
      button.setAttribute('aria-label', `${active ? 'Saved' : 'Save'} ${siteName}`);
    });

    if (favoriteCount) favoriteCount.textContent = String(favorites.size);
  };

  const syncFavoritesPage = () => {
    if (!favoritesPageList) return;

    let visibleCount = 0;
    favoritesPageCards.forEach((card) => {
      const id = card.dataset.favoriteTarget;
      const visible = Boolean(id && favorites.has(id));
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    if (favoritesPageEmpty) favoritesPageEmpty.hidden = visibleCount > 0;
  };

  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    const button = target?.closest<HTMLButtonElement>('[data-favorite-button]');
    if (!button) return;
    const id = button.dataset.siteId;
    if (!id) return;
    if (favorites.has(id)) {
      favorites.delete(id);
    } else {
      favorites.add(id);
    }
    safeWrite(storageKeys.favorites, Array.from(favorites));
    syncButtons();
    syncFavoritesPage();
  });

  syncButtons();
  syncFavoritesPage();
}

function setupRecent() {
  const recent = normalizeSet(safeRead(storageKeys.recent, []));
  const recentList = document.querySelector<HTMLElement>('[data-recent-list]');
  const recentEmpty = document.querySelector<HTMLElement>('[data-recent-empty]');

  const renderRecent = () => {
    if (!recentList) return;
    const fragments = recent
      .slice(0, 6)
      .map((id) => document.querySelector<HTMLElement>(`[data-recent-entry="${id}"]`))
      .filter((node): node is HTMLElement => Boolean(node));
    recentList.replaceChildren(...fragments);
    if (recentEmpty) recentEmpty.hidden = fragments.length > 0;
  };

  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    const card = target?.closest<HTMLElement>('[data-recent-target]');
    if (!card) return;
    const id = card.dataset.recentTarget;
    if (!id) return;
    const index = recent.indexOf(id);
    if (index >= 0) recent.splice(index, 1);
    recent.unshift(id);
    safeWrite(storageKeys.recent, recent.slice(0, 10));
    renderRecent();
  });

  const clear = document.querySelector<HTMLElement>('[data-clear-recent]');
  clear?.addEventListener('click', () => {
    recent.length = 0;
    safeWrite(storageKeys.recent, recent);
    renderRecent();
  });

  renderRecent();
}

function setupLocaleSwitch() {
  const currentLocale = getPathLocale(window.location.pathname);
  safeWrite(storageKeys.locale, currentLocale);

  document.querySelectorAll<HTMLAnchorElement>('[data-locale-switch]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const locale = link.dataset.locale as Locale | undefined;
      if (!locale) return;
      safeWrite(storageKeys.locale, locale);
      const next = prefixPath(window.location.pathname, locale);
      window.location.assign(`${next}${window.location.search}${window.location.hash}`);
    });
  });
}

function setupScrollReveal() {
  const items = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (!('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  items.forEach((item) => observer.observe(item));
}

function setupSearchScopeButtons() {
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-search-scope]');
  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      buttons.forEach((item) => item.classList.remove('active'));
      button.classList.add('active');
    });
  });
}

export function initNavigationPortal() {
  setupSearch();
  setupFavorites();
  setupRecent();
  setupLocaleSwitch();
  setupScrollReveal();
  setupSearchScopeButtons();
}
