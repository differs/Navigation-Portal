import { describe, expect, it } from 'vitest';
import { searchContent } from './search';

describe('searchContent', () => {
  it('finds English site names', () => {
    const results = searchContent('ChatGPT', 'en');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]?.kind).toBe('site');
  });

  it('finds Spanish category aliases', () => {
    const results = searchContent('herramientas de ia', 'es');
    expect(results.some((item) => item.kind === 'category')).toBe(true);
  });

  it('finds Japanese and French keywords without crashing', () => {
    expect(searchContent('デザイン', 'ja').length).toBeGreaterThan(0);
    expect(searchContent('confidentialité', 'fr').length).toBeGreaterThan(0);
  });
});

