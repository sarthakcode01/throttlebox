'use client';

import { useState } from 'react';
import { Reveal } from './RevealSection';

const LATENCY_BUCKETS = [
  { label: '00:00', p50: 1.9, p95: 4.1, p99: 6.4 },
  { label: '00:05', p50: 2.1, p95: 4.4, p99: 7.2 },
  { label: '00:10', p50: 2.0, p95: 3.9, p99: 5.8 },
  { label: '00:15', p50: 2.4, p95: 5.2, p99: 9.1 },
  { label: '00:20', p50: 2.2, p95: 4.6, p99: 7.5 },
  { label: '00:25', p50: 1.8, p95: 3.7, p99: 5.4 },
];

const KEY_PARTS = [
  { id: 'prefix', text: 'tb_live_', label: 'Environment routing prefix (O(1) lookup)' },
  { id: 'kid', text: '9k2m4x81', label: 'Public Key ID (indexed in Postgres)' },
  { id: 'secret', text: '_7f8a92c1d4e0b3...', label: '256-bit CSPRNG secret (HMAC-peppered)' },
];

export function ArchitectureGrid() {
  const [windowOffset, setWindowOffset] = useState(55);
  const [activeKeyPart, setActiveKeyPart] = useState<string>('secret');
  const [hoveredBucket, setHoveredBucket] = useState<number>(3);
  const [syncSeq, setSyncSeq] = useState<number>(0);
  const [deterministicSeed, setDeterministicSeed] = useState<boolean>(true);

  const selectedKeyInfo =
    KEY_PARTS.find((p) => p.id === activeKeyPart)?.label ?? '256-bit CSPRNG secret (HMAC-peppered)';
  const bucket = LATENCY_BUCKETS[hoveredBucket] ?? { label: '00:15', p50: 2.4, p95: 5.2, p99: 9.1 };

  return (
    <section id="architecture" className="tb-section">
      <div className="tb-container">
        <Reveal>
          <div className="tb-section-header">
            <div>
              <div className="tb-eyebrow">
                <span className="tb-eyebrow-line" />
                <span>Engine Architecture</span>
              </div>
              <h2 className="tb-h2">Engineered for sub-millisecond verification</h2>
              <p className="tb-lead">
                Every subsystem is built to avoid database round-trips on the hot path while
                preserving cryptographic isolation and accurate telemetry.
              </p>
            </div>
          </div>

          <div className="tb-arch-grid">
            {/* 1. Atomic Lua Sliding Window */}
            <div className="tb-arch-card wide">
              <div>
                <h3 className="tb-arch-title">Atomic Redis Lua Sliding Window</h3>
                <p className="tb-arch-desc">
                  Fixed-window counters let bursts of 2&times; traffic slip across minute boundaries.
                  Scrub the window position below to see how Throttlebox&apos;s{' '}
                  <code>ZREMRANGEBYSCORE</code> + <code>ZCARD</code> script tracks the true rolling
                  count.
                </p>
              </div>

              <div className="tb-micro-box">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.72rem',
                    color: 'var(--tb-muted)',
                    marginBottom: '10px',
                  }}
                  className="tb-mono tb-tabular"
                >
                  <span>WINDOW POSITION: {windowOffset}%</span>
                  <span style={{ color: 'var(--tb-emerald)' }}>SLIDING CAP: 5/5 ENFORCED</span>
                </div>
                <div
                  style={{
                    position: 'relative',
                    height: '32px',
                    background: '#0d111a',
                    borderRadius: '6px',
                    border: '1px solid var(--tb-border)',
                    marginBottom: '10px',
                    overflow: 'hidden',
                  }}
                >
                  {/* Request spikes clustered around boundary */}
                  {[18, 34, 42, 48, 53, 61, 68, 82].map((pos, idx) => (
                    <span
                      key={idx}
                      style={{
                        position: 'absolute',
                        left: `${pos}%`,
                        top: '7px',
                        width: '4px',
                        height: '18px',
                        borderRadius: '2px',
                        background:
                          pos >= windowOffset - 35 && pos <= windowOffset
                            ? '#3ecf8e'
                            : '#2b3446',
                        transition: 'background 0.15s ease',
                      }}
                    />
                  ))}
                  {/* Sliding window frame */}
                  <div
                    style={{
                      position: 'absolute',
                      left: `${Math.max(0, windowOffset - 35)}%`,
                      width: '35%',
                      top: 0,
                      bottom: 0,
                      border: '1.5px solid #5b8cff',
                      background: 'rgba(91, 140, 255, 0.1)',
                      borderRadius: '4px',
                      transition: 'left 60ms linear',
                    }}
                  />
                </div>
                <input
                  type="range"
                  min={35}
                  max={98}
                  value={windowOffset}
                  onChange={(e) => setWindowOffset(Number(e.target.value))}
                  aria-label="Scrub sliding window position"
                  style={{ width: '100%', accentColor: 'var(--tb-accent)', cursor: 'pointer' }}
                />
              </div>
            </div>

            {/* 2. Cryptographic Key Isolation */}
            <div className="tb-arch-card wide">
              <div>
                <h3 className="tb-arch-title">Peppered HMAC Key Isolation</h3>
                <p className="tb-arch-desc">
                  API keys never touch disk in plaintext. Server-side HMAC-SHA256 peppers allow
                  constant-time sub-millisecond verification, while Argon2id protects dashboard
                  passwords.
                </p>
              </div>

              <div className="tb-micro-box">
                <div
                  className="tb-mono"
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '4px',
                    fontSize: '0.8rem',
                    marginBottom: '12px',
                  }}
                >
                  {KEY_PARTS.map((part) => (
                    <button
                      key={part.id}
                      type="button"
                      onClick={() => setActiveKeyPart(part.id)}
                      onMouseEnter={() => setActiveKeyPart(part.id)}
                      style={{
                        background:
                          activeKeyPart === part.id
                            ? 'rgba(91, 140, 255, 0.18)'
                            : 'var(--tb-surface)',
                        border: `1px solid ${
                          activeKeyPart === part.id ? 'var(--tb-accent)' : 'var(--tb-border)'
                        }`,
                        color: activeKeyPart === part.id ? '#fff' : 'var(--tb-muted)',
                        borderRadius: '5px',
                        padding: '5px 8px',
                        fontFamily: 'inherit',
                        fontSize: 'inherit',
                        cursor: 'pointer',
                      }}
                    >
                      {part.text}
                    </button>
                  ))}
                </div>
                <div className="tb-mono" style={{ fontSize: '0.75rem', color: 'var(--tb-emerald)' }}>
                  &rarr; {selectedKeyInfo}
                </div>
              </div>
            </div>

            {/* 3. Continuous Latency Aggregates */}
            <div className="tb-arch-card">
              <div>
                <h3 className="tb-arch-title">TimescaleDB Rollups</h3>
                <p className="tb-arch-desc">
                  Continuous aggregates materialize p50, p95, and p99 latency in real time without
                  scanning raw request logs.
                </p>
              </div>

              <div className="tb-micro-box">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-end',
                    gap: '8px',
                    height: '72px',
                    marginBottom: '10px',
                  }}
                >
                  {LATENCY_BUCKETS.map((b, i) => (
                    <button
                      key={b.label}
                      type="button"
                      onMouseEnter={() => setHoveredBucket(i)}
                      onClick={() => setHoveredBucket(i)}
                      aria-label={`Latency bucket ${b.label}: p99 ${b.p99}ms`}
                      style={{
                        flex: 1,
                        height: `${Math.round((b.p99 / 10) * 100)}%`,
                        background:
                          hoveredBucket === i ? 'var(--tb-accent)' : 'rgba(91, 140, 255, 0.28)',
                        border: 'none',
                        borderRadius: '4px 4px 2px 2px',
                        cursor: 'pointer',
                        transition: 'background 0.15s ease, height 0.2s ease',
                        padding: 0,
                      }}
                    />
                  ))}
                </div>
                <div
                  className="tb-mono tb-tabular"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.72rem',
                    color: 'var(--tb-muted)',
                  }}
                >
                  <span>{bucket.label}</span>
                  <span>
                    p50 <strong style={{ color: 'var(--tb-text)' }}>{bucket.p50}ms</strong> &bull;
                    p99 <strong style={{ color: 'var(--tb-emerald)' }}>{bucket.p99}ms</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* 4. Redis Pub/Sub Cache Sync */}
            <div className="tb-arch-card">
              <div>
                <h3 className="tb-arch-title">Zero-Downtime Cache Sync</h3>
                <p className="tb-arch-desc">
                  Revocations and tier upgrades publish to Redis Pub/Sub, invalidating L1 gateway
                  caches cluster-wide in under 10ms.
                </p>
              </div>

              <div className="tb-micro-box">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '10px',
                  }}
                >
                  <button
                    type="button"
                    className="tb-cli-copy"
                    onClick={() => setSyncSeq((s) => s + 1)}
                  >
                    Publish Revoke #{syncSeq + 1}
                  </button>
                  <span className="tb-mono tb-tabular" style={{ fontSize: '0.7rem', color: 'var(--tb-emerald)' }}>
                    {syncSeq > 0 ? 'SYNCED 4.2ms' : 'READY'}
                  </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                  {['GW-US', 'GW-EU', 'GW-AP'].map((node) => (
                    <div
                      key={`${node}-${syncSeq}`}
                      className={`tb-mono ${syncSeq > 0 ? 'tb-flash' : ''}`}
                      style={{
                        border: '1px solid var(--tb-border)',
                        borderRadius: '5px',
                        padding: '6px',
                        textAlign: 'center',
                        fontSize: '0.7rem',
                        color: 'var(--tb-muted)',
                      }}
                    >
                      {node}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 5. Zero-Eval AST Templating */}
            <div className="tb-arch-card">
              <div>
                <h3 className="tb-arch-title">Sandboxed Zero-Eval AST</h3>
                <p className="tb-arch-desc">
                  Templates compile via a strict AST backed by Faker.js and Handlebars loops—zero
                  arbitrary JS <code>eval()</code> in production.
                </p>
              </div>

              <div className="tb-micro-box">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '8px',
                  }}
                >
                  <span className="tb-mono" style={{ fontSize: '0.72rem', color: 'var(--tb-muted)' }}>
                    SEED MODE
                  </span>
                  <button
                    type="button"
                    className="tb-cli-copy"
                    onClick={() => setDeterministicSeed((v) => !v)}
                  >
                    {deterministicSeed ? 'Deterministic' : 'Ephemeral'}
                  </button>
                </div>
                <div className="tb-mono" style={{ fontSize: '0.74rem', color: 'var(--tb-emerald)' }}>
                  {deterministicSeed
                    ? 'seed("srv_store:v1") -> prod_87b2ca1e'
                    : 'seed(random()) -> prod_4f91e02b'}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
