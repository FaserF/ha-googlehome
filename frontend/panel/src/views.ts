import { html, nothing, type TemplateResult } from "lit";
import {
  renderEmptyState,
  renderHeroCard,
  renderSkeletonCards,
  renderStatusPill,
} from "@faserf/ha-ui";
import type { HubStatus } from "./types.ts";

export interface OverviewViewState {
  status: HubStatus | null;
  err: string;
  busy: boolean;
  email: string;
  token: string;
  oauthToken: string;
  renderLoadError: () => TemplateResult;
  onMigrateAddon: () => void;
  onEmailChange: (v: string) => void;
  onTokenChange: (v: string) => void;
  onOAuthTokenChange: (v: string) => void;
  onVerifyToken: () => void;
}

export interface FindMyViewState {
  status: HubStatus | null;
  err: string;
  busy: boolean;
  sharedKey: string;
  ownerKey: string;
  oauthClientId: string;
  oauthClientSecret: string;
  interactiveUrl: string;
  renderLoadError: () => TemplateResult;
  onSharedKeyChange: (v: string) => void;
  onOwnerKeyChange: (v: string) => void;
  onOAuthClientIdChange: (v: string) => void;
  onOAuthClientSecretChange: (v: string) => void;
  onOneClickSetup: () => void;
  onDeployFindMy: () => void;
  onShareOAuth: () => void;
}

export function renderOverviewView(s: OverviewViewState): TemplateResult {
  const st = s.status;
  if (!st) return s.err ? s.renderLoadError() : renderSkeletonCards(2, 110);
  if (!st.configured) {
    return renderEmptyState({
      title: "Google Home Integration Not Configured",
      subtitle: "Add the Google Home integration in Home Assistant Settings to enable Auth Hub.",
    });
  }
  const legacy = st.legacy_addon;
  return html`
    <div class="ha-tab-enter">
      ${renderHeroCard({
        eyebrow: "Google Auth Hub",
        value: st.has_master_token ? "Token Active" : "Setup Required",
        subtitle: st.email || "No Google account email configured",
        badge: renderStatusPill(
          st.findmy?.ready ? "FindMy Ready" : "FindMy Incomplete",
          st.findmy?.ready ? "pos" : "warn",
        ),
      })}

      ${legacy?.found
        ? html`
            <div class="legacy-banner">
              <div>
                <strong>Legacy Google Auth Hub Add-on Detected (${legacy.slug})</strong>
                <div class="gh-sub-note">
                  Import tokens & FindMy keys and stop the deprecated add-on.
                </div>
              </div>
              <button class="ha-ui-btn primary" ?disabled=${s.busy} @click=${s.onMigrateAddon}>
                Migrate & Stop Add-on
              </button>
            </div>
          `
        : nothing}

      <div class="ha-glass-card">
        <h3 class="gh-section-title">Google Master Token (aas_et/...)</h3>
        <label class="field-label" for="gh-email">Google Email</label>
        <input id="gh-email" .value=${s.email} placeholder="user@gmail.com"
          @input=${(e: Event) => s.onEmailChange((e.target as HTMLInputElement).value)} />
        <label class="field-label" for="gh-token">Master Token</label>
        <input id="gh-token" type="password" .value=${s.token}
          placeholder=${st.has_master_token ? "Configured (enter new to replace)" : "aas_et/..."}
          @input=${(e: Event) => s.onTokenChange((e.target as HTMLInputElement).value)} />
        <label class="field-label" for="gh-oauth-token">Or OAuth Token (oauth_token cookie from EmbeddedSetup)</label>
        <input id="gh-oauth-token" type="password" .value=${s.oauthToken}
          placeholder="oauth2_4/... (exchanged automatically to aas_et/...)"
          @input=${(e: Event) => s.onOAuthTokenChange((e.target as HTMLInputElement).value)} />
        <div class="gh-actions-row">
          <button class="ha-ui-btn primary" ?disabled=${s.busy} @click=${s.onVerifyToken}>
            Verify / Exchange &amp; Save Token
          </button>
          <a class="ha-ui-btn" href="https://accounts.google.com/EmbeddedSetup" target="_blank" rel="noopener noreferrer">
            Open EmbeddedSetup
          </a>
        </div>
      </div>
    </div>
  `;
}

export function renderFindMyView(s: FindMyViewState): TemplateResult {
  const st = s.status;
  if (!st) return s.err ? s.renderLoadError() : renderSkeletonCards(2, 110);
  const fm = st.findmy || { ready: false, checks: {} };
  const checks = fm.checks || {};
  return html`
    <div class="ha-tab-enter">
      <div class="ha-glass-card">
        <div class="gh-row-between">
          <h3 class="gh-section-title-flush">GoogleFindMy-HA v1.9+ Export</h3>
          ${renderStatusPill(fm.ready ? "Bundle Ready" : "Action Needed", fm.ready ? "pos" : "warn")}
        </div>
        <div class="checks-grid">
          ${renderStatusPill(`Email: ${checks.email ? "OK" : "Missing"}`, checks.email ? "pos" : "warn")}
          ${renderStatusPill(`Master Token: ${checks.aas_token ? "OK" : "Missing"}`, checks.aas_token ? "pos" : "warn")}
          ${renderStatusPill(`ADM Token: ${checks.adm_token ? "OK" : "Missing"}`, checks.adm_token ? "pos" : "warn")}
          ${renderStatusPill(`Shared Key: ${checks.shared_key ? "OK" : "Missing"}`, checks.shared_key ? "pos" : "warn")}
        </div>
        <label class="field-label" for="fm-shared">Find My E2EE Shared Key (64-char hex)</label>
        <input id="fm-shared" type="password" .value=${s.sharedKey} placeholder="64-character hex string"
          @input=${(e: Event) => s.onSharedKeyChange((e.target as HTMLInputElement).value)} />
        <label class="field-label" for="fm-owner">Optional Owner Key</label>
        <input id="fm-owner" type="password" .value=${s.ownerKey} placeholder="Optional owner key"
          @input=${(e: Event) => s.onOwnerKeyChange((e.target as HTMLInputElement).value)} />
        <div class="gh-actions-row">
          <button class="ha-ui-btn primary" ?disabled=${s.busy} @click=${s.onOneClickSetup}>
            1-Click Setup &amp; Reload Device Tracker
          </button>
          <button class="ha-ui-btn" ?disabled=${s.busy} @click=${s.onDeployFindMy}>
            Deploy secrets.json
          </button>
        </div>
        <div class="gh-oauth-section">
          <div class="gh-oauth-title">
            Shared Google Cloud OAuth2 (Calendar, Assistant SDK, Drive, Photos, YouTube)
          </div>
          <label class="field-label" for="oauth-cid">OAuth2 Client ID</label>
          <input id="oauth-cid" type="text" .value=${s.oauthClientId} placeholder="xxx.apps.googleusercontent.com"
            @input=${(e: Event) => s.onOAuthClientIdChange((e.target as HTMLInputElement).value)} />
          <label class="field-label" for="oauth-csec">OAuth2 Client Secret</label>
          <input id="oauth-csec" type="password" .value=${s.oauthClientSecret} placeholder="GOCSPX-..."
            @input=${(e: Event) => s.onOAuthClientSecretChange((e.target as HTMLInputElement).value)} />
          <div class="gh-mt-md">
            <button class="ha-ui-btn" ?disabled=${s.busy} @click=${s.onShareOAuth}>
              Share OAuth2 Application Credentials
            </button>
          </div>
        </div>
        ${s.interactiveUrl && s.interactiveUrl.startsWith("https://")
          ? html`<div class="gh-interactive-box">
              <div class="gh-interactive-note">
                Interactive Google confirmation required for E2EE shared_key:
              </div>
              <a class="ha-ui-btn" href=${s.interactiveUrl} target="_blank" rel="noopener noreferrer">
                Open Google EmbeddedSetup
              </a>
            </div>`
          : nothing}
      </div>
    </div>
  `;
}
