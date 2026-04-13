import { EMAIL_RE, filterEmail, rankEmail } from '../../constants';
import type { ExtractionResult } from '../../shared/types';
import { createEmptyResult } from '../../shared/utils';

export function extractFromRegex(): ExtractionResult {
  EMAIL_RE.lastIndex = 0;
  const matches = document.body.innerText.match(EMAIL_RE) ?? [];
  const candidates: string[] = [];

  for (const match of matches) {
    const filtered = filterEmail(match);
    if (filtered && !candidates.includes(filtered)) candidates.push(filtered);
  }

  if (candidates.length === 0) return createEmptyResult('regex');

  candidates.sort((a, b) => rankEmail(a) - rankEmail(b));
  return { ...createEmptyResult('regex'), email: candidates[0] };
}
