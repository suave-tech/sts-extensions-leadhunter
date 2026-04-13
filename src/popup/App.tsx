import { useEffect, useState } from 'preact/hooks';
import { sendToBackground } from '../shared/messages';
import type { Lead, PageDetection } from '../shared/types';
import { CurrentSite } from './components/CurrentSite';
import { SavedLeads } from './components/SavedLeads';

type Tab = 'current' | 'saved';

export function App() {
  const [tab, setTab] = useState<Tab>('current');
  const [detection, setDetection] = useState<PageDetection | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loadingDet, setLoadingDet] = useState(true);
  const [loadingLeads, setLoadingLeads] = useState(true);

  useEffect(() => {
    Promise.all([
      sendToBackground({ type: 'GET_ACTIVE_TAB_LEAD' }),
      sendToBackground({ type: 'GET_ALL_LEADS' }),
    ]).then(([detRes, leadsRes]) => {
      if ('lead' in detRes) setDetection(detRes.lead as PageDetection | null);
      if ('leads' in leadsRes) setLeads(leadsRes.leads as Lead[]);
      setLoadingDet(false);
      setLoadingLeads(false);
    });
  }, []);

  function refreshLeads() {
    sendToBackground({ type: 'GET_ALL_LEADS' }).then((res) => {
      if ('leads' in res) setLeads(res.leads as Lead[]);
    });
  }

  return (
    <>
      <div class="header">
        <div class="header-logo">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <circle cx="9" cy="9" r="9" fill="#22c55e" />
            <path
              d="M5 9.5l3 3 5-5"
              stroke="#fff"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          LeadHunter
        </div>
        <div class="header-actions">
          <button
            type="button"
            class="icon-btn"
            onClick={() => chrome.runtime.openOptionsPage()}
            title="Settings"
          >
            <svg width="15" height="15" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z"
              />
            </svg>
          </button>
        </div>
      </div>

      <div class="tabs">
        <button
          type="button"
          class={`tab ${tab === 'current' ? 'active' : ''}`}
          onClick={() => setTab('current')}
        >
          Current Site
        </button>
        <button
          type="button"
          class={`tab ${tab === 'saved' ? 'active' : ''}`}
          onClick={() => setTab('saved')}
        >
          Saved Leads {leads.length > 0 && `(${leads.length})`}
        </button>
      </div>

      <div class="content">
        {tab === 'current' ? (
          <CurrentSite detection={detection} loading={loadingDet} onSaved={refreshLeads} />
        ) : (
          <SavedLeads
            leads={loadingLeads ? [] : leads}
            onDeleted={(id) => setLeads((prev) => prev.filter((l) => l.id !== id))}
          />
        )}
      </div>
    </>
  );
}
