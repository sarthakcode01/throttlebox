'use client';

import { useEffect, useState } from 'react';
import { Reveal } from './RevealSection';

const STAGES = [
  {
    num: '01',
    title: 'Define or Fork Service',
    desc: 'Pick a curated schema (E-Commerce, Auth, Billing) or import an OpenAPI 3.1 spec with declarative Faker AST templates.',
    wireLabel: 'SCHEMA AST COMPILED',
    wireCmd: 'POST /v1/services/srv_store/routes -> 201 Created (seed=hash("srv_store:v1"))',
  },
  {
    num: '02',
    title: 'Mint Peppered Key',
    desc: 'Issue workspace keys with 256-bit CSPRNG entropy, scoped permissions, and server-side HMAC-SHA256 peppering.',
    wireLabel: 'KEY HASHED & CACHED',
    wireCmd: 'tb_live_9a2f... -> hmac_sha256(pepper, secret) -> L1 Redis TTL 300s',
  },
  {
    num: '03',
    title: 'Enforce Lua Window',
    desc: 'Every request runs an atomic Redis Lua ZSET script, returning RFC 6585 X-RateLimit-* and Retry-After headers.',
    wireLabel: 'ATOMIC ZSET CHECK',
    wireCmd: 'EVALSHA <sha> 1 rl:srv_store:key_9a2f 3600000 100 -> allowed=true remaining=99',
  },
  {
    num: '04',
    title: 'Aggregate Telemetry',
    desc: 'Latency and status codes stream asynchronously into TimescaleDB hypertables for continuous p50/p95/p99 rollups.',
    wireLabel: 'HYPERTABLE INGEST',
    wireCmd: 'SELECT percentile_cont(0.99) WITHIN GROUP (ORDER BY duration_ms) -> 4.82ms',
  },
];

export function PipelineFlow() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % STAGES.length);
    }, 3800);
    return () => clearInterval(id);
  }, [paused]);

  const current = STAGES[activeIdx] ?? STAGES[0]!;

  return (
    <section id="pipeline" className="tb-section">
      <div className="tb-container">
        <Reveal>
          <div className="tb-section-header">
            <div>
              <div className="tb-eyebrow">
                <span className="tb-eyebrow-line" />
                <span>Request Lifecycle</span>
              </div>
              <h2 className="tb-h2">From zero to throttled mock in four stages</h2>
              <p className="tb-lead">
                Click any stage to inspect the exact wire operation executed on the hot path.
              </p>
            </div>
          </div>

          <div
            className="tb-pipeline-track"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {STAGES.map((stage, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={stage.num}
                  type="button"
                  className={`tb-stage-card ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    setActiveIdx(idx);
                    setPaused(true);
                  }}
                >
                  <div className="tb-stage-num">
                    <span>STAGE {stage.num}</span>
                    {isActive && <span className="tb-pulse-dot" aria-hidden="true" />}
                  </div>
                  <h3 className="tb-stage-title">{stage.title}</h3>
                  <p className="tb-stage-desc">{stage.desc}</p>
                </button>
              );
            })}
          </div>

          <div className="tb-wire-panel" aria-live="polite">
            <span
              className="tb-mono"
              style={{ fontSize: '0.72rem', color: 'var(--tb-accent)', fontWeight: 600 }}
            >
              {current.wireLabel}
            </span>
            <code key={current.num} className="tb-wire-code">
              {current.wireCmd}
            </code>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
