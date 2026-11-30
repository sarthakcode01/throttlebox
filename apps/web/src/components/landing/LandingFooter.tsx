'use client';

import Link from 'next/link';
import { useState, type MouseEvent } from 'react';
import { Reveal } from './RevealSection';

export function LandingFooter() {
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const onMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpot({ x, y, active: true });
  };

  return (
    <>
      <section className="tb-section" style={{ borderBottom: 'none' }}>
        <div className="tb-container">
          <Reveal>
            <div
              className="tb-cta-box"
              onMouseMove={onMouseMove}
              onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
              style={{
                backgroundImage: spot.active
                  ? `radial-gradient(460px circle at ${spot.x}% ${spot.y}%, rgba(91, 140, 255, 0.12), transparent 65%)`
                  : undefined,
              }}
            >
              <div className="tb-cta-spotlight">
                <div className="tb-eyebrow" style={{ justifyContent: 'center' }}>
                  <span className="tb-eyebrow-line" />
                  <span>Ready in 30 Seconds</span>
                  <span className="tb-eyebrow-line" />
                </div>
                <h2 className="tb-h2" style={{ marginBottom: '12px' }}>
                  Ship resilient clients against real rate limits
                </h2>
                <p className="tb-lead" style={{ margin: '0 auto 28px', textAlign: 'center' }}>
                  Create a free workspace, mint a peppered API key, and point your integration
                  tests at Throttlebox right away.
                </p>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  <Link href="/login" className="tb-btn-primary">
                    Create Free Workspace &rarr;
                  </Link>
                  <Link href="/docs" className="tb-btn-secondary">
                    Explore OpenAPI Docs
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="tb-footer">
        <div className="tb-container">
          <div className="tb-footer-grid">
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '12px',
                }}
              >
                <span className="tb-brand-mark" aria-hidden="true">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#5b8cff"
                    strokeWidth="2.4"
                  >
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                  </svg>
                </span>
                <strong style={{ fontSize: '1.05rem', letterSpacing: '-0.02em' }}>
                  Throttlebox
                </strong>
              </div>
              <p className="tb-arch-desc" style={{ maxWidth: '320px' }}>
                Developer-first mock API platform with atomic Redis Lua sliding-window rate
                limiting, peppered key isolation, and TimescaleDB latency rollups.
              </p>
            </div>

            <div className="tb-footer-col">
              <h4>Product</h4>
              <ul>
                <li>
                  <a href="#comparison">Why Throttlebox</a>
                </li>
                <li>
                  <a href="#pipeline">Request Pipeline</a>
                </li>
                <li>
                  <a href="#templates">Template Explorer</a>
                </li>
                <li>
                  <a href="#pricing">Quotas &amp; Pricing</a>
                </li>
                <li>
                  <Link href="/dashboard">Dashboard</Link>
                </li>
              </ul>
            </div>

            <div className="tb-footer-col">
              <h4>Engine</h4>
              <ul>
                <li>
                  <a href="#architecture">Redis Lua ZSET</a>
                </li>
                <li>
                  <a href="#architecture">TimescaleDB Rollups</a>
                </li>
                <li>
                  <a href="#architecture">HMAC Key Peppering</a>
                </li>
                <li>
                  <Link href="/docs">OpenAPI 3.1 Specs</Link>
                </li>
                <li>
                  <a href="#faq">Failure Isolation</a>
                </li>
              </ul>
            </div>

            <div className="tb-footer-col">
              <h4>Security &amp; Access</h4>
              <ul>
                <li>
                  <Link href="/login">Sign In / Register</Link>
                </li>
                <li>
                  <a href="#faq">Argon2id Standards</a>
                </li>
                <li>
                  <a href="mailto:security@throttlebox.dev">Security Disclosures</a>
                </li>
                <li>
                  <a href="#pricing">Terms of Service</a>
                </li>
              </ul>
            </div>
          </div>

          <div className="tb-footer-bottom">
            <span>
              &copy; {new Date().getFullYear()} Throttlebox Engine. Node.js 22, Fastify, Next.js
              15, Redis 7 &amp; TimescaleDB.
            </span>
            <span className="tb-mono" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <span className="tb-pulse-dot" aria-hidden="true" />
              <span style={{ color: 'var(--tb-emerald)' }}>All Systems Operational</span>
              <span>&bull; v0.4.0</span>
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}
