'use client';

import { useState } from 'react';
import { Reveal } from './RevealSection';

const FAQS = [
  {
    q: 'How does sliding-window rate limiting work under the hood?',
    a: 'We store each request timestamp in a Redis sorted set (ZSET) keyed by ratelimit:<serviceId>:<keyId>. An atomic Lua script prunes expired entries with ZREMRANGEBYSCORE, counts active requests via ZCARD, and emits dynamic Retry-After headers when a tier cap is exceeded.',
  },
  {
    q: 'Why use HMAC peppers instead of raw bcrypt/argon2 for API keys?',
    a: 'API request verification must complete in sub-millisecond timeframes. Argon2id takes 15–50ms per check, which would bottleneck mock traffic. We use constant-time peppered HMAC-SHA256 with Redis L1 caching for hot-path lookups, and Argon2id for user passwords.',
  },
  {
    q: 'What is the 20% burst allowance in Pro workspaces?',
    a: 'Automated test suites (Playwright, Vitest, k6) often fire requests in sudden spikes. Pro workspaces have a 5,000 req/hr baseline with a 6,000-request burst ceiling to prevent false-positive test flakes while preserving strict sliding-window protection.',
  },
  {
    q: 'What happens if Redis encounters latency or downtime?',
    a: 'Throttlebox implements a fail-open resilience pattern in limiter.ts. If Redis is unreachable, the limiter logs an alert and lets mock traffic proceed with default headers so mock downtime never breaks your CI or local dev loop.',
  },
  {
    q: 'How does key rotation work without breaking active clients?',
    a: 'Throttlebox groups tokens into key families. Rotating a key mints a new sibling in the same family while the previous key enters a 24-hour sunset grace period, letting CI runners and services swap tokens with zero downtime.',
  },
  {
    q: 'Can Throttlebox be self-hosted in air-gapped VPCs?',
    a: 'Yes. Throttlebox ships as Docker images backed by PostgreSQL (TimescaleDB) and Redis 7. The full stack boots with docker compose up locally or in air-gapped Kubernetes clusters.',
  },
];

export function FaqAccordion() {
  const [openIndices, setOpenIndices] = useState<number[]>([0]);

  const toggle = (idx: number) => {
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
    );
  };

  return (
    <section id="faq" className="tb-section">
      <div className="tb-container">
        <Reveal>
          <div className="tb-section-header">
            <div>
              <div className="tb-eyebrow">
                <span className="tb-eyebrow-line" />
                <span>Architecture FAQ</span>
              </div>
              <h2 className="tb-h2">Technical details, answered</h2>
              <p className="tb-lead">
                How we handle sliding-window precision, key cryptography, and Redis failure
                isolation.
              </p>
            </div>
          </div>

          <div className="tb-faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openIndices.includes(idx);
              return (
                <div key={item.q} className={`tb-faq-item ${isOpen ? 'open' : ''}`}>
                  <button
                    type="button"
                    className="tb-faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => toggle(idx)}
                  >
                    <span>{item.q}</span>
                    <svg
                      className="tb-faq-chevron"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                  <div className="tb-faq-panel">
                    <div className="tb-faq-inner">
                      <p className="tb-faq-body">{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
