'use client';

import { useState } from 'react';

const STACK_NODES = [
  {
    id: 'redis',
    name: 'Redis 7 Lua',
    spec: 'EVALSHA ZSET • <0.4ms',
  },
  {
    id: 'timescale',
    name: 'TimescaleDB',
    spec: 'Continuous p95/p99 Rollups',
  },
  {
    id: 'crypto',
    name: 'HMAC + Argon2id',
    spec: 'Peppered Key Isolation',
  },
  {
    id: 'openapi',
    name: 'OpenAPI 3.1',
    spec: 'Stoplight + Zero-Eval AST',
  },
  {
    id: 'fastify',
    name: 'Fastify + Node 22',
    spec: 'Non-Blocking Pipeline',
  },
];

export function StackStrip() {
  const [activeId, setActiveId] = useState<string>('redis');

  return (
    <section className="tb-section-tight" aria-label="Core Infrastructure Stack">
      <div className="tb-container">
        <div className="tb-stack-grid">
          {STACK_NODES.map((node) => (
            <button
              key={node.id}
              type="button"
              className={`tb-stack-cell ${activeId === node.id ? 'active' : ''}`}
              onClick={() => setActiveId(node.id)}
              onMouseEnter={() => setActiveId(node.id)}
            >
              <div className="tb-stack-top">
                <span>{node.name}</span>
                <span className="tb-stack-signal" aria-hidden="true" />
              </div>
              <span className="tb-stack-sub">{node.spec}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
