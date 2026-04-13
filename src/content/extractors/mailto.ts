import { filterEmail, rankEmail } from '../../constants';
import type { ExtractionResult } from '../../shared/types';
import { createEmptyResult } from '../../shared/utils';

export function extractFromMailto(): ExtractionResult {
  const links = document.querySelectorAll<HTMLAnchorElement>('a[href^="mailto:"]');
  const candidates: string[] = [];

  for (const link of links) {
    const raw = decodeURIComponent(link.href.replace(/^mailto:/i, '').split('?')[0]).trim();
    const filtered = filterEmail(raw);
    if (filtered && !candidates.includes(filtered)) candidates.push(filtered);
  }

  if (candidates.length === 0) return createEmptyResult('mailto');

  candidates.sort((a, b) => rankEmail(a) - rankEmail(b));
  return { ...createEmptyResult('mailto'), email: candidates[0] };
}
