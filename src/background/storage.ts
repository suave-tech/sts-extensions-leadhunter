import { DEFAULT_SETTINGS, LEADS_KEY, SETTINGS_KEY } from '../constants';
import type { AppSettings, Lead } from '../shared/types';

export async function getSettings(): Promise<AppSettings> {
  const data = await chrome.storage.local.get(SETTINGS_KEY);
  return { ...DEFAULT_SETTINGS, ...(data[SETTINGS_KEY] ?? {}) };
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await chrome.storage.local.set({ [SETTINGS_KEY]: settings });
}

export async function getAllLeads(): Promise<Lead[]> {
  const data = await chrome.storage.local.get(LEADS_KEY);
  return (data[LEADS_KEY] as Lead[]) ?? [];
}

export async function upsertLead(lead: Lead): Promise<Lead[]> {
  const leads = await getAllLeads();
  const idx = leads.findIndex((l) => l.id === lead.id);
  if (idx >= 0) {
    leads[idx] = lead;
  } else {
    leads.unshift(lead);
  }
  await chrome.storage.local.set({ [LEADS_KEY]: leads });
  return leads;
}

export async function deleteLead(id: string): Promise<Lead[]> {
  const leads = await getAllLeads();
  const filtered = leads.filter((l) => l.id !== id);
  await chrome.storage.local.set({ [LEADS_KEY]: filtered });
  return filtered;
}
