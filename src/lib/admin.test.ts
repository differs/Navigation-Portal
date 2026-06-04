import { describe, expect, it } from 'vitest';
import { buildAdminSubmissionRecord, parseAdminSubmission } from './admin';

describe('admin submission validation', () => {
  it('normalizes a valid payload', () => {
    const result = parseAdminSubmission({
      name: '  Notion  ',
      url: 'https://www.notion.so',
      categoryId: 'productivity',
      locale: 'en',
      notes: '  Great workspace  ',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value).toEqual({
      name: 'Notion',
      url: 'https://www.notion.so/',
      categoryId: 'productivity',
      locale: 'en',
      notes: 'Great workspace',
    });
  });

  it('rejects invalid urls and locales', () => {
    expect(parseAdminSubmission({ name: 'A', url: 'ftp://example.com', categoryId: 'productivity', locale: 'en' }).ok).toBe(false);
    expect(parseAdminSubmission({ name: 'A', url: 'https://example.com', categoryId: 'productivity', locale: 'xx' }).ok).toBe(false);
  });

  it('builds a pending submission record', () => {
    const record = buildAdminSubmissionRecord(
      {
        name: 'Figma',
        url: 'https://www.figma.com/',
        categoryId: 'design-creative',
        locale: 'en',
        notes: 'Design tool',
      },
      'submission-id',
      '2026-06-05T00:00:00.000Z',
    );

    expect(record).toEqual({
      id: 'submission-id',
      name: 'Figma',
      url: 'https://www.figma.com/',
      categoryId: 'design-creative',
      locale: 'en',
      notes: 'Design tool',
      status: 'pending',
      createdAt: '2026-06-05T00:00:00.000Z',
      updatedAt: '2026-06-05T00:00:00.000Z',
    });
  });
});
