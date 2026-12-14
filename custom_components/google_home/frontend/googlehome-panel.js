class GoogleHomeAuthHubPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._hass = null;
    this._status = null;
    this._busy = false;
    this._msg = "";
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first) this._load();
  }

  async _api(path, method = "GET", body = null) {
    return this._hass.callApi(method, path.replace(/^\/api\//, ""), body || undefined);
  }

  async _load() {
    this._busy = true;
    this._render();
    try {
      this._status = await this._api("/api/google_home/hub/status");
    } catch (err) {
      this._msg = `Error loading status: ${err.message || err}`;
    } finally {
      this._busy = false;
      this._render();
    }
  }

  async _verifyToken() {
    const email = this.shadowRoot.getElementById("gh-email")?.value || "";
    const token = this.shadowRoot.getElementById("gh-token")?.value || "";
    this._busy = true;
    this._msg = "Verifying Google Master Token...";
    this._render();
    try {
      const res = await this._api("/api/google_home/hub/verify", "POST", { email, master_token: token });
      this._msg = res.message || (res.valid ? "Token valid." : "Token invalid.");
      await this._load();
    } catch (err) {
      this._msg = `Verification failed: ${err.message || err}`;
      this._busy = false;
      this._render();
    }
  }

  async _deployFindMy() {
    const shared_key = this.shadowRoot.getElementById("fm-shared")?.value || "";
    const owner_key = this.shadowRoot.getElementById("fm-owner")?.value || "";
    this._busy = true;
    this._msg = "Deploying GoogleFindMy-HA secrets.json...";
    this._render();
    try {
      const res = await this._api("/api/google_home/hub/findmy", "POST", { shared_key, owner_key });
      this._msg = res.deployed ? `Deployed secrets.json to ${res.path}` : `Missing: ${(res.validation?.missing || []).join(", ")}`;
      await this._load();
    } catch (err) {
      this._msg = `Deploy failed: ${err.message || err}`;
      this._busy = false;
      this._render();
    }
  }

  async _migrateAddon() {
    this._busy = true;
    this._msg = "Migrating legacy Google Auth Hub add-on...";
    this._render();
    try {
      const res = await this._api("/api/google_home/hub/migrate", "POST", {});
      this._msg = res.imported ? `Migrated from ${res.slug}${res.stopped ? " and stopped add-on." : "."}` : "No add-on data imported.";
      await this._load();
    } catch (err) {
      this._msg = `Migration failed: ${err.message || err}`;
      this._busy = false;
      this._render();
    }
  }

  _escape(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  _toggleHaSidebar() {
    this.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: true, composed: true }));
    try {
      window.parent?.document?.querySelector("home-assistant")?.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: true, composed: true }));
    } catch { /* ignore */ }
  }

  _backToHa() {
    try {
      if (window.parent && window.parent !== window) {
        if (window.parent.history.length > 1) { window.parent.history.back(); return; }
        window.parent.location.assign("/");
        return;
      }
    } catch { /* ignore */ }
    if (window.history.length > 1) window.history.back();
    else window.location.assign("/");
  }

  _render() {
    const st = this._status || {};
    const fm = st.findmy || {};
    const checks = fm.checks || {};
    const legacy = st.legacy_addon || {};

    this.shadowRoot.innerHTML = `
      <style>
        :host { display:block; color:var(--primary-text-color,#f3f4f6); background:var(--primary-background-color,#111827); font-family:var(--paper-font-body1_-_font-family,Roboto,sans-serif); min-height:100vh; box-sizing:border-box; }
        * { box-sizing:border-box; }
        .ha-topbar { position:sticky; top:0; z-index:30; height:56px; padding:0 8px 0 6px; display:flex; align-items:center; justify-content:space-between; gap:8px; background:var(--app-header-background-color,var(--ha-card-background,var(--card-background-color,#1c1c1c))); color:var(--app-header-text-color,var(--primary-text-color)); border-bottom:1px solid var(--divider-color,rgba(127,127,127,.22)); }
        .ha-topbar-left, .ha-topbar-right { display:flex; align-items:center; gap:4px; min-width:0; }
        .ha-topbar-title-wrap { display:flex; align-items:center; gap:8px; min-width:0; margin-left:2px; }
        .ha-topbar-icon { width:28px; height:28px; border-radius:8px; display:grid; place-items:center; background:color-mix(in srgb,var(--primary-color,#03a9f4) 16%,transparent); color:var(--primary-color,#03a9f4); flex-shrink:0; }
        .ha-topbar-title { margin:0; font-size:1.05rem; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .ha-icon-btn { width:40px; height:40px; padding:0; border:none; border-radius:50%; background:transparent; color:inherit; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; }
        .ha-icon-btn:hover:not(:disabled) { background:var(--secondary-background-color,rgba(127,127,127,.12)); }
        @keyframes ha-spin { to { transform:rotate(360deg); } }
        .ha-spin { animation:ha-spin .9s linear infinite; }
        .ha-toast { position:fixed; left:12px; right:12px; bottom:16px; z-index:40; padding:10px 14px; border-radius:10px; background:var(--ha-card-background,var(--card-background-color,#1c1c1c)); color:var(--primary-text-color); border:1px solid var(--divider-color,rgba(127,127,127,.22)); border-left:4px solid var(--primary-color,#03a9f4); box-shadow:0 6px 20px rgba(0,0,0,.22); font-size:13px; }
        @media (min-width:640px) { .ha-toast { left:auto; right:20px; bottom:20px; max-width:420px; } }
        .ha-content { max-width:960px; margin:0 auto; padding:14px 12px 48px; }
        @media (min-width:720px) { .ha-content { padding:18px 20px 48px; } }
        .card { background:var(--ha-card-background,var(--card-background-color,#1c1c1c)); border:1px solid var(--divider-color,rgba(127,127,127,.22)); border-radius:var(--ha-card-border-radius,12px); padding:16px; margin-bottom:14px; }
        .banner { background:rgba(255,152,0,.14); border:1px solid var(--warning-color,#ff9800); border-radius:var(--ha-card-border-radius,12px); padding:12px 16px; margin-bottom:14px; display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; }
        .msg { background:var(--ha-card-background,var(--card-background-color,#1c1c1c)); border-left:4px solid var(--primary-color,#03a9f4); padding:10px 14px; border-radius:6px; margin-bottom:14px; }
        button.primary { background:var(--primary-color,#03a9f4); color:var(--text-primary-color,#fff); border:none; border-radius:8px; padding:9px 16px; cursor:pointer; font-weight:500; }
        button:disabled { opacity:.5; }
        input { width:100%; box-sizing:border-box; padding:8px 10px; margin:6px 0 12px; background:var(--secondary-background-color,rgba(127,127,127,.08)); color:var(--primary-text-color); border:1px solid var(--divider-color,rgba(127,127,127,.28)); border-radius:8px; font-family:monospace; }
        .checks { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; margin-bottom:12px; font-size:13px; }
        @media (min-width:640px) { .checks { display:flex; gap:12px; flex-wrap:wrap; } }
        .ok { color:var(--success-color,#4caf50); } .warn { color:var(--warning-color,#ff9800); }
      </style>
      <header class="ha-topbar">
        <div class="ha-topbar-left">
          <button class="ha-icon-btn" id="ha-btn-menu" title="Toggle Home Assistant sidebar" aria-label="Toggle Home Assistant sidebar">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z"/></svg>
          </button>
          <button class="ha-icon-btn" id="ha-btn-back" title="Back to Home Assistant" aria-label="Back to Home Assistant">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
          </button>
          <div class="ha-topbar-title-wrap">
            <div class="ha-topbar-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 10 10h-2a8 8 0 1 1-8-8V2zm1 0v9h9a9.01 9.01 0 0 0-9-9z"/></svg></div>
            <h1 class="ha-topbar-title">Google Auth Hub</h1>
          </div>
        </div>
        <div class="ha-topbar-right">
          <button class="ha-icon-btn" id="ha-btn-refresh" title="Refresh" aria-label="Refresh" ${this._busy ? "disabled" : ""}>
            <svg class="${this._busy ? "ha-spin" : ""}" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/></svg>
          </button>
        </div>
      </header>
      <div class="ha-content">
      ${legacy.found ? `
        <div class="banner">
          <div><strong>Legacy Google Auth Hub Add-on Detected (${this._escape(legacy.slug)})</strong><br/>Import tokens & FindMy keys and stop the deprecated add-on.</div>
          <button class="primary" id="btn-migrate" ${this._busy ? "disabled" : ""}>Migrate & Stop Add-on</button>
        </div>
      ` : ""}
      ${this._msg ? `<div class="ha-toast">${this._escape(this._msg)}</div>` : ""}
      <div class="card">
        <h3>1. Google Master Token (aas_et/...)</h3>
        <label>Google Email</label>
        <input id="gh-email" value="${this._escape(st.email || "")}" placeholder="user@gmail.com" />
        <label>Master Token (aas_et/...)</label>
        <input id="gh-token" type="password" placeholder="${st.has_master_token ? "Configured (enter new to replace)" : "aas_et/..."}" />
        <button class="primary" id="btn-verify" ${this._busy ? "disabled" : ""}>Verify & Save Token</button>
      </div>
      <div class="card">
        <h3>2. GoogleFindMy-HA v1.9+ Export</h3>
        <div class="checks">
          <span class="${checks.email ? "ok" : "warn"}">Email: ${checks.email ? "OK" : "Missing"}</span>
          <span class="${checks.aas_token ? "ok" : "warn"}">Master Token: ${checks.aas_token ? "OK" : "Missing"}</span>
          <span class="${checks.adm_token ? "ok" : "warn"}">ADM Token: ${checks.adm_token ? "OK" : "Missing"}</span>
          <span class="${checks.shared_key ? "ok" : "warn"}">Shared Key (64-hex): ${checks.shared_key ? "OK" : "Missing"}</span>
        </div>
        <label>Find My E2EE Shared Key (64-char hex)</label>
        <input id="fm-shared" type="password" placeholder="64-character hex string" />
        <label>Optional Owner Key</label>
        <input id="fm-owner" type="password" placeholder="Optional owner key" />
        <button class="primary" id="btn-findmy" ${this._busy ? "disabled" : ""}>Deploy secrets.json</button>
      </div>
      </div>
    `;
    this.shadowRoot.getElementById("ha-btn-menu")?.addEventListener("click", () => this._toggleHaSidebar());
    this.shadowRoot.getElementById("ha-btn-back")?.addEventListener("click", () => this._backToHa());
    this.shadowRoot.getElementById("ha-btn-refresh")?.addEventListener("click", () => this._load());
    this.shadowRoot.getElementById("btn-verify")?.addEventListener("click", () => this._verifyToken());
    this.shadowRoot.getElementById("btn-findmy")?.addEventListener("click", () => this._deployFindMy());
    this.shadowRoot.getElementById("btn-migrate")?.addEventListener("click", () => this._migrateAddon());
  }
}
customElements.define("googlehome-panel", GoogleHomeAuthHubPanel);
