export interface HassLike {
  callApi: <T = unknown>(method: string, path: string, data?: Record<string, unknown>) => Promise<T>;
}

export interface HubStatus {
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

export type TabId = "overview" | "findmy" | "system";
