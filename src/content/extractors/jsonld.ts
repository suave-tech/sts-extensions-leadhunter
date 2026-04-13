import { BUSINESS_SCHEMA_TYPES, filterEmail } from '../../constants';
import type { ExtractionResult } from '../../shared/types';
import { createEmptyResult } from '../../shared/utils';

interface JsonLdNode {
  '@type'?: string | string[];
  '@graph'?: JsonLdNode[];
  name?: string;
  email?: string;
  telephone?: string;
  founder?: JsonLdNode | JsonLdNode[];
  employee?: JsonLdNode | JsonLdNode[];
  member?: JsonLdNode | JsonLdNode[];
  [key: string]: unknown;
}

function personName(node: JsonLdNode | JsonLdNode[]): string | null {
  const person = Array.isArray(node) ? node[0] : node;
  return typeof person?.name === 'string' ? person.name : null;
}

function extractFromNode(node: JsonLdNode): ExtractionResult {
  const rawType = node['@type'] ?? '';
  const types = Array.isArray(rawType) ? rawType : [rawType];

  const isBusiness = types.some((t) => BUSINESS_SCHEMA_TYPES.has(t));
  const isPerson = types.includes('Person');

  if (!isBusiness && !isPerson) return createEmptyResult('jsonld');

  const email = filterEmail(typeof node.email === 'string' ? node.email : '');
  const phone = typeof node.telephone === 'string' ? node.telephone : null;
  const businessName = !isPerson && typeof node.name === 'string' ? node.name : null;

  let ownerName: string | null = null;
  if (isPerson) {
    ownerName = typeof node.name === 'string' ? node.name : null;
  } else {
    for (const key of ['founder', 'employee', 'member'] as const) {
      const val = node[key];
      if (val) {
        ownerName = personName(val as JsonLdNode);
        break;
      }
    }
  }

  return { email, ownerName, phone, businessName, confidence: 'jsonld' };
}

export function extractFromJsonLd(): ExtractionResult {
  const scripts = document.querySelectorAll<HTMLScriptElement>(
    'script[type="application/ld+json"]',
  );

  for (const script of scripts) {
    try {
      const parsed = JSON.parse(script.textContent ?? '') as JsonLdNode;
      const nodes: JsonLdNode[] = Array.isArray(parsed) ? parsed : (parsed['@graph'] ?? [parsed]);

      for (const node of nodes) {
        const result = extractFromNode(node);
        if (result.email || result.ownerName) return result;
      }
    } catch {
      // malformed JSON-LD — skip
    }
  }

  return createEmptyResult('jsonld');
}
