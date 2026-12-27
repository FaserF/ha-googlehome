import { css } from "lit";

export const googleHomePanelStyles = css`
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
;
