import { categories, sites, topics, type Locale, type SiteRecord } from './data';
import { getLocalizedSite } from './i18n';

export type SearchScope = 'all' | 'sites' | 'categories' | 'topics';

export type SearchResultKind = 'site' | 'category' | 'topic';

export type SearchResult = {
  kind: SearchResultKind;
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  locale: Locale;
  score: number;
  badge: string;
  href: string;
  tags: string[];
  pricing?: SiteRecord['pricing'];
  supportedRegions?: string[];
  featured?: boolean;
  hot?: number;
  updatedAt?: string;
};

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s+/.-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

function scoreText(query: string, candidate: string): number {
  if (!candidate) return 0;
  const normalizedCandidate = normalize(candidate);
  if (!normalizedCandidate) return 0;
  if (normalizedCandidate === query) return 100;
  if (normalizedCandidate.startsWith(query)) return 88;
  if (normalizedCandidate.includes(query)) return 72;
  const tokens = query.split(' ');
  const matches = tokens.reduce((count, token) => count + (normalizedCandidate.includes(token) ? 1 : 0), 0);
  return matches ? 40 + matches * 8 : 0;
}

function collectSiteSearchText(site: SiteRecord, locale: Locale): string[] {
  const localized = site.locales[locale];
  return [
    localized.name,
    localized.description,
    ...localized.aliases,
    ...site.tags,
    ...site.supportedLanguages,
    ...site.supportedRegions,
    site.categoryId,
  ];
}

export function searchContent(queryInput: string, locale: Locale, scope: SearchScope = 'all'): SearchResult[] {
  const query = normalize(queryInput);
  if (!query) return [];

  const results: SearchResult[] = [];

  if (scope === 'all' || scope === 'sites') {
    for (const site of sites) {
      const localized = site.locales[locale];
      const localeScore = collectSiteSearchText(site, locale).reduce((best, text) => Math.max(best, scoreText(query, text)), 0);
      const englishScore = collectSiteSearchText(site, 'en').reduce((best, text) => Math.max(best, scoreText(query, text)), 0);
      const combined = Math.max(localeScore + 14, englishScore);
      if (!combined) continue;
      results.push({
        kind: 'site',
        id: site.id,
        slug: site.slug,
        title: localized.name,
        subtitle: localized.description,
        locale,
        score: combined + site.hot * 0.35 + site.quality * 0.3 + (site.featured ? 8 : 0) + (site.newness * 0.1),
        badge: site.pricing,
        href: `sites/${site.id}`,
        tags: site.tags,
        pricing: site.pricing,
        supportedRegions: site.supportedRegions,
        featured: site.featured,
        hot: site.hot,
        updatedAt: site.updatedAt,
      });
    }
  }

  if (scope === 'all' || scope === 'categories') {
    for (const category of categories) {
      const localized = category.locales[locale];
      const english = category.locales.en;
      const categoryScore = Math.max(scoreText(query, localized.name), scoreText(query, localized.description));
      const englishScore = Math.max(scoreText(query, english.name), scoreText(query, english.description));
      const combined = Math.max(categoryScore + 8, englishScore);
      if (!combined) continue;
      results.push({
        kind: 'category',
        id: category.id,
        slug: category.slug,
        title: localized.name,
        subtitle: localized.description,
        locale,
        score: combined + category.countHint * 0.15,
        badge: `${category.countHint}+`,
        href: `categories/${category.id}`,
        tags: [],
      });
    }
  }

  if (scope === 'all' || scope === 'topics') {
    for (const topic of topics) {
      const localized = topic.locales[locale];
      const english = topic.locales.en;
      const topicScore = Math.max(scoreText(query, localized.title), scoreText(query, localized.summary));
      const englishScore = Math.max(scoreText(query, english.title), scoreText(query, english.summary));
      const combined = Math.max(topicScore + 6, englishScore);
      if (!combined) continue;
      results.push({
        kind: 'topic',
        id: topic.id,
        slug: topic.slug,
        title: localized.title,
        subtitle: localized.summary,
        locale,
        score: combined + topic.siteIds.length * 0.2,
        badge: `${topic.siteIds.length} sites`,
        href: `topics/${topic.id}`,
        tags: [],
      });
    }
  }

  return results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.kind !== b.kind) {
      const order = { site: 0, category: 1, topic: 2 } as const;
      return order[a.kind] - order[b.kind];
    }
    return a.title.localeCompare(b.title);
  });
}

export function relatedSites(siteId: string, locale: Locale, limit = 4): SearchResult[] {
  const site = sites.find((item) => item.id === siteId);
  if (!site) return [];

  const categorySites = sites.filter((item) => item.categoryId === site.categoryId && item.id !== siteId);
  const ranked = categorySites
    .map((item) => {
      const localized = getLocalizedSite(item.id, locale);
      return {
        kind: 'site' as const,
        id: item.id,
        slug: item.slug,
        title: localized.name,
        subtitle: localized.description,
        locale,
        score: item.hot * 0.5 + item.quality * 0.4 + (item.featured ? 8 : 0),
        badge: item.pricing,
        href: `sites/${item.id}`,
        tags: item.tags,
        pricing: item.pricing,
        supportedRegions: item.supportedRegions,
        featured: item.featured,
        hot: item.hot,
        updatedAt: item.updatedAt,
      };
    })
    .sort((a, b) => b.score - a.score);

  return ranked.slice(0, limit);
}

export function categorySites(categoryId: string, locale: Locale): SearchResult[] {
  return sites
    .filter((site) => site.categoryId === categoryId)
    .map((site) => {
      const localized = getLocalizedSite(site.id, locale);
      return {
        kind: 'site' as const,
        id: site.id,
        slug: site.slug,
        title: localized.name,
        subtitle: localized.description,
        locale,
        score: site.hot * 0.45 + site.quality * 0.35 + (site.featured ? 10 : 0) + site.newness * 0.1,
        badge: site.pricing,
        href: `sites/${site.id}`,
        tags: site.tags,
        pricing: site.pricing,
        supportedRegions: site.supportedRegions,
        featured: site.featured,
        hot: site.hot,
        updatedAt: site.updatedAt,
      };
    })
    .sort((a, b) => b.score - a.score);
}

export function featuredSites(locale: Locale, limit = 6): SearchResult[] {
  return sites
    .filter((site) => site.featured)
    .map((site) => {
      const localized = getLocalizedSite(site.id, locale);
      return {
        kind: 'site' as const,
        id: site.id,
        slug: site.slug,
        title: localized.name,
        subtitle: localized.description,
        locale,
        score: site.hot * 0.5 + site.quality * 0.4,
        badge: site.pricing,
        href: `sites/${site.id}`,
        tags: site.tags,
        pricing: site.pricing,
        supportedRegions: site.supportedRegions,
        featured: site.featured,
        hot: site.hot,
        updatedAt: site.updatedAt,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function newSites(locale: Locale, limit = 6): SearchResult[] {
  return [...sites]
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    .slice(0, limit)
    .map((site) => {
      const localized = getLocalizedSite(site.id, locale);
      return {
        kind: 'site' as const,
        id: site.id,
        slug: site.slug,
        title: localized.name,
        subtitle: localized.description,
        locale,
        score: Date.parse(site.updatedAt) / 10_000_000 + site.hot * 0.1,
        badge: site.pricing,
        href: `sites/${site.id}`,
        tags: site.tags,
        pricing: site.pricing,
        supportedRegions: site.supportedRegions,
        featured: site.featured,
        hot: site.hot,
        updatedAt: site.updatedAt,
      };
    });
}

export function getSiteBySlug(slug: string) {
  return sites.find((site) => site.slug === slug);
}

export function getCategoryBySlug(slug: string) {
  return categories.find((category) => category.slug === slug);
}

export function getTopicBySlug(slug: string) {
  return topics.find((topic) => topic.slug === slug);
}

export function categoryTopicMatches(categoryId: string, _locale: Locale) {
  const category = categories.find((item) => item.id === categoryId);
  if (!category) return [];
  return topics.filter((topic) => topic.siteIds.some((siteId) => sites.find((site) => site.id === siteId)?.categoryId === category.id));
}
