import { useState } from 'preact/hooks';
import { CONFIDENCE_LABEL } from '../../constants';
import { sendToBackground } from '../../shared/messages';
import type { Lead, PageDetection } from '../../shared/types';

interface Props {
  detection: PageDetection | null;
  loading: boolean;
  onSaved: () => void;
}

export function CurrentSite({ detection, loading, onSaved }: Props) {
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  if (loading) {
    return (
      <div class="loading-row">
        <span class="spinner" />
        Scanning page…
      </div>
    );
  }

  if (!detection) {
    return (
      <div class="empty-state">
        <div class="empty-icon">🔍</div>
        <strong>No business detected</strong>
        <p>Navigate to a local business website and click the extension icon.</p>
      </div>
    );
  }

  const domain = (() => {
    try {
      return new URL(detection.url).hostname.replace(/^www\./, '');
    } catch {
      return detection.url;
    }
  })();

  async function handleSave() {
    if (!detection || saving || saved) return;
    setSaving(true);
    const lead: Omit<Lead, 'id' | 'savedAt'> = {
      source: 'detected',
      url: detection.url,
      name: detection.businessName ?? detection.title ?? domain,
      address: '',
      phone: detection.phone ?? '',
      website: detection.url,
      rating: null,
      reviewCount: null,
      placeId: null,
      category: '',
      ownerName: detection.ownerName,
      email: detection.email,
      emailConfidence: detection.confidence,
      emailStatus: null,
    };
    await sendToBackground({ type: 'SAVE_LEAD', lead });
    setSaved(true);
    setSaving(false);
    onSaved();
  }

  const noContact = !detection.email && !detection.ownerName;

  return (
    <div class="detect-card">
      <div class="detect-card-header">
        <div>
          <div class="detect-title">{detection.businessName ?? detection.title ?? domain}</div>
          <div class="detect-url">{domain}</div>
        </div>
      </div>

      <div class="field-list">
        <div class="field-row">
          <span class="field-label">Email</span>
          {detection.email ? (
            <>
              <span class="field-value">{detection.email}</span>
              {detection.confidence && (
                <span class="badge badge-green">{CONFIDENCE_LABEL[detection.confidence]}</span>
              )}
            </>
          ) : (
            <span class="field-value muted">Not found</span>
          )}
        </div>

        <div class="field-row">
          <span class="field-label">Owner</span>
          <span class={`field-value ${detection.ownerName ? '' : 'muted'}`}>
            {detection.ownerName ?? 'Not found'}
          </span>
        </div>

        {detection.phone && (
          <div class="field-row">
            <span class="field-label">Phone</span>
            <span class="field-value">{detection.phone}</span>
          </div>
        )}
      </div>

      <button
        type="button"
        class={`btn ${saved ? 'btn-saved' : 'btn-primary'}`}
        onClick={handleSave}
        disabled={saving || saved || noContact}
      >
        {saved ? '✓ Saved to Leads' : saving ? 'Saving…' : '+ Save Lead'}
      </button>
    </div>
  );
}
