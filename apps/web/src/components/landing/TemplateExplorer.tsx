'use client';

import { useState } from 'react';
import { Reveal } from './RevealSection';

type SyntaxTab = 'products' | 'users' | 'invoices';

const TEMPLATES: Record<SyntaxTab, { title: string; template: string }> = {
  products: {
    title: 'E-Commerce Catalog',
    template: `[
  "{{#repeat 2}}",
  {
    "id": "prod_{{faker.string.alphanumeric(8)}}",
    "name": "{{faker.commerce.productName()}}",
    "sku": "SKU-{{faker.string.numeric(6)}}",
    "price": {{faker.commerce.price({ min: 18, max: 240 })}},
    "inStock": {{faker.datatype.boolean(0.85)}},
    "inventory": {{faker.number.int({ min: 0, max: 350 })}}
  },
  "{{/repeat}}"
]`,
  },
  users: {
    title: 'User Profile & Roles',
    template: `{
  "userId": "usr_{{faker.string.uuid()}}",
  "name": "{{faker.person.fullName()}}",
  "email": "{{faker.internet.email()}}",
  "role": "{{faker.helpers.arrayElement(['admin', 'member'])}}",
  "tier": "{{faker.helpers.arrayElement(['free', 'pro'])}}",
  "verified": true
}`,
  },
  invoices: {
    title: 'Billing & Invoices',
    template: `{
  "invoiceId": "inv_{{faker.string.numeric(8)}}",
  "billingPeriod": "2026-11",
  "amountDueCents": 2900,
  "currency": "USD",
  "status": "paid",
  "quota": "5,000 req/hr (+20% burst)"
}`,
  },
};

const PRODUCT_POOL = [
  { name: 'Ergonomic Titanium Keyboard', sku: 'SKU-849102', price: 189.5, inv: 142 },
  { name: 'Artisanal Ceramic Mug', sku: 'SKU-312984', price: 28.0, inv: 88 },
  { name: 'Wireless Noise-Cancelling Buds', sku: 'SKU-765011', price: 129.99, inv: 19 },
  { name: 'Anodized Aluminum Monitor Stand', sku: 'SKU-504219', price: 94.0, inv: 64 },
];

const USER_POOL = [
  { name: 'Elena Rostova', email: 'elena@acme-cloud.io', role: 'admin', tier: 'pro' },
  { name: 'Marcus Vance', email: 'mvance@northstar.dev', role: 'member', tier: 'free' },
  { name: 'Sora Takahashi', email: 'sora@kestrel-ops.jp', role: 'admin', tier: 'pro' },
];

function buildOutput(tab: SyntaxTab, iteration: number): string {
  if (tab === 'products') {
    const a = PRODUCT_POOL[iteration % PRODUCT_POOL.length]!;
    const b = PRODUCT_POOL[(iteration + 1) % PRODUCT_POOL.length]!;
    return JSON.stringify(
      [
        {
          id: `prod_${(0x87b2ca1e + iteration * 971).toString(16).slice(0, 8)}`,
          name: a.name,
          sku: a.sku,
          price: a.price,
          inStock: true,
          inventory: a.inv,
        },
        {
          id: `prod_${(0x33c91d4a + iteration * 523).toString(16).slice(0, 8)}`,
          name: b.name,
          sku: b.sku,
          price: b.price,
          inStock: b.inv > 20,
          inventory: b.inv,
        },
      ],
      null,
      2,
    );
  }
  if (tab === 'users') {
    const u = USER_POOL[iteration % USER_POOL.length]!;
    return JSON.stringify(
      {
        userId: `usr_7d9e4a3b-28f1-4320-b891-${(628091 + iteration * 137).toString(16)}`,
        name: u.name,
        email: u.email,
        role: u.role,
        tier: u.tier,
        verified: true,
      },
      null,
      2,
    );
  }
  return JSON.stringify(
    {
      invoiceId: `inv_${93817204 + iteration * 119}`,
      billingPeriod: '2026-11',
      amountDueCents: 2900,
      currency: 'USD',
      status: 'paid',
      quota: '5,000 req/hr (+20% burst)',
    },
    null,
    2,
  );
}

export function TemplateExplorer() {
  const [activeTab, setActiveTab] = useState<SyntaxTab>('products');
  const [seedTick, setSeedTick] = useState(0);
  const [copied, setCopied] = useState(false);

  const output = buildOutput(activeTab, seedTick);

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(TEMPLATES[activeTab].template);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <section id="templates" className="tb-section">
      <div className="tb-container">
        <Reveal>
          <div className="tb-section-header">
            <div>
              <div className="tb-eyebrow">
                <span className="tb-eyebrow-line" />
                <span>Declarative Templating</span>
              </div>
              <h2 className="tb-h2">AST-compiled Faker templates in action</h2>
              <p className="tb-lead">
                Author lightweight JSON templates with Handlebars repeat blocks. Re-run the AST
                evaluator to preview deterministic or fresh mock responses.
              </p>
            </div>
          </div>

          <div className="tb-explorer">
            <div className="tb-explorer-bar">
              <div className="tb-explorer-tabs" role="tablist">
                {(['products', 'users', 'invoices'] as SyntaxTab[]).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab}
                    className={`tb-explorer-tab ${activeTab === tab ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    {TEMPLATES[tab].title}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '8px', padding: '8px 0' }}>
                <button
                  type="button"
                  className="tb-cli-copy"
                  onClick={() => setSeedTick((t) => t + 1)}
                >
                  Re-run AST
                </button>
                <button type="button" className="tb-cli-copy" onClick={handleCopy}>
                  {copied ? 'Copied' : 'Copy Template'}
                </button>
              </div>
            </div>

            <div className="tb-explorer-panes">
              <div className="tb-explorer-pane">
                <div className="tb-pane-head">
                  <span className="tb-pane-label">Template Definition</span>
                </div>
                <pre
                  className="tb-sim-output"
                  style={{
                    background: '#080b10',
                    border: '1px solid var(--tb-border)',
                    borderRadius: '8px',
                    maxHeight: '320px',
                  }}
                >
                  {TEMPLATES[activeTab].template}
                </pre>
              </div>

              <div className="tb-explorer-pane">
                <div className="tb-pane-head">
                  <span className="tb-pane-label">Compiled Output (200 OK)</span>
                  <span className="tb-mono tb-tabular" style={{ fontSize: '0.7rem', color: 'var(--tb-emerald)' }}>
                    seed #{seedTick + 1}
                  </span>
                </div>
                <pre
                  key={`${activeTab}-${seedTick}`}
                  className="tb-sim-output tb-flash"
                  style={{
                    background: '#080b10',
                    border: '1px solid var(--tb-border)',
                    borderRadius: '8px',
                    maxHeight: '320px',
                    color: '#86efac',
                  }}
                >
                  {output}
                </pre>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
