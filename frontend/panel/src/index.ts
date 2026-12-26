import { LitElement, css, html, nothing, svg } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import repoMeta from "virtual:ha-repo-meta";
import {
  resolveInitialPanelRoute,
  reloadIntegrationConfigEntry,
  extractFlowValues,
  type AboutViewState,
  type ConfigViewState,
  type HaNavItem,
  fetchOpenGitHubIssues,
  haAboutStyles,
  haConfigStyles,
  haPanelShellStyles,
  haUiPrimitiveStyles,
  haUiTokens,
  isFlowDirty,
  loadIntegrationOptionsFlow,
  navigateToHaPath,
  renderAboutView,
  renderConfigView,
  renderEmptyState,
  renderHaNav,
  renderHaTopBar,
  renderHeroCard,
  renderSkeletonCards,
  renderStatusPill,
  submitIntegrationOptionsFlow,
  syncPanelUrl,
} from "@faserf/ha-ui";

interface HassLike {
  callApi: <T = unknown>(method: string, path: string, data?: Record<string, unknown>) => Promise<T>;
}

interface HubStatus {
  configured: boolean;
  email?: string;
  has_master_token?: boolean;
  browserless_url?: string;
  findmy?: {
    ready: boolean;
    checks?: Record<string, boolean>;
    missing?: string[];
  };
  legacy_addon?: {
    found: boolean;
    slug?: string;
  };
}

type TabId = "overview" | "findmy" | "system";

@customElement("googlehome-panel")
export class GoogleHomeAuthHubPanel extends LitElement {
  static styles = [
    haUiTokens,
    haPanelShellStyles,
    haUiPrimitiveStyles,
    haAboutStyles,
    haConfigStyles,
    css`
      .field-label {
        display: block;
        font-size: 0.76rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--faserf-text-muted, var(--muted));
        margin: 10px 0 5px;
      }
      input {
        width: 100%;
        padding: 9px 12px;
        border-radius: 10px;
        border: 1px solid var(--ha-ui-glass-border);
        background: var(--surface-2);
        color: var(--primary-text-color);
        font: inherit;
        font-size: 0.86rem;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      }
      .checks-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin: 10px 0 14px;
      }
      .legacy-banner {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        padding: 14px 16px;
        margin-bottom: 14px;
        border-radius: 14px;
        background: rgba(245, 158, 11, 0.14);
        border: 1px solid rgba(245, 158, 11, 0.35);
      }
      .gh-sub-note {
        font-size: 0.84rem;
        color: var(--faserf-text-muted, var(--muted));
        margin-top: 2px;
      }
      .gh-section-title {
        margin: 0 0 6px;
        font-size: 1rem;
      }
      .gh-section-title-flush {
        margin: 0;
        font-size: 1rem;
      }
      .gh-row-between {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .gh-actions-row {
        margin-top: 12px;
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      .gh-oauth-section {
        margin-top: 14px;
        padding-top: 12px;
        border-top: 1px solid var(--faserf-border, var(--divider-color));
      }
      .gh-oauth-title {
        font-size: 0.9rem;
        font-weight: 600;
        margin-bottom: 6px;
      }
      .gh-mt-md {
        margin-top: 10px;
      }
      .gh-interactive-box {
        margin-top: 12px;
        padding: 10px;
        border-radius: 8px;
        border: 1px solid var(--faserf-border, var(--divider-color));
      }
      .gh-interactive-note {
        font-size: 0.85rem;
        margin-bottom: 6px;
      }
      .gh-toast-close {
        padding: 3px 8px;
        font-size: 0.75rem;
      }
    `,
  ];

  @property({ attribute: false }) public hass?: HassLike;
  @state() private _tab: TabId = "overview";
  @state() private _sysTab: "config" | "about" = "config";
  @state() private _about: AboutViewState = {
    subTab: "overview",
    readmeSectionId: repoMeta.readmeSections[0]?.id ?? "overview",
  };
  @state() private _cfg: ConfigViewState = { values: {} };
  @state() private _status?: HubStatus;
  @state() private _busy = false;
  @state() private _msg = "";
  @state() private _err = "";
  @state() private _email = "";
  @state() private _token = "";
  @state() private _oauthToken = "";
  @state() private _sharedKey = "";
  @state() private _ownerKey = "";
  @state() private _interactiveUrl = "";
  @state() private _oauthClientId = "";
  @state() private _oauthClientSecret = "";

  @state() private _preferredEntryId?: string;

  connectedCallback(): void {
    super.connectedCallback();
    const initial = resolveInitialPanelRoute(repoMeta.panelConfig);
    if (initial.tab === "system") {
      this._tab = "system";
      this._sysTab = initial.sysTab;
      this._preferredEntryId = initial.entryId;
    }
  }

  willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("hass") && this.hass && this._tab === "system" && this._sysTab === "config" && !this._cfg.entries && !this._cfg.loading) {
      void this._loadConfig(this._preferredEntryId);
    }
    if (changed.has("hass") && this.hass && !this._status && !this._busy) {
      void this._load();
    }
  }

  private _openSystem(sub: "config" | "about" = "config"): void {
    this._tab = "system";
    this._sysTab = sub;
    if (sub === "config" && this.hass && !this._cfg.entries && !this._cfg.loading) {
      void this._loadConfig();
    }
    if (sub === "about" && this._about.subTab === "issues" && !this._about.issues && !this._about.issuesLoading) {
      void this._loadIssues();
    }
  }

  private async _loadConfig(entryId?: string): Promise<void> {
    if (!this.hass) return;
    this._cfg = { ...this._cfg, loading: true, error: "", savedMsg: "" };
    try {
      const patch = await loadIntegrationOptionsFlow(this.hass, repoMeta.domain, entryId);
      this._cfg = { ...this._cfg, ...patch };
    } catch (err) {
      this._cfg = { ...this._cfg, loading: false, error: err instanceof Error ? err.message : String(err) };
    }
  }

  private async _saveConfig(overrideValues?: Record<string, unknown>): Promise<void> {
    const flowId = this._cfg.flow?.flow_id;
    if (!this.hass || !flowId) return;
    this._cfg = { ...this._cfg, saving: true, error: "", savedMsg: "" };
    try {
      const next = await submitIntegrationOptionsFlow(
        this.hass as any,
        flowId,
        overrideValues ?? this._cfg.values,
      );
      if (next.type === "form" || next.type === "menu") {
        const hist = [...(this._cfg.stepHistory ?? []), next.step_id || next.type];
        this._cfg = {
          ...this._cfg,
          saving: false,
          flow: next,
          stepHistory: hist,
          values: next.type === "form" ? extractFlowValues(next) : this._cfg.values,
        };
      } else {
        this._cfg = { ...this._cfg, saving: false, flow: next, savedMsg: "Options saved." };
      }
    } catch (err) {
      this._cfg = { ...this._cfg, saving: false, error: err instanceof Error ? err.message : String(err) };
    }
  }

  private async _reloadEntry(entryId: string): Promise<void> {
    if (!this.hass) return;
    this._cfg = { ...this._cfg, reloadingEntry: true, error: "" };
    try {
      await reloadIntegrationConfigEntry(this.hass as any, entryId);
      await this._loadConfig(entryId);
    } catch (err) {
      this._cfg = { ...this._cfg, error: err instanceof Error ? err.message : String(err) };
    } finally {
      this._cfg = { ...this._cfg, reloadingEntry: false };
    }
  }

  private async _loadIssues(): Promise<void> {
    this._about = { ...this._about, issuesLoading: true, issuesError: "" };
    try {
      const issues = await fetchOpenGitHubIssues(repoMeta.githubRepo);
      this._about = { ...this._about, issues, issuesLoading: false };
    } catch (err) {
      this._about = { ...this._about, issuesLoading: false, issuesError: err instanceof Error ? err.message : String(err) };
    }
  }

  private async _api<T>(path: string, method = "GET", body?: Record<string, unknown>): Promise<T> {
    if (!this.hass) throw new Error("Home Assistant connection unavailable");
    return this.hass.callApi<T>(method, path.replace(/^\/api\//, ""), body);
  }

  private async _load(): Promise<void> {
    this._busy = true;
    this._err = "";
    try {
      const st = await this._api<HubStatus>("/api/google_home/hub/status");
      this._status = st;
      if (st.email && !this._email) this._email = st.email;
    } catch (err) {
      this._err = `Status error: ${err instanceof Error ? err.message : String(err)}`;
    } finally {
      this._busy = false;
    }
  }

  private async _verifyToken(): Promise<void> {
    this._busy = true;
    this._err = "";
    this._msg = "Verifying Google Master Token...";
    try {
      const res = await this._api<{ valid?: boolean; message?: string }>("/api/google_home/hub/verify", "POST", {
        email: this._email,
        master_token: this._token || undefined,
        oauth_token: this._oauthToken || undefined,
      });
      this._msg = res.message || (res.valid ? "Token verified and saved." : "Token invalid.");
      this._token = "";
      this._oauthToken = "";
      await this._load();
    } catch (err) {
      this._err = `Verification failed: ${err instanceof Error ? err.message : String(err)}`;
    } finally {
      this._busy = false;
    }
  }

  private async _deployFindMy(): Promise<void> {
    this._busy = true;
    this._err = "";
    this._msg = "Deploying GoogleFindMy-HA secrets.json & reloading integration...";
    try {
      const res = await this._api<{
        deployed?: boolean;
        path?: string;
        reload?: { reloaded?: number; total_entries?: number };
        validation?: { missing?: string[] };
      }>("/api/google_home/hub/findmy", "POST", {
        shared_key: this._sharedKey,
        owner_key: this._ownerKey,
      });
      if (res.deployed) {
        const rel = res.reload?.reloaded ?? 0;
        this._msg = `Deployed secrets.json to ${res.path ?? "HA"} (reloaded ${rel} googlefindmy entry/entries).`;
        this._interactiveUrl = "";
      } else {
        this._err = `Missing: ${(res.validation?.missing || []).join(", ")}`;
      }
      await this._load();
    } catch (err) {
      this._err = `Deploy failed: ${err instanceof Error ? err.message : String(err)}`;
    } finally {
      this._busy = false;
    }
  }

  private async _shareOAuthCredentials(): Promise<void> {
    this._busy = true;
    this._err = "";
    this._msg = "Sharing Google Cloud OAuth2 credentials across HA integrations...";
    try {
      const res = await this._api<{ oauth_shared?: Record<string, boolean> }>(
        "/api/google_home/hub/one-click-setup",
        "POST",
        {
          client_id: this._oauthClientId,
          client_secret: this._oauthClientSecret,
        },
      );
      const okDomains = Object.entries(res.oauth_shared || {})
        .filter(([, ok]) => ok)
        .map(([d]) => d);
      this._msg = okDomains.length
        ? `Shared OAuth2 Client Credentials to: ${okDomains.join(", ")}`
        : "No OAuth2 domains updated (check Client ID & Secret).";
      this._oauthClientSecret = "";
    } catch (err) {
      this._err = `OAuth2 share error: ${err instanceof Error ? err.message : String(err)}`;
    } finally {
      this._busy = false;
    }
  }

  private async _oneClickFindMySetup(): Promise<void> {
    this._busy = true;
    this._err = "";
    this._msg = "Running 1-click Google Device Tracker setup...";
    try {
      const res = await this._api<{
        success?: boolean;
        deployed?: boolean;
        path?: string;
        interactive_required?: boolean;
        embedded_setup_url?: string;
        reload?: { reloaded?: number };
        validation?: { missing?: string[] };
      }>("/api/google_home/hub/one-click-setup", "POST", {
        email: this._email,
        master_token: this._token || undefined,
        oauth_token: this._oauthToken || undefined,
        shared_key: this._sharedKey || undefined,
        owner_key: this._ownerKey || undefined,
      });
      if (res.success && res.deployed) {
        this._msg = `Device Tracker ready! Deployed & reloaded ${res.reload?.reloaded ?? 0} googlefindmy entry/entries.`;
        this._interactiveUrl = "";
      } else if (res.interactive_required) {
        this._interactiveUrl = res.embedded_setup_url || "https://accounts.google.com/EmbeddedSetup";
        this._msg = "Google requires E2EE shared_key / 2FA confirmation. Open EmbeddedSetup below, then paste the 64-char key.";
      } else {
        this._err = `Setup incomplete. Missing: ${(res.validation?.missing ?? []).join(", ")}`;
      }
      await this._load();
    } catch (err) {
      this._err = `One-click setup error: ${err instanceof Error ? err.message : String(err)}`;
    } finally {
      this._busy = false;
    }
  }

  private async _migrateAddon(): Promise<void> {
    this._busy = true;
    this._err = "";
    this._msg = "Migrating legacy Google Auth Hub add-on...";
    try {
      const res = await this._api<{ imported?: boolean; slug?: string; stopped?: boolean }>(
        "/api/google_home/hub/migrate",
        "POST",
        {},
      );
      this._msg = res.imported
        ? `Migrated from ${res.slug}${res.stopped ? " and stopped add-on." : "."}`
        : "No add-on data imported.";
      await this._load();
    } catch (err) {
      this._err = `Migration failed: ${err instanceof Error ? err.message : String(err)}`;
    } finally {
      this._busy = false;
    }
  }

  private async _copyText(text: string): Promise<void> {
    try {
      await navigator.clipboard?.writeText(text);
      this._msg = "Copied to clipboard.";
    } catch {
      this._err = "Could not copy to clipboard.";
    }
  }

  private _renderLoadError() {
    return html`
      <div class="ha-glass-card" role="alert">
        <h3 class="gh-section-title">Unable to load Google Auth Hub</h3>
        <div class="gh-sub-note">${this._err}</div>
        <div class="gh-actions-row">
          <button class="ha-ui-btn primary" ?disabled=${this._busy} @click=${() => this._load()}>
            Retry
          </button>
        </div>
      </div>
    `;
  }

  private _renderOverview() {
    const st = this._status;
    if (!st) return this._err ? this._renderLoadError() : renderSkeletonCards(2, 110);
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
                <button class="ha-ui-btn primary" ?disabled=${this._busy} @click=${() => this._migrateAddon()}>
                  Migrate & Stop Add-on
                </button>
              </div>
            `
          : nothing}

        <div class="ha-glass-card">
          <h3 class="gh-section-title">Google Master Token (aas_et/...)</h3>
          <label class="field-label" for="gh-email">Google Email</label>
          <input
            id="gh-email"
            .value=${this._email}
            placeholder="user@gmail.com"
            @input=${(e: Event) => (this._email = (e.target as HTMLInputElement).value)}
          />
          <label class="field-label" for="gh-token">Master Token</label>
          <input
            id="gh-token"
            type="password"
            .value=${this._token}
            placeholder=${st.has_master_token ? "Configured (enter new to replace)" : "aas_et/..."}
            @input=${(e: Event) => (this._token = (e.target as HTMLInputElement).value)}
          />
          <label class="field-label" for="gh-oauth-token">Or OAuth Token (oauth_token cookie from EmbeddedSetup)</label>
          <input
            id="gh-oauth-token"
            type="password"
            .value=${this._oauthToken}
            placeholder="oauth2_4/... (exchanged automatically to aas_et/...)"
            @input=${(e: Event) => (this._oauthToken = (e.target as HTMLInputElement).value)}
          />
          <div class="gh-actions-row">
            <button class="ha-ui-btn primary" ?disabled=${this._busy} @click=${() => this._verifyToken()}>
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

  private _renderFindMy() {
    const st = this._status;
    if (!st) return this._err ? this._renderLoadError() : renderSkeletonCards(2, 110);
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
          <input
            id="fm-shared"
            type="password"
            .value=${this._sharedKey}
            placeholder="64-character hex string"
            @input=${(e: Event) => (this._sharedKey = (e.target as HTMLInputElement).value)}
          />
          <label class="field-label" for="fm-owner">Optional Owner Key</label>
          <input
            id="fm-owner"
            type="password"
            .value=${this._ownerKey}
            placeholder="Optional owner key"
            @input=${(e: Event) => (this._ownerKey = (e.target as HTMLInputElement).value)}
          />
          <div class="gh-actions-row">
            <button class="ha-ui-btn primary" ?disabled=${this._busy} @click=${() => this._oneClickFindMySetup()}>
              1-Click Setup &amp; Reload Device Tracker
            </button>
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => this._deployFindMy()}>
              Deploy secrets.json
            </button>
          </div>
          <div class="gh-oauth-section">
            <div class="gh-oauth-title">
              Shared Google Cloud OAuth2 (Calendar, Assistant SDK, Drive, Photos, YouTube)
            </div>
            <label class="field-label" for="oauth-cid">OAuth2 Client ID</label>
            <input
              id="oauth-cid"
              type="text"
              .value=${this._oauthClientId}
              placeholder="xxx.apps.googleusercontent.com"
              @input=${(e: Event) => (this._oauthClientId = (e.target as HTMLInputElement).value)}
            />
            <label class="field-label" for="oauth-csec">OAuth2 Client Secret</label>
            <input
              id="oauth-csec"
              type="password"
              .value=${this._oauthClientSecret}
              placeholder="GOCSPX-..."
              @input=${(e: Event) => (this._oauthClientSecret = (e.target as HTMLInputElement).value)}
            />
            <div class="gh-mt-md">
              <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => this._shareOAuthCredentials()}>
                Share OAuth2 Application Credentials
              </button>
            </div>
          </div>
          ${this._interactiveUrl && this._interactiveUrl.startsWith("https://")
            ? html`<div class="gh-interactive-box">
                <div class="gh-interactive-note">
                  Interactive Google confirmation required for E2EE shared_key:
                </div>
                <a class="ha-ui-btn" href=${this._interactiveUrl} target="_blank" rel="noopener noreferrer">
                  Open Google EmbeddedSetup
                </a>
              </div>`
            : nothing}
        </div>
      </div>
    `;
  }

  render() {
    const tabs: HaNavItem<"overview" | "findmy">[] = [
      { id: "overview", label: "Auth Hub", icon: svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/></svg>` },
      { id: "findmy", label: "FindMy", icon: svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>` },
    ];
    const icon = svg`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L3 9v11h6v-6h6v6h6V9l-9-7z"/></svg>`;
    const actions = html`
      <button class="ha-icon-btn" ?disabled=${this._busy} title="Refresh" aria-label="Refresh" @click=${() => this._load()}>
        <svg class=${this._busy ? "ha-spin" : ""} width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
        </svg>
      </button>
    `;
    return html`
      ${renderHaTopBar({
        host: this,
        title: "Google Auth Hub",
        icon,
        actions,
        showBack: this._tab !== "overview",
        onBack: () => (this._tab = "overview"),
      })}
      <div class="ha-content">
        ${this._tab === "overview"
          ? this._renderOverview()
          : this._tab === "findmy"
            ? this._renderFindMy()
            : html`
                <div class="ha-subtabs">
                  <button class="ha-subtab ${this._sysTab === "config" ? "active" : ""}" @click=${() => this._openSystem("config")}>
                    Integration Config
                  </button>
                  <button class="ha-subtab ${this._sysTab === "about" ? "active" : ""}" @click=${() => this._openSystem("about")}>
                    About & README
                  </button>
                </div>
                ${this._sysTab === "config"
                  ? renderConfigView(
                      repoMeta.domain,
                      this._cfg,
                      (k, v) => {
                        const nextValues = { ...this._cfg.values, [k]: v };
                        this._cfg = { ...this._cfg, values: nextValues, dirty: isFlowDirty(this._cfg.initialValues, nextValues) };
                      },
                      () => void this._saveConfig(),
                      (eid) => void this._loadConfig(eid),
                      this,
                      {
                        meta: repoMeta,
                        hass: this.hass as any,
                        locale: (this.hass as any)?.locale?.language?.toLowerCase().startsWith("de") || (this.hass as any)?.language?.toLowerCase().startsWith("de") ? "de" : "en",
                        onToggleInfo: (key) => (this._cfg = { ...this._cfg, openInfoKeys: { ...this._cfg.openInfoKeys, [key]: !this._cfg.openInfoKeys?.[key] } }),
                        onToggleSecret: (key) => (this._cfg = { ...this._cfg, revealedSecrets: { ...this._cfg.revealedSecrets, [key]: !this._cfg.revealedSecrets?.[key] } }),
                        onSelectMenu: (nextStepId) => void this._saveConfig({ next_step_id: nextStepId }),
                        onBackStep: () => void this._loadConfig(this._cfg.selectedEntryId),
                        onOpenReadme: (sectionId) => { this._about = { ...this._about, subTab: "readme", readmeSectionId: sectionId }; this._openSystem("about"); },
                        onReloadEntry: (eid) => void this._reloadEntry(eid),
                        onNavigateHa: (path) => navigateToHaPath(path),
                        onCopyDeepLink: (url) => { void this._copyText(url); },
                      },
                    )
                  : renderAboutView(
                      repoMeta,
                      this._about,
                      (patch) => {
                        this._about = { ...this._about, ...patch };
                        syncPanelUrl({ tab: "system", sysTab: "about", aboutSubTab: this._about.subTab, readmeSectionId: this._about.readmeSectionId });
                        if (patch.subTab === "issues" && !this._about.issues && !this._about.issuesLoading) {
                          void this._loadIssues();
                        }
                      },
                      () => void this._loadIssues(),
                      {
                        locale: (this.hass as any)?.locale?.language?.toLowerCase().startsWith("de") || (this.hass as any)?.language?.toLowerCase().startsWith("de") ? "de" : "en",
                        onNavigateHa: (path) => navigateToHaPath(path),
                        onCopyText: (text) => { void this._copyText(text); },
                        onOpenSettings: () => this._openSystem("config"),
                      },
                    )}
              `}
      </div>
      ${renderHaNav(tabs, this._tab === "system" ? "overview" : this._tab, (id) => (this._tab = id), "Google Auth Hub sections", {
        active: this._tab === "system",
        label: "Config & About",
        onClick: () => this._openSystem(this._sysTab),
      })}
      ${this._err || this._msg
        ? html`
            <div class="ha-toast ${this._err ? "err" : "ok"}" role=${this._err ? "alert" : "status"} aria-live=${this._err ? "assertive" : "polite"}>
              <span>${this._err || this._msg}</span>
              <button class="ha-ui-btn gh-toast-close" aria-label="Dismiss message" @click=${() => { this._err = ""; this._msg = ""; }}>✕</button>
            </div>
          `
        : nothing}
    `;
  }
}
