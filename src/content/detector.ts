import { ADDRESS_RE, PHONE_RE } from '../constants';
import type { ExtractionResult, PageDetection } from '../shared/types';
import { createEmptyResult } from '../shared/utils';
import { extractFromJsonLd } from './extractors/jsonld';
import { extractFromMailto } from './extractors/mailto';
import { extractFromMeta } from './extractors/meta';
import { extractFromRegex } from './extractors/regex';

function businessPageScore(): number {
  const text = document.body?.innerText ?? '';
  return [
    PHONE_RE.test(text),
    ADDRESS_RE.test(text),
    !!document.querySelector('script[type="application/ld+json"]'),
    !!document.querySelector('a[href^="mailto:"]'),
    !!document.querySelector('a[href*="contact"], a[href*="about"]'),
  ].filter(Boolean).length;
}

function runExtractors(): ExtractionResult {
  const best = createEmptyResult(null);

  for (const extractor of [
    extractFromJsonLd,
    extractFromMailto,
    extractFromMeta,
    extractFromRegex,
  ]) {
    const result = extractor();
    if (!best.ownerName && result.ownerName) best.ownerName = result.ownerName;
    if (!best.phone && result.phone) best.phone = result.phone;
    if (!best.businessName && result.businessName) best.businessName = result.businessName;
    if (result.email) return { ...best, email: result.email, confidence: result.confidence };
  }

  return best;
}

function detect(): void {
  if (businessPageScore() < 2) return;

  const result = runExtractors();
  if (!result.email && !result.ownerName && !result.phone) return;

  const detection: PageDetection = {
    ...result,
    url: window.location.href,
    title: document.title,
  };

  chrome.runtime.sendMessage({ type: 'PAGE_EXTRACTED', data: detection });
}

if (document.readyState === 'complete') {
  detect();
} else {
  window.addEventListener('load', detect, { once: true });
}
