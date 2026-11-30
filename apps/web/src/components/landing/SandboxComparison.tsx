'use client';

import { useState } from 'react';
import { Reveal } from './RevealSection';

interface Scenario {
  id: string;
  label: string;
  legacyTitle: string;
  legacyDesc: string;
  legacyTrace: string;
  tbTitle: string;
  tbDesc: string;
  tbTrace: string;
}

const SCENARIOS: Scenario[] = [
  {
    id: 'ci',
    label: 'Concurrent CI Runs',
    legacyTitle: 'Shared Staging Collisions',
    legacyDesc:
      'Parallel GitHub Actions jobs mutate the same staging database rows, causing flaky assertions and non-deterministic failures.',
    legacyTrace:
      'GET /staging/orders/ord_42 -> 409 Conflict (mutated by job #819)\nRetry #1 -> 500 Deadlock\nCI Status: FLAKY (re-run required)',
    tbTitle: 'Deterministic Seeded Isolation',
    tbDesc:
      'Every workspace and service version hashes to a deterministic Faker AST seed, returning identical structured payloads per test suite.',
    tbTrace:
      'GET /v1/mock/srv_orders/list -> 200 OK (seed: srv_orders:v2)\nPayload Hash: sha256:9f82c1a... (100% reproducible)\nCI Status: PASSED (3.1ms)',
  },
  {
    id: 'ratelimit',
    label: 'Rate-Limit Testing',
    legacyTitle: 'All-or-Nothing IP Bans',
    legacyDesc:
      'Upstream sandboxes either skip throttling completely or hard-ban your office NAT IP without RFC 6585 Retry-After headers.',
    legacyTrace:
      'POST /sandbox/burst -> 403 Forbidden (WAF IP block)\nX-RateLimit-Remaining: <missing>\nRetry-After: <missing>',
    tbTitle: 'Atomic Lua Sliding Windows',
    tbDesc:
      'Redis ZSET scripts prune expired timestamps atomically and emit exact X-RateLimit-* and Retry-After headers on 429.',
    tbTrace:
      'EVALSHA <zset_limiter> 1 rl:srv:key_81 3600000 100\nHTTP/1.1 429 Too Many Requests\nX-RateLimit-Remaining: 0 | Retry-After: 42',
  },
  {
    id: 'keys',
    label: 'Key Rotation',
    legacyTitle: 'Plaintext Key Sprawl',
    legacyDesc:
      'Shared static tokens sit in CI env vars and Slack threads; rotating one breaks every active build immediately.',
    legacyTrace:
      'DELETE /tokens/legacy_1 -> 204 Deleted\n00:00:01 -> Staging workers failing with 401 Unauthorized',
    tbTitle: 'Key Families & 24h Grace Sunset',
    tbDesc:
      'Keys are peppered with HMAC-SHA256. Rotating mints a sibling key in the same family while the prior key sunsets over 24 hours.',
    tbTrace:
      'POST /v1/keys/fam_92/rotate -> tb_live_new_...\nPrior key status: SUNSETTING (expires in 23h 59m)\nActive workers: 0 dropped requests',
  },
  {
    id: 'chaos',
    label: 'Chaos & Tail Latency',
    legacyTitle: 'Happy-Path Blindness',
    legacyDesc:
      'Mocking locally with static JSON files never tests how your client handles p99 tail latency spikes or intermittent 503 drops.',
    legacyTrace:
      'local-mock.json -> 200 OK (0.2ms, always)\nProduction: timeout cascade on 800ms upstream stall',
    tbTitle: 'Configurable Chaos Rules',
    tbDesc:
      'Inject probabilistic jitter, fixed latency ceilings, or synthetic 500/503 gateway drops per route before shipping.',
    tbTrace:
      'Rule: 15% 503 + 120ms..450ms jitter on /checkout\nClient circuit breaker tripped cleanly after 3 retries',
  },
];

export function SandboxComparison() {
  const [selectedId, setSelectedId] = useState<string>('ci');
  const current = SCENARIOS.find((s) => s.id === selectedId) ?? SCENARIOS[0]!;

  return (
    <section id="comparison" className="tb-section">
      <div className="tb-container">
        <Reveal>
          <div className="tb-section-header">
            <div>
              <div className="tb-eyebrow">
                <span className="tb-eyebrow-line" />
                <span>Why Throttlebox</span>
              </div>
              <h2 className="tb-h2">Built to replace brittle staging sandboxes</h2>
              <p className="tb-lead">
                Select a failure mode below to compare how shared staging behaves against an
                isolated Throttlebox workspace.
              </p>
            </div>
          </div>

          <div className="tb-scenario-bar" role="tablist" aria-label="Comparison scenarios">
            {SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                role="tab"
                aria-selected={sc.id === selectedId}
                className={`tb-scenario-btn ${sc.id === selectedId ? 'active' : ''}`}
                onClick={() => setSelectedId(sc.id)}
              >
                {sc.label}
              </button>
            ))}
          </div>

          <div className="tb-diff-grid" key={current.id}>
            <div className="tb-diff-pane legacy">
              <div className="tb-diff-label" style={{ color: 'var(--tb-coral)' }}>
                <span>&minus;</span>
                <span>Traditional Staging</span>
              </div>
              <h3 className="tb-diff-title">{current.legacyTitle}</h3>
              <p className="tb-diff-desc">{current.legacyDesc}</p>
              <pre className="tb-diff-trace" style={{ color: '#fca5a5' }}>
                {current.legacyTrace}
              </pre>
            </div>

            <div className="tb-diff-pane">
              <div className="tb-diff-label" style={{ color: 'var(--tb-emerald)' }}>
                <span>+</span>
                <span>Throttlebox Engine</span>
              </div>
              <h3 className="tb-diff-title">{current.tbTitle}</h3>
              <p className="tb-diff-desc">{current.tbDesc}</p>
              <pre className="tb-diff-trace" style={{ color: '#86efac' }}>
                {current.tbTrace}
              </pre>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
