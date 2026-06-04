import {
  categories,
  defaultLocale,
  localeMeta,
  localeOrder,
  pathPrefixByLocale,
  topics,
  type CategoryId,
  type Locale,
  type SiteId,
  type TopicId,
  sites,
} from './data';

export function isLocale(value: string | undefined | null): value is Locale {
  return Boolean(value && localeOrder.includes(value as Locale));
}

export function resolveLocale(value: string | undefined | null): Locale {
  return isLocale(value) ? value : defaultLocale;
}

export function localePath(locale: Locale, path = ''): string {
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  const raw = `${pathPrefixByLocale[locale]}${cleanPath ? `/${cleanPath}` : ''}`.replace(/\/+/g, '/');
  return raw.endsWith('/') ? raw : `${raw}/`;
}

export function localeHomePath(locale: Locale): string {
  return localePath(locale);
}

export function absoluteUrl(siteUrl: URL | undefined, path: string): string {
  if (!siteUrl) return path;
  const normalized = path.endsWith('/') ? path : `${path}/`;
  return new URL(normalized, siteUrl).toString();
}

export function getLocalizedCategory(categoryId: CategoryId, locale: Locale) {
  return categories.find((item) => item.id === categoryId)?.locales[locale] ?? categories.find((item) => item.id === categoryId)!.locales.en;
}

export function getCategory(categoryId: CategoryId) {
  return categories.find((item) => item.id === categoryId);
}

export function getLocalizedTopic(topicId: TopicId, locale: Locale) {
  return topics.find((item) => item.id === topicId)?.locales[locale] ?? topics.find((item) => item.id === topicId)!.locales.en;
}

export function getTopic(topicId: TopicId) {
  return topics.find((item) => item.id === topicId);
}

export function getLocalizedSite(siteId: SiteId, locale: Locale) {
  return sites.find((item) => item.id === siteId)?.locales[locale] ?? sites.find((item) => item.id === siteId)!.locales.en;
}

export function getSite(siteId: SiteId) {
  return sites.find((item) => item.id === siteId);
}

export function getLocaleMeta(locale: Locale) {
  return localeMeta[locale];
}

export function buildAlternates(
  builder: (locale: Locale) => string,
  siteUrl?: URL,
): Array<{ locale: Locale | 'x-default'; href: string }> {
  return [
    ...localeOrder.map((locale) => ({ locale, href: absoluteUrl(siteUrl, builder(locale)) })),
    { locale: 'x-default', href: absoluteUrl(siteUrl, builder(defaultLocale)) },
  ];
}

export function pickSiteAlternates(siteId: SiteId) {
  return localeOrder.map((locale) => ({
    locale,
    path: localePath(locale, `sites/${siteId}`),
  }));
}

export function pickTopicAlternates(topicId: TopicId) {
  return localeOrder.map((locale) => ({
    locale,
    path: localePath(locale, `topics/${topicId}`),
  }));
}

export function pickCategoryAlternates(categoryId: CategoryId) {
  return localeOrder.map((locale) => ({
    locale,
    path: localePath(locale, `categories/${categoryId}`),
  }));
}

export function routeLocalePrefix(locale: Locale): string {
  return `/${locale}`;
}
