import { useState } from 'preact/hooks';
import { CONFIDENCE_LABEL } from '../../constants';
import { sendToBackground } from '../../shared/messages';
import type { Lead } from '../../shared/types';
import { formatLeadDate } from '../../shared/utils';

interface Props {
  leads: Lead[];
  onDeleted: (id: string) => void;
}

export function SavedLeads({ leads, onDeleted }: Props) {
  const [exporting, setExporting] = useState(false);

  async function handleExport() {
    if (exporting || leads.length === 0) return;
    setExporting(true);
    await sendToBackground({ type: 'EXPORT_CSV' });
    setExporting(false);
  }

  async function handleDelete(id: string) {
    await sendToBackground({ type: 'DELETE_LEAD', id });
    onDeleted(id);
  }

  if (leads.length === 0) {
    return (
      <div class="empty-state">
        <div class="empty-icon">📋</div>
        <strong>No leads saved yet</strong>
        <p>Visit a business website and click "Save Lead" on the Current Site tab.</p>
      </div>
    );
  }

  return (
    <>
      <div class="leads-toolbar">
        <span class="leads-count">
          {leads.length} lead{leads.length !== 1 ? 's' : ''}
        </span>
        <button
          type="button"
          class="btn btn-ghost"
          style={{ width: 'auto', padding: '5px 12px' }}
          onClick={handleExport}
          disabled={exporting}
        >
          {exporting ? 'Exporting…' : '↓ Export CSV'}
        </button>
      </div>

      <div class="lead-list">
        {leads.map((lead) => (
          <LeadRow key={lead.id} lead={lead} onDelete={() => handleDelete(lead.id)} />
        ))}
      </div>
    </>
  );
}

function LeadRow({ lead, onDelete }: { lead: Lead; onDelete: () => void }) {
  return (
    <div class="lead-item">
      <div class="lead-item-body">
        <div class="lead-item-name" title={lead.name}>
          {lead.name || new URL(lead.url).hostname}
        </div>
        <div class="lead-item-email">
          {lead.email ?? <span style={{ color: 'var(--gray-400)' }}>No email</span>}
        </div>
        {lead.ownerName && <div class="lead-item-email">{lead.ownerName}</div>}
        <div class="lead-item-meta">
          {lead.emailConfidence && (
            <span class="badge badge-green">{CONFIDENCE_LABEL[lead.emailConfidence]}</span>
          )}
          <span class="badge badge-gray">{formatLeadDate(lead.savedAt)}</span>
        </div>
      </div>
      <button
        type="button"
        class="btn btn-danger"
        style={{ width: 'auto', padding: '4px 6px' }}
        onClick={onDelete}
        title="Remove lead"
      >
        ✕
      </button>
    </div>
  );
}
