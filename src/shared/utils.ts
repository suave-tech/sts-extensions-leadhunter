import type { ExtractionResult, Lead } from './types';

export function createEmptyResult(confidence: ExtractionResult['confidence']): ExtractionResult {
  return { email: null, ownerName: null, phone: null, businessName: null, confidence };
}

export function formatLeadDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function buildCsv(leads: Lead[]): string {
  const headers = [
    'Business Name',
    'Category',
    'Phone',
    'Owner Name',
    'Email',
    'Email Status',
    'Email Confidence',
    'Website',
    'Address',
    'Google Rating',
    'Review Count',
    'Source',
    'Saved At',
    'URL',
  ];

  const esc = (v: unknown): string => {
    const s = v == null ? '' : String(v);
    return s.includes(',') || s.includes('"') || s.includes('\n')
      ? `"${s.replace(/"/g, '""')}"`
      : s;
  };

  const rows = leads.map((l) =>
    [
      l.name,
      l.category,
      l.phone,
      l.ownerName,
      l.email,
      l.emailStatus,
      l.emailConfidence,
      l.website,
      l.address,
      l.rating,
      l.reviewCount,
      l.source,
      new Date(l.savedAt).toISOString(),
      l.url,
    ]
      .map(esc)
      .join(','),
  );

  return [headers.join(','), ...rows].join('\n');
}
