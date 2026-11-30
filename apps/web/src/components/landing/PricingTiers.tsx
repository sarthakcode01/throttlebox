'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Reveal } from './RevealSection';

export function PricingTiers() {
  const [reqPerHour, setReqPerHour] = useState(1800);

  const recommendedTier =
    reqPerHour <= 100 ? 'free' : reqPerHour <= 6000 ? 'pro' : 'enterprise';

  const burstAllowance = Math.round(reqPerHour * 1.2);

  return (
    <section id="pricing" className="tb-section">
      <div className="tb-container">
        <Reveal>
          <div className="tb-section-header">
            <div>
              <div className="tb-eyebrow">
                <span className="tb-eyebrow-line" />
                <span>Workspace Tiers &amp; Quotas</span>
              </div>
              <h2 className="tb-h2">Predictable sliding-window quotas</h2>
              <p className="tb-lead">
                Estimate your CI or local test suite throughput to see which workspace tier fits
                with +20% burst protection.
              </p>
            </div>
          </div>

          {/* Interactive Throughput Estimator */}
          <div className="tb-estimator">
            <div>
              <div className="tb-mono" style={{ fontSize: '0.72rem', color: 'var(--tb-muted)' }}>
                ESTIMATED PEAK WORKSPACE TRAFFIC
              </div>
              <div className="tb-tabular" style={{ fontSize: '1.35rem', fontWeight: 700, marginTop: '4px' }}>
                {reqPerHour.toLocaleString()} req/hr{' '}
                <span style={{ fontSize: '0.88rem', fontWeight: 500, color: 'var(--tb-emerald)' }}>
                  (burst ceiling {burstAllowance.toLocaleString()} req/hr)
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <input
                type="range"
                className="tb-range"
                min={50}
                max={8000}
                step={50}
                value={reqPerHour}
                onChange={(e) => setReqPerHour(Number(e.target.value))}
                aria-label="Estimated requests per hour"
              />
              <span className="tb-version-tag" style={{ color: 'var(--tb-accent)' }}>
                Recommended: {recommendedTier.toUpperCase()}
              </span>
            </div>
          </div>

          <div className="tb-pricing-grid">
            <div className={`tb-tier-card ${recommendedTier === 'free' ? 'recommended' : ''}`}>
              <h3 className="tb-tier-name">
                <span>Free Workspace</span>
                {recommendedTier === 'free' && <span className="tb-version-tag">Fit</span>}
              </h3>
              <div className="tb-tier-price">
                $0 <span>/ month</span>
              </div>
              <p className="tb-arch-desc">
                For individual developers, local prototypes, and initial integration tests.
              </p>
              <ul className="tb-tier-list">
                <li>
                  <span style={{ color: 'var(--tb-accent)' }}>&#10003;</span>
                  <span>
                    <strong style={{ color: 'var(--tb-text)' }}>100 req/hr</strong> sliding window
                  </span>
                </li>
                <li>
                  <span style={{ color: 'var(--tb-accent)' }}>&#10003;</span>
                  <span>1 active workspace &amp; 3 API keys</span>
                </li>
                <li>
                  <span style={{ color: 'var(--tb-accent)' }}>&#10003;</span>
                  <span>Standard X-RateLimit-* &amp; 429 headers</span>
                </li>
                <li>
                  <span style={{ color: 'var(--tb-accent)' }}>&#10003;</span>
                  <span>24-hour TimescaleDB retention</span>
                </li>
              </ul>
              <Link href="/login" className="tb-btn-secondary" style={{ width: '100%' }}>
                Get Started Free
              </Link>
            </div>

            <div className={`tb-tier-card ${recommendedTier === 'pro' ? 'recommended' : ''}`}>
              <h3 className="tb-tier-name">
                <span style={{ color: 'var(--tb-accent)' }}>Pro Workspace</span>
                {recommendedTier === 'pro' && <span className="tb-version-tag">Best Fit</span>}
              </h3>
              <div className="tb-tier-price">
                $29 <span>/ month</span>
              </div>
              <p className="tb-arch-desc">
                For engineering teams and CI/CD pipelines running parallel test suites.
              </p>
              <ul className="tb-tier-list">
                <li>
                  <span style={{ color: 'var(--tb-emerald)' }}>&#10003;</span>
                  <span>
                    <strong style={{ color: 'var(--tb-text)' }}>5,000 req/hr</strong> +20% burst
                    (6,000)
                  </span>
                </li>
                <li>
                  <span style={{ color: 'var(--tb-emerald)' }}>&#10003;</span>
                  <span>Unlimited API keys &amp; 24h key-family rotation</span>
                </li>
                <li>
                  <span style={{ color: 'var(--tb-emerald)' }}>&#10003;</span>
                  <span>p50, p95, p99 continuous latency analytics</span>
                </li>
                <li>
                  <span style={{ color: 'var(--tb-emerald)' }}>&#10003;</span>
                  <span>Chaos injection (jitter, latency, 503 drops)</span>
                </li>
              </ul>
              <Link href="/login" className="tb-btn-primary" style={{ width: '100%' }}>
                Upgrade to Pro
              </Link>
            </div>

            <div
              className={`tb-tier-card ${recommendedTier === 'enterprise' ? 'recommended' : ''}`}
            >
              <h3 className="tb-tier-name">
                <span>Enterprise</span>
                {recommendedTier === 'enterprise' && <span className="tb-version-tag">Fit</span>}
              </h3>
              <div className="tb-tier-price">
                Custom <span>/ dedicated</span>
              </div>
              <p className="tb-arch-desc">
                For regulated teams running self-hosted multi-tenant mock clusters in VPCs.
              </p>
              <ul className="tb-tier-list">
                <li>
                  <span style={{ color: 'var(--tb-accent)' }}>&#10003;</span>
                  <span>Custom sliding-window caps &amp; retention</span>
                </li>
                <li>
                  <span style={{ color: 'var(--tb-accent)' }}>&#10003;</span>
                  <span>Air-gapped Docker / Kubernetes deployment</span>
                </li>
                <li>
                  <span style={{ color: 'var(--tb-accent)' }}>&#10003;</span>
                  <span>Dedicated Redis 7 &amp; TimescaleDB cluster</span>
                </li>
                <li>
                  <span style={{ color: 'var(--tb-accent)' }}>&#10003;</span>
                  <span>99.99% SLA &amp; dedicated engineering channel</span>
                </li>
              </ul>
              <a
                href="mailto:support@throttlebox.dev"
                className="tb-btn-secondary"
                style={{ width: '100%' }}
              >
                Contact Sales
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
