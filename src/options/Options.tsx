import { useEffect, useState } from 'preact/hooks';
import { DEFAULT_SETTINGS, SAVE_CONFIRMATION_MS } from '../constants';
import { sendToBackground } from '../shared/messages';
import type { AppSettings } from '../shared/types';

export function Options() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    sendToBackground({ type: 'GET_SETTINGS' }).then((res) => {
      if ('settings' in res) setSettings(res.settings as AppSettings);
      setLoading(false);
    });
  }, []);

  async function handleSave(e: Event) {
    e.preventDefault();
    await sendToBackground({ type: 'SAVE_SETTINGS', settings });
    setSaved(true);
    setTimeout(() => setSaved(false), SAVE_CONFIRMATION_MS);
  }

  function update(key: keyof AppSettings, value: string | boolean) {
    setSaved(false);
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  if (loading) return <div class="loading">Loading…</div>;

  return (
    <div class="options-wrap">
      <header class="options-header">
        <div class="options-logo">
          <svg width="22" height="22" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <circle cx="9" cy="9" r="9" fill="#22c55e" />
            <path
              d="M5 9.5l3 3 5-5"
              stroke="#fff"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          LeadHunter — Settings
        </div>
      </header>

      <form class="options-form" onSubmit={handleSave}>
        <section class="options-section">
          <h2 class="section-title">API Keys</h2>
          <p class="section-desc">
            Keys are stored locally in your browser and never sent anywhere except the respective
            APIs.
          </p>

          <div class="field-group">
            <label class="field-label" for="places-key">
              Google Places API Key <span class="required">*</span>
            </label>
            <input
              id="places-key"
              class="field-input"
              type="password"
              placeholder="AIzaSy…"
              value={settings.googlePlacesApiKey}
              onInput={(e) => update('googlePlacesApiKey', (e.target as HTMLInputElement).value)}
              autocomplete="off"
            />
            <p class="field-hint">
              Required for business search. Enable the <strong>Places API (New)</strong> in Google
              Cloud Console.
            </p>
          </div>

          <div class="field-group">
            <label class="field-label" for="zb-key">
              ZeroBounce API Key <span class="optional">(optional)</span>
            </label>
            <input
              id="zb-key"
              class="field-input"
              type="password"
              placeholder="zb…"
              value={settings.zeroBounceApiKey}
              onInput={(e) => update('zeroBounceApiKey', (e.target as HTMLInputElement).value)}
              autocomplete="off"
            />
            <p class="field-hint">Used to verify email validity. Free tier: 100/month.</p>
          </div>
        </section>

        <hr class="divider" />

        <section class="options-section">
          <h2 class="section-title">Behaviour</h2>

          <label class="toggle-row">
            <div>
              <div class="toggle-label">Auto-detect on every page</div>
              <div class="toggle-desc">
                Scan business pages automatically and light up the badge when contact info is found.
              </div>
            </div>
            <input
              type="checkbox"
              class="toggle-input"
              checked={settings.autoDetect}
              onChange={(e) => update('autoDetect', (e.target as HTMLInputElement).checked)}
            />
          </label>

          <label class="toggle-row">
            <div>
              <div class="toggle-label">Auto-verify emails on save</div>
              <div class="toggle-desc">
                Call ZeroBounce automatically when a lead is saved (uses your monthly quota).
              </div>
            </div>
            <input
              type="checkbox"
              class="toggle-input"
              checked={settings.autoVerify}
              onChange={(e) => update('autoVerify', (e.target as HTMLInputElement).checked)}
            />
          </label>
        </section>

        <div class="options-footer">
          <button type="submit" class="btn-save">
            {saved ? '✓ Saved' : 'Save Settings'}
          </button>
          {saved && <span class="save-confirm">Changes saved.</span>}
        </div>
      </form>
    </div>
  );
}
