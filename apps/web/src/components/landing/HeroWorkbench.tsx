'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

type SimTab = 'headers' | 'payload' | 'curl';

interface RequestEvent {
  id: number;
  ts: number;
  status: 200 | 429 | 503;
  latencyMs: number;
}

const DEMO_LIMIT = 8;
const WINDOW_MS = 10_000;

export function HeroWorkbench() {
  const [now, setNow] = useState(() => Date.now());
  const [events, setEvents] = useState<RequestEvent[]>(() => {
    const base = Date.now();
    return [
      { id: 1, ts: base - 6400, status: 200, latencyMs: 3.1 },
      { id: 2, ts: base - 3800, status: 200, latencyMs: 2.8 },
      { id: 3, ts: base - 1500, status: 200, latencyMs: 3.4 },
    ];
  });
  const [chaosEnabled, setChaosEnabled] = useState(false);
  const [activeTab, setActiveTab] = useState<SimTab>('headers');
  const [copiedCli, setCopiedCli] = useState(false);
  const nextId = useRef(4);

  useEffect(() => {
    const timer = setInterval(() => {
      const current = Date.now();
      setNow(current);
      setEvents((prev) => prev.filter((e) => current - e.ts <= WINDOW_MS));
    }, 120);
    return () => clearInterval(timer);
  }, []);

  const activeAccepted = events.filter((e) => e.status !== 429 && now - e.ts <= WINDOW_MS);
  const remaining = Math.max(0, DEMO_LIMIT - activeAccepted.length);
  const latestEvent = events[events.length - 1] ?? null;

  const oldestActive = activeAccepted[0];
  const retryAfterSec = oldestActive
    ? Math.max(1, Math.ceil((WINDOW_MS - (now - oldestActive.ts)) / 1000))
    : 0;

  const fireRequests = (count: number) => {
    const baseTime = Date.now();
    setNow(baseTime);
    setEvents((prev) => {
      const fresh = prev.filter((e) => baseTime - e.ts <= WINDOW_MS);
      let used = fresh.filter((e) => e.status !== 429).length;
      const added: RequestEvent[] = [];

      for (let i = 0; i < count; i++) {
        const ts = baseTime + i * 18;
        const isChaosDrop = chaosEnabled && (nextId.current + i) % 3 === 0;
        let status: 200 | 429 | 503 = 200;
        if (used >= DEMO_LIMIT) {
          status = 429;
        } else {
          used += 1;
          if (isChaosDrop) status = 503;
        }
        const latencyMs =
          status === 503
            ? 142.6
            : status === 429
              ? 0.7
              : Number((2.2 + ((nextId.current * 7 + i * 3) % 19) * 0.1).toFixed(2));
        added.push({ id: nextId.current++, ts, status, latencyMs });
      }
      return [...fresh, ...added].slice(-24);
    });
  };

  const resetWindow = () => {
    setEvents([]);
  };

  const copyCli = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(
        'curl -i -H "Authorization: Bearer tb_live_demo_key" https://api.throttlebox.dev/v1/mock/products',
      );
      setCopiedCli(true);
      setTimeout(() => setCopiedCli(false), 1800);
    }
  };

  const statusColor =
    latestEvent?.status === 429
      ? '#ff6b6b'
      : latestEvent?.status === 503
        ? '#f5a623'
        : '#3ecf8e';

  const statusText =
    latestEvent?.status === 429
      ? 'HTTP/1.1 429 Too Many Requests'
      : latestEvent?.status === 503
        ? 'HTTP/1.1 503 Service Unavailable (Chaos)'
        : 'HTTP/1.1 200 OK';

  return (
    <section className="tb-hero">
      <div className="tb-container tb-hero-grid">
        <div>
          <div className="tb-hero-status">
            <span className="tb-pulse-dot" aria-hidden="true" />
            <span>Redis 7 Lua Sliding Windows &bull; Phase 4 Live</span>
          </div>

          <h1 className="tb-hero-title">
            Mock APIs that <span className="tb-hero-title-accent">push back</span> like production.
          </h1>

          <p className="tb-hero-sub">
            Mint peppered HMAC API keys, exercise atomic Redis Lua sliding-window rate limits,
            inject downstream jitter or 503s, and inspect TimescaleDB p95/p99 aggregates before
            anything hits staging.
          </p>

          <div className="tb-hero-actions">
            <Link href="/login" className="tb-btn-primary">
              <span>Create Free Workspace</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
            <Link href="/docs" className="tb-btn-secondary">
              <span>OpenAPI 3.1 Docs</span>
            </Link>
          </div>

          <div className="tb-cli-pill">
            <span style={{ color: 'var(--tb-accent)' }}>$</span>
            <code style={{ color: 'var(--tb-text)' }}>
              curl -H &quot;Authorization: Bearer tb_live_...&quot; /v1/mock/products
            </code>
            <button type="button" className="tb-cli-copy" onClick={copyCli}>
              {copiedCli ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        {/* Interactive Sliding-Window Simulator */}
        <div className="tb-sim-card" aria-label="Interactive Sliding-Window Rate Limit Simulator">
          <div className="tb-sim-topbar">
            <div className="tb-sim-endpoint">
              <span className="tb-method-badge">GET</span>
              <span>/v1/mock/srv_store/products</span>
            </div>
            <span
              className="tb-mono tb-tabular"
              style={{ fontSize: '0.72rem', color: statusColor }}
            >
              {latestEvent ? `${latestEvent.status} • ${latestEvent.latencyMs}ms` : 'IDLE'}
            </span>
          </div>

          <div className="tb-sim-controls">
            <button type="button" className="tb-sim-btn" onClick={() => fireRequests(1)}>
              Send Request
            </button>
            <button type="button" className="tb-sim-btn ghost" onClick={() => fireRequests(5)}>
              Burst &times;5
            </button>
            <button
              type="button"
              className={`tb-sim-btn ${chaosEnabled ? 'chaos-on' : 'ghost'}`}
              onClick={() => setChaosEnabled((v) => !v)}
            >
              Chaos: {chaosEnabled ? 'ON (503)' : 'OFF'}
            </button>
            <button
              type="button"
              className="tb-sim-btn ghost"
              style={{ marginLeft: 'auto' }}
              onClick={resetWindow}
            >
              Reset
            </button>
          </div>

          <div className="tb-window-strip">
            <div className="tb-window-meta tb-tabular">
              <span>REDIS ZSET WINDOW (10s DEMO &bull; CAP {DEMO_LIMIT})</span>
              <span>
                Remaining:{' '}
                <strong style={{ color: remaining === 0 ? '#ff6b6b' : '#3ecf8e' }}>
                  {remaining}/{DEMO_LIMIT}
                </strong>
              </span>
            </div>
            <div className="tb-window-track" aria-hidden="true">
              {events.map((ev) => {
                const age = Math.max(0, now - ev.ts);
                const pct = Math.max(2, Math.min(97, 97 - (age / WINDOW_MS) * 95));
                const kind =
                  ev.status === 429 ? 'blocked' : ev.status === 503 ? 'chaos' : 'ok';
                return (
                  <span
                    key={ev.id}
                    className={`tb-window-dot ${kind}`}
                    style={{
                      left: `${pct}%`,
                      opacity: Math.max(0.25, 1 - age / WINDOW_MS),
                    }}
                  />
                );
              })}
            </div>
          </div>

          <div className="tb-sim-tabs" role="tablist">
            {(
              [
                ['headers', 'Response Headers'],
                ['payload', 'JSON Payload'],
                ['curl', 'cURL'],
              ] as [SimTab, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeTab === key}
                className={`tb-sim-tab ${activeTab === key ? 'active' : ''}`}
                onClick={() => setActiveTab(key)}
              >
                {label}
              </button>
            ))}
          </div>

          {activeTab === 'headers' && (
            <pre className="tb-sim-output tb-tabular">
              <span style={{ color: statusColor, fontWeight: 600 }}>{statusText}</span>
              {'\n'}
              <span style={{ color: '#8490a7' }}>X-RateLimit-Limit:</span>{' '}
              <span style={{ color: '#edf0f5' }}>{DEMO_LIMIT}</span>
              {'\n'}
              <span style={{ color: '#8490a7' }}>X-RateLimit-Remaining:</span>{' '}
              <span style={{ color: remaining === 0 ? '#ff6b6b' : '#3ecf8e', fontWeight: 600 }}>
                {remaining}
              </span>
              {'\n'}
              <span style={{ color: '#8490a7' }}>X-RateLimit-Policy:</span>{' '}
              <span style={{ color: '#edf0f5' }}>{DEMO_LIMIT};w=10;algorithm=sliding-zset</span>
              {'\n'}
              {latestEvent?.status === 429 && (
                <>
                  <span style={{ color: '#8490a7' }}>Retry-After:</span>{' '}
                  <span style={{ color: '#ff6b6b', fontWeight: 600 }}>{retryAfterSec}</span>
                  {'\n'}
                </>
              )}
              <span style={{ color: '#8490a7' }}>X-Response-Time-Ms:</span>{' '}
              <span style={{ color: '#5b8cff' }}>{latestEvent?.latencyMs ?? 2.9}ms</span>
              {'\n'}
              <span style={{ color: '#8490a7' }}>Content-Type:</span> application/json;
              charset=utf-8
            </pre>
          )}

          {activeTab === 'payload' && (
            <pre className="tb-sim-output">
              {latestEvent?.status === 429
                ? JSON.stringify(
                    {
                      statusCode: 429,
                      error: 'Too Many Requests',
                      message: `Sliding-window limit reached. Retry in ${retryAfterSec}s.`,
                      retryAfterSeconds: retryAfterSec,
                    },
                    null,
                    2,
                  )
                : latestEvent?.status === 503
                  ? JSON.stringify(
                      {
                        statusCode: 503,
                        error: 'Service Unavailable',
                        chaosRule: 'upstream_gateway_drop',
                        injectedLatencyMs: 142.6,
                      },
                      null,
                      2,
                    )
                  : JSON.stringify(
                      [
                        {
                          id: 'prod_87b2ca1e',
                          name: 'Ergonomic Titanium Keyboard',
                          sku: 'SKU-849102',
                          price: 189.5,
                          inStock: true,
                          inventory: 142,
                        },
                      ],
                      null,
                      2,
                    )}
            </pre>
          )}

          {activeTab === 'curl' && (
            <pre className="tb-sim-output">
              <span style={{ color: '#5b8cff' }}>curl</span> -i -X GET \{'\n'}
              {'  '}
              <span style={{ color: '#3ecf8e' }}>
                https://api.throttlebox.dev/v1/mock/srv_store/products
              </span>{' '}
              \{'\n'}
              {'  '}-H{' '}
              <span style={{ color: '#f5a623' }}>
                &quot;Authorization: Bearer tb_live_e4c9a781...&quot;
              </span>{' '}
              \{'\n'}
              {'  '}-H <span style={{ color: '#f5a623' }}>&quot;Accept: application/json&quot;</span>
            </pre>
          )}
        </div>
      </div>
    </section>
  );
}
