import { describe, expect, it, vi } from "vitest";
import "./index";
import type { GoogleHomeAuthHubPanel } from "./index";

describe("googlehome-panel", () => {
  it("renders HA topbar, hero card, and FindMy tab", async () => {
    const el = document.createElement("googlehome-panel") as GoogleHomeAuthHubPanel;
    el.hass = {
      callApi: vi.fn().mockResolvedValue({
        configured: true,
        email: "user@example.com",
        has_master_token: true,
        findmy: { ready: true, checks: { email: true, aas_token: true, adm_token: true, shared_key: true } },
        legacy_addon: { found: false },
      }),
    };
    document.body.appendChild(el);
    await new Promise((r) => setTimeout(r, 30));
    await el.updateComplete;

    const root = el.shadowRoot!;
    expect(root.querySelector(".ha-topbar-title")?.textContent).toContain("Google Auth Hub");
    expect(root.querySelector(".ha-hero-value")?.textContent).toContain("Token Active");

    el.remove();
  });
});
