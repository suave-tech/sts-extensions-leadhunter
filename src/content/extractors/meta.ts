import { filterEmail } from '../../constants';
import { META_EMAIL_SELECTORS } from '../../constants';
import type { ExtractionResult } from '../../shared/types';
import { createEmptyResult } from '../../shared/utils';

export function extractFromMeta(): ExtractionResult {
  for (const selector of META_EMAIL_SELECTORS) {
    const meta = document.querySelector<HTMLMetaElement>(selector);
    const email = meta?.content ? filterEmail(meta.content.trim()) : null;
    if (email) return { ...createEmptyResult('meta'), email };
  }
  return createEmptyResult('meta');
}
