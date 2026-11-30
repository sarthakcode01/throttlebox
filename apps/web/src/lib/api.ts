import type {
  ApiKeyCreatedResponse,
  ApiKeyListResponse,
  ApiKeySummary,
  CreateKeyRequest,
  CreateMockRouteRequest,
  CreateMockServiceRequest,
  LoginRequest,
  MeResponse,
  MockPreviewResponse,
  MockRouteSummary,
  MockServiceSummary,
  RegisterRequest,
  RotateKeyRequest,
  Plan,
  PlanConfig,
  OrgQuotaStatus,
  AnalyticsOverview,
  AnalyticsUsageBucket,
  AnalyticsLatencyBucket,
  AnalyticsErrorsBreakdown,
  RequestLogSummary,
  WebhookConfig,
  CreateWebhookRequest,
  ChaosRuleConfig,
  UpdateChaosRuleRequest,
  ChaosBenchmarkRequest,
  ChaosBenchmarkResult,
  PlaygroundExportFormat,
  PlaygroundRequest,
  PlaygroundSendRequest,
  PlaygroundSession,
} from '@throttlebox/shared';

/**
 * Browser fetch wrapper for the Fastify API.
 *
 * Two things matter here:
 *  1. `credentials: 'include'` so the httpOnly session cookie is sent.
 *  2. CSRF double-submit — echo the readable CSRF cookie on mutations.
 */
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

async function request<T>(
  path: string,
  options: RequestInit & { method?: string } = {},
): Promise<T> {
  const method = options.method ?? 'GET';
  const isMutation = method !== 'GET' && method !== 'HEAD';

  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (isMutation) {
    const csrf = readCookie('throttlebox_csrf');
    if (csrf) headers.set('X-CSRF-Token', csrf);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    method,
    headers,
    credentials: 'include',
  });

  if (response.status === 204) return undefined as T;

  const text = await response.text();
  const payload = text ? (JSON.parse(text) as unknown) : {};

  if (!response.ok) {
    const body = payload as { error?: string; message?: string };
    throw new ApiError(
      response.status,
      body.error ?? 'unknown_error',
      body.message ?? `Request failed with status ${response.status}`,
    );
  }

  return payload as T;
}

export const api = {
  health: () => request<{ ok: boolean }>('/health'),

  register: (body: RegisterRequest) =>
    request<{ user: { id: string; email: string; name: string } }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  login: (body: LoginRequest) =>
    request<{ user: { id: string; email: string; name: string } }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  me: () => request<MeResponse>('/api/me'),

  // ---- API keys --------------------------------------------------------

  listKeys: () => request<ApiKeyListResponse>('/api/keys'),

  getKey: (id: string) => request<ApiKeySummary>(`/api/keys/${id}`),

  /** Returns the raw key. This is the only time it is ever visible. */
  createKey: (body: CreateKeyRequest) =>
    request<ApiKeyCreatedResponse>('/api/keys', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  /** Returns a new raw key. The old one keeps working during the grace window. */
  rotateKey: (id: string, body: RotateKeyRequest = {}) =>
    request<ApiKeyCreatedResponse>(`/api/keys/${id}/rotate`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  revokeKey: (id: string) => request<void>(`/api/keys/${id}/revoke`, { method: 'POST' }),

  /** Kill switch — revokes every key in the rotation chain. */
  revokeFamily: (id: string) => request<void>(`/api/families/${id}/revoke`, { method: 'POST' }),

  // ---- Mock services ----------------------------------------------------

  listMockServices: () => request<{ services: MockServiceSummary[] }>('/api/mock/services'),

  createMockService: (body: CreateMockServiceRequest) =>
    request<{ service: MockServiceSummary }>('/api/mock/services', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  updateMockService: (id: string, body: Partial<CreateMockServiceRequest>) =>
    request<{ service: MockServiceSummary }>(`/api/mock/services/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  deleteMockService: (id: string) =>
    request<void>(`/api/mock/services/${id}`, { method: 'DELETE' }),

  listMockRoutes: (serviceId: string) =>
    request<{ routes: MockRouteSummary[] }>(`/api/mock/services/${serviceId}/routes`),

  createMockRoute: (serviceId: string, body: CreateMockRouteRequest) =>
    request<{ route: MockRouteSummary }>(`/api/mock/services/${serviceId}/routes`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  updateMockRoute: (id: string, body: Partial<CreateMockRouteRequest>) =>
    request<{ route: MockRouteSummary }>(`/api/mock/routes/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  deleteMockRoute: (id: string) => request<void>(`/api/mock/routes/${id}`, { method: 'DELETE' }),

  /**
   * Render a mock response exactly as a caller would receive it.
   *
   * The body is returned as a string, because that is what goes over the
   * wire — showing the preview as the caller sees it is the point.
   */
  previewMock: (body: { serviceSlug: string; method: string; path: string; body?: unknown }) =>
    request<MockPreviewResponse>('/api/mock/preview', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  // ---- Organization & Tiers --------------------------------------------

  getOrgPlan: () => request<{ plan: PlanConfig }>('/api/org/plan'),

  getOrgQuota: () => request<OrgQuotaStatus>('/api/org/quota'),

  updateOrgPlan: (plan: Plan) =>
    request<{ ok: boolean; plan: PlanConfig }>('/api/org/plan', {
      method: 'PATCH',
      body: JSON.stringify({ plan }),
    }),

  // ---- Analytics & Webhooks (Phase 5) -----------------------------------

  getAnalyticsOverview: (range = '24h') =>
    request<AnalyticsOverview>(`/api/analytics/overview?range=${encodeURIComponent(range)}`),

  getAnalyticsUsage: (range = '24h', keyId?: string, serviceId?: string) => {
    const params = new URLSearchParams({ range });
    if (keyId) params.set('keyId', keyId);
    if (serviceId) params.set('serviceId', serviceId);
    return request<{ series: AnalyticsUsageBucket[] }>(`/api/analytics/usage?${params.toString()}`);
  },

  getAnalyticsLatency: (range = '24h') =>
    request<{ series: AnalyticsLatencyBucket[] }>(`/api/analytics/latency?range=${encodeURIComponent(range)}`),

  getAnalyticsErrors: (range = '24h') =>
    request<AnalyticsErrorsBreakdown>(`/api/analytics/errors?range=${encodeURIComponent(range)}`),

  getAnalyticsLogs: (limit = 50, offset = 0) =>
    request<{ logs: RequestLogSummary[]; total: number }>(`/api/analytics/logs?limit=${limit}&offset=${offset}`),

  getWebhooks: () =>
    request<{ webhooks: WebhookConfig[] }>('/api/analytics/webhooks'),

  createWebhook: (body: CreateWebhookRequest) =>
    request<WebhookConfig>('/api/analytics/webhooks', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  deleteWebhook: (id: string) =>
    request<{ success: boolean }>(`/api/analytics/webhooks/${id}`, { method: 'DELETE' }),

  testWebhook: (id: string) =>
    request<{ success: boolean; statusCode?: number; error?: string }>(`/api/analytics/webhooks/${id}/test`, {
      method: 'POST',
    }),

  // Chaos Engineering (Phase 6)
  getChaosRules: () =>
    request<{ defaultRule: ChaosRuleConfig; rules: ChaosRuleConfig[] }>('/api/chaos'),

  updateChaosRule: (body: UpdateChaosRuleRequest) =>
    request<{ rule: ChaosRuleConfig }>('/api/chaos', {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  resetChaosRules: () =>
    request<{ success: boolean; message: string }>('/api/chaos/reset', {
      method: 'POST',
    }),

  deleteChaosRule: (params?: { serviceId?: string; keyId?: string }) => {
    const query = new URLSearchParams();
    if (params?.serviceId) query.set('serviceId', params.serviceId);
    if (params?.keyId) query.set('keyId', params.keyId);
    const qs = query.toString();
    return request<{ success: boolean; message: string }>(`/api/chaos${qs ? `?${qs}` : ''}`, {
      method: 'DELETE',
    });
  },

  runChaosBenchmark: (body: ChaosBenchmarkRequest) =>
    request<ChaosBenchmarkResult>('/api/chaos/benchmark', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  // Time-Travel Playground (Phase 7)
  listPlaygroundSessions: () =>
    request<{ sessions: PlaygroundSession[] }>('/api/playground/sessions'),

  createPlaygroundSession: (name?: string) =>
    request<{ session: PlaygroundSession }>('/api/playground/sessions', {
      method: 'POST',
      body: JSON.stringify(name ? { name } : {}),
    }),

  renamePlaygroundSession: (id: string, name: string) =>
    request<{ session: PlaygroundSession }>(`/api/playground/sessions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ name }),
    }),

  deletePlaygroundSession: (id: string) =>
    request<{ success: boolean }>(`/api/playground/sessions/${id}`, { method: 'DELETE' }),

  listPlaygroundRequests: (sessionId: string) =>
    request<{ requests: PlaygroundRequest[] }>(
      `/api/playground/sessions/${sessionId}/requests?limit=200`,
    ),

  sendPlaygroundRequest: (sessionId: string, body: PlaygroundSendRequest) =>
    request<{ request: PlaygroundRequest }>(`/api/playground/sessions/${sessionId}/send`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  replayPlaygroundRequest: (id: string, keyId?: string) =>
    request<{ request: PlaygroundRequest }>(`/api/playground/requests/${id}/replay`, {
      method: 'POST',
      body: JSON.stringify(keyId ? { keyId } : {}),
    }),

  /** Download an export. Returns the file text and the server-suggested filename. */
  exportPlaygroundSession: async (
    sessionId: string,
    format: PlaygroundExportFormat,
    ids?: string[],
  ): Promise<{ filename: string; text: string }> => {
    const qs = new URLSearchParams({ format });
    if (ids && ids.length > 0) qs.set('ids', ids.join(','));
    const response = await fetch(
      `${API_URL}/api/playground/sessions/${sessionId}/export?${qs.toString()}`,
      { credentials: 'include' },
    );
    if (!response.ok) {
      throw new ApiError(response.status, 'export_failed', 'Could not export this session');
    }
    const disposition = response.headers.get('content-disposition') ?? '';
    const filename = /filename="([^"]+)"/.exec(disposition)?.[1] ?? `playground.${format}`;
    return { filename, text: await response.text() };
  },
};
