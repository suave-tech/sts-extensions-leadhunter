import type { ToBackground } from '../shared/messages';
import type { AppSettings, Lead, PageDetection } from '../shared/types';
import { buildCsv } from '../shared/utils';
import { refreshGlobalBadge, setTabDetectedBadge } from './badge';
import { deleteLead, getAllLeads, getSettings, saveSettings, upsertLead } from './storage';

const tabCache = new Map<number, PageDetection>();

chrome.runtime.onMessage.addListener((msg: ToBackground, sender, sendResponse) => {
  dispatch(msg, sender)
    .then(sendResponse)
    .catch((e: Error) => sendResponse({ error: e.message }));
  return true;
});

async function dispatch(msg: ToBackground, sender: chrome.runtime.MessageSender): Promise<unknown> {
  switch (msg.type) {
    case 'PAGE_EXTRACTED':
      return onPageExtracted(msg.data, sender.tab?.id);
    case 'GET_ACTIVE_TAB_LEAD':
      return onGetActiveTabLead();
    case 'SAVE_LEAD':
      return onSaveLead(msg.lead);
    case 'GET_ALL_LEADS':
      return onGetAllLeads();
    case 'DELETE_LEAD':
      return onDeleteLead(msg.id);
    case 'EXPORT_CSV':
      return onExportCsv();
    case 'GET_SETTINGS':
      return onGetSettings();
    case 'SAVE_SETTINGS':
      return onSaveSettings(msg.settings);
  }
}

async function onPageExtracted(data: PageDetection, tabId: number | undefined) {
  if (tabId !== undefined) {
    tabCache.set(tabId, data);
    setTabDetectedBadge(tabId);
  }
  return { ok: true };
}

async function onGetActiveTabLead() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const cached = tab?.id !== undefined ? (tabCache.get(tab.id) ?? null) : null;
  return { ok: true, lead: cached };
}

async function onSaveLead(partial: Omit<Lead, 'id' | 'savedAt'>) {
  const lead: Lead = { ...partial, id: crypto.randomUUID(), savedAt: Date.now() };
  const leads = await upsertLead(lead);
  await refreshGlobalBadge(leads.length);
  return { ok: true, leads };
}

async function onGetAllLeads() {
  return { ok: true, leads: await getAllLeads() };
}

async function onDeleteLead(id: string) {
  const leads = await deleteLead(id);
  await refreshGlobalBadge(leads.length);
  return { ok: true, leads };
}

async function onExportCsv() {
  const leads = await getAllLeads();
  const csv = buildCsv(leads);
  const date = new Date().toISOString().slice(0, 10);
  const url = `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;
  await chrome.downloads.download({ url, filename: `leadhunter_${date}.csv`, saveAs: false });
  return { ok: true };
}

async function onGetSettings() {
  return { ok: true, settings: await getSettings() };
}

async function onSaveSettings(settings: AppSettings) {
  await saveSettings(settings);
  return { ok: true };
}

getAllLeads().then((leads) => refreshGlobalBadge(leads.length));
