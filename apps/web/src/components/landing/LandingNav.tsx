'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const NAV_LINKS = [
  { href: '#comparison', label: 'Why Throttlebox' },
  { href: '#pipeline', label: 'Pipeline' },
  { href: '#architecture', label: 'Architecture' },
  { href: '#templates', label: 'Templates' },
  { href: '#pricing', label: 'Quotas' },
  { href: '#faq', label: 'FAQ' },
];

export function LandingNav() {
  const [scrollPct, setScrollPct] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      if (total <= 0) {
        setScrollPct(0);
        return;
      }
      setScrollPct(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="tb-nav">
      <div className="tb-nav-inner">
        <Link href="/" className="tb-brand">
          <span className="tb-brand-mark" aria-hidden="true">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#5b8cff"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
          </span>
          <span>Throttlebox</span>
          <span className="tb-version-tag">v0.4.0</span>
        </Link>

        <nav className="tb-nav-links" aria-label="Main Navigation">
          {NAV_LINKS.map((item) => (
            <a key={item.href} href={item.href} className="tb-nav-link">
              {item.label}
            </a>
          ))}
          <Link href="/docs" className="tb-nav-link">
            Docs
          </Link>
        </nav>

        <div className="tb-nav-actions">
          <Link href="/login" className="tb-btn-secondary tb-btn-sm">
            Sign In
          </Link>
          <Link href="/login" className="tb-btn-primary tb-btn-sm">
            Start Free
          </Link>
        </div>

        <button
          type="button"
          className="tb-mobile-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            {mobileOpen ? (
              <>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </>
            ) : (
              <>
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </>
            )}
          </svg>
        </button>
      </div>

      <div className={`tb-mobile-drawer ${mobileOpen ? 'open' : ''}`}>
        {NAV_LINKS.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="tb-nav-link"
            onClick={() => setMobileOpen(false)}
          >
            {item.label}
          </a>
        ))}
        <Link href="/docs" className="tb-nav-link" onClick={() => setMobileOpen(false)}>
          OpenAPI Docs
        </Link>
        <div style={{ display: 'flex', gap: '10px', paddingTop: '8px' }}>
          <Link href="/login" className="tb-btn-secondary tb-btn-sm" style={{ flex: 1 }}>
            Sign In
          </Link>
          <Link href="/login" className="tb-btn-primary tb-btn-sm" style={{ flex: 1 }}>
            Start Free
          </Link>
        </div>
      </div>

      <div className="tb-nav-progress" style={{ width: `${scrollPct}%` }} aria-hidden="true" />
    </header>
  );
}
