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

  _render() {
    const st = this._status || {};
    const fm = st.findmy || {};
    const checks = fm.checks || {};
    const legacy = st.legacy_addon || {};

    this.shadowRoot.innerHTML = `
      <style>
        :host { display:block; padding:20px 24px; color:var(--primary-text-color,#fff); background:var(--primary-background-color,#111); font-family:Roboto,sans-serif; min-height:100vh; box-sizing:border-box; }
        .card { background:var(--card-background-color,#1c1c1c); border:1px solid var(--divider-color,#2c2c2c); border-radius:12px; padding:18px; margin-bottom:16px; }
        .banner { background:rgba(255,152,0,.16); border:1px solid #ff9800; border-radius:12px; padding:14px 18px; margin-bottom:16px; display:flex; justify-content:space-between; align-items:center; gap:12px; }
        .msg { background:var(--card-background-color,#1c1c1c); border-left:4px solid var(--primary-color,#03a9f4); padding:10px 14px; border-radius:6px; margin-bottom:16px; }
        button { background:var(--primary-color,#03a9f4); color:#fff; border:none; border-radius:8px; padding:9px 16px; cursor:pointer; font-weight:500; }
        button:disabled { opacity:.5; }
        input { width:100%; box-sizing:border-box; padding:8px 10px; margin:6px 0 12px; background:var(--primary-background-color,#111); color:var(--primary-text-color,#fff); border:1px solid var(--divider-color,#444); border-radius:6px; font-family:monospace; }
        .checks { display:flex; gap:12px; flex-wrap:wrap; margin-bottom:12px; font-size:13px; }
        .ok { color:#4caf50; } .warn { color:#ff9800; }
      </style>
      <h2>Google Auth Hub (Native)</h2>
      ${legacy.found ? `
        <div class="banner">
          <div><strong>Legacy Google Auth Hub Add-on Detected (${this._escape(legacy.slug)})</strong><br/>Import tokens & FindMy keys and stop the deprecated add-on.</div>
          <button id="btn-migrate" ${this._busy ? "disabled" : ""}>Migrate & Stop Add-on</button>
        </div>
      ` : ""}
      ${this._msg ? `<div class="msg">${this._escape(this._msg)}</div>` : ""}
      <div class="card">
        <h3>1. Google Master Token (aas_et/...)</h3>
        <label>Google Email</label>
        <input id="gh-email" value="${this._escape(st.email || "")}" placeholder="user@gmail.com" />
        <label>Master Token (aas_et/...)</label>
        <input id="gh-token" type="password" placeholder="${st.has_master_token ? "Configured (enter new to replace)" : "aas_et/..."}" />
        <button id="btn-verify" ${this._busy ? "disabled" : ""}>Verify & Save Token</button>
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
        <button id="btn-findmy" ${this._busy ? "disabled" : ""}>Deploy secrets.json</button>
      </div>
    `;
    this.shadowRoot.getElementById("btn-verify")?.addEventListener("click", () => this._verifyToken());
    this.shadowRoot.getElementById("btn-findmy")?.addEventListener("click", () => this._deployFindMy());
    this.shadowRoot.getElementById("btn-migrate")?.addEventListener("click", () => this._migrateAddon());
  }
}
customElements.define("googlehome-panel", GoogleHomeAuthHubPanel);
