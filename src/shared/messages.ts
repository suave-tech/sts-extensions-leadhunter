import type { AppSettings, Lead, PageDetection } from './types';

// ── Messages sent TO the background service worker ──────────────────────────

export type ToBackground =
  | { type: 'PAGE_EXTRACTED'; data: PageDetection }
  | { type: 'GET_ACTIVE_TAB_LEAD' }
  | { type: 'SAVE_LEAD'; lead: Omit<Lead, 'id' | 'savedAt'> }
  | { type: 'GET_ALL_LEADS' }
  | { type: 'DELETE_LEAD'; id: string }
  | { type: 'EXPORT_CSV' }
  | { type: 'GET_SETTINGS' }
  | { type: 'SAVE_SETTINGS'; settings: AppSettings };

// ── Responses FROM the background service worker ────────────────────────────

export type FromBackground =
  | { ok: true }
  | { ok: true; leads: Lead[] }
  | { ok: true; lead: Partial<Lead> | null }
  | { ok: true; settings: AppSettings }
  | { error: string };

// ── Typed send helper (popup / options → background) ────────────────────────

export function sendToBackground(message: ToBackground): Promise<FromBackground> {
  return chrome.runtime.sendMessage(message) as Promise<FromBackground>;
}
