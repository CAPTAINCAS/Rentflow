import Link from "next/link";
import Image from "next/image";

export default function Home() {
  return (
    <main className="landing-premium" role="main">
      {/* Photographic background */}
      <div className="landing-bg" aria-hidden="true">
        <Image
          src="/images/rentflow-apartments.svg"
          alt="Modern Nairobi apartment building with balconies at dusk"
          className="landing-bg-image"
          fill
          priority
          sizes="100vw"
        />
        <div className="landing-bg-overlay" />
        <div className="landing-bg-gradient" />
      </div>

      {/* Navigation */}
      <header className="landing-nav" role="banner">
        <div className="landing-nav-inner">
          <Link href="/" className="brand brand-landing" aria-label="RentFlow home">
            <svg viewBox="0 0 38 38" aria-hidden="true">
              <path d="M4 17 19 6l15 11M9 16v17h20V16M14 22h10M14 27h8M25 30l2 3 2-3" />
            </svg>
            <span>rent<span>flow</span></span>
          </Link>

          <nav className="landing-nav-links" aria-label="Primary navigation">
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
          </nav>

          <div className="landing-nav-actions">
            <Link className="button button-outline button-landing" href="/login">Sign in</Link>
            <Link className="button button-primary button-landing" href="/register">Get started</Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="landing-hero" aria-labelledby="hero-title">
        <div className="landing-hero-inner">
          <div className="landing-hero-copy">
            <p className="landing-eyebrow">PROPERTY OPERATIONS · KENYA</p>
            <h1 id="hero-title" className="landing-hero-title">Every rent entry, in its right place.</h1>
            <p className="landing-hero-sub">RentFlow keeps property, tenant, lease, payment and maintenance records clear, accurate and easy to act on — for landlords, agents and tenants.</p>
            <div className="landing-hero-actions">
              <Link className="button button-primary button-hero" href="/register">Get started free</Link>
              <Link className="button button-outline button-hero" href="/login">Sign in</Link>
            </div>
            <div className="landing-hero-trust" aria-label="Trusted by property professionals">
              <span className="landing-trust-label">Trusted by property professionals across Kenya</span>
              <div className="landing-trust-indicators" aria-hidden="true">
                <span className="trust-dot" />
                <span className="trust-dot" />
                <span className="trust-dot" />
                <span className="trust-dot" />
                <span className="trust-dot" />
              </div>
            </div>
          </div>

          <div className="landing-hero-visual" aria-hidden="true">
            <div className="landing-hero-card landing-hero-card-1">
              <div className="landing-hero-card-bar" />
              <div className="landing-hero-card-body">
                <span className="landing-hero-card-label">Occupancy</span>
                <span className="landing-hero-card-value">87%</span>
              </div>
            </div>
            <div className="landing-hero-card landing-hero-card-2">
              <div className="landing-hero-card-bar" />
              <div className="landing-hero-card-body">
                <span className="landing-hero-card-label">Collected</span>
                <span className="landing-hero-card-value">KES 1.2M</span>
              </div>
            </div>
            <div className="landing-hero-card landing-hero-card-3">
              <div className="landing-hero-card-bar" />
              <div className="landing-hero-card-body">
                <span className="landing-hero-card-label">Units</span>
                <span className="landing-hero-card-value">2,840+</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="landing-section" aria-labelledby="features-title">
        <div className="landing-section-header">
          <p className="landing-section-eyebrow">FEATURES</p>
          <h2 id="features-title" className="landing-section-title">Everything you need to run rentals</h2>
          <p className="landing-section-sub">One platform for properties, tenants, leases, invoices, payments and maintenance.</p>
        </div>
        <div className="landing-grid">
          <article className="landing-card">
            <div className="landing-card-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>
            <h3>Property management</h3>
            <p>Track properties and units, occupancy and status in one place. Multi-building portfolios with unit-level detail.</p>
          </article>
          <article className="landing-card">
            <div className="landing-card-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <h3>Tenant management</h3>
            <p>Keep tenant records, leases and contact details organised. Role-based access for tenants to view their own data.</p>
          </article>
          <article className="landing-card">
            <div className="landing-card-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <line x1="12" y1="1" x2="12" y2="23" />
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </div>
            <h3>Rent tracking</h3>
            <p>Generate invoices, record payments and monitor arrears. M-Pesa integration with automatic reconciliation.</p>
          </article>
          <article className="landing-card">
            <div className="landing-card-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
              </svg>
            </div>
            <h3>Maintenance</h3>
            <p>Submit, track and resolve maintenance requests with comments and images. Tenant self-service with photo uploads.</p>
          </article>
          <article className="landing-card">
            <div className="landing-card-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="M6 8h12" />
                <path d="M10 12h8" />
                <path d="M10 16h8" />
              </svg>
            </div>
            <h3>Lease management</h3>
            <p>Create and manage leases with automated rent escalation, renewal reminders and document storage.</p>
          </article>
          <article className="landing-card">
            <div className="landing-card-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
                <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
                <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
              </svg>
            </div>
            <h3>Reports & insights</h3>
            <p>Occupancy trends, revenue forecasts, arrears aging and maintenance analytics. Export to CSV or PDF.</p>
          </article>
        </div>
      </section>

      {/* How it Works Section */}
      <section id="how" className="landing-section landing-section-alt" aria-labelledby="how-title">
        <div className="landing-section-header">
          <p className="landing-section-eyebrow">HOW IT WORKS</p>
          <h2 id="how-title" className="landing-section-title">Simple steps from setup to collection</h2>
          <p className="landing-section-sub">Get running in minutes, not days. No complex configuration required.</p>
        </div>
        <ol className="landing-steps">
          <li className="landing-step">
            <span className="landing-step-number" aria-hidden="true">01</span>
            <div className="landing-step-content">
              <h3>Add properties and units</h3>
              <p>Set up your portfolio with buildings, units, rent amounts and occupancy status. Bulk import supported.</p>
            </div>
          </li>
          <li className="landing-step">
            <span className="landing-step-number" aria-hidden="true">02</span>
            <div className="landing-step-content">
              <h3>Add tenants and leases</h3>
              <p>Link tenants to units, set lease terms, rent escalation rules and payment schedules. Tenant portal access included.</p>
            </div>
          </li>
          <li className="landing-step">
            <span className="landing-step-number" aria-hidden="true">03</span>
            <div className="landing-step-content">
              <h3>Track rent and payments</h3>
              <p>Invoices generate automatically. Record payments manually or via M-Pesa. Arrears flagged instantly.</p>
            </div>
          </li>
          <li className="landing-step">
            <span className="landing-step-number" aria-hidden="true">04</span>
            <div className="landing-step-content">
              <h3>Handle maintenance</h3>
              <p>Tenants submit requests with photos. Assign to vendors, track progress and close with resolution notes.</p>
            </div>
          </li>
        </ol>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="landing-section" aria-labelledby="pricing-title">
        <div className="landing-section-header">
          <p className="landing-section-eyebrow">PRICING</p>
          <h2 id="pricing-title" className="landing-section-title">Subscription plans</h2>
          <p className="landing-section-sub">Plans are configured per account. Contact your administrator for plan details.</p>
        </div>
        <div className="landing-pricing">
          <div className="landing-pricing-card">
            <h3>Starter</h3>
            <p className="landing-pricing-desc">For individual landlords with up to 20 units.</p>
            <ul className="landing-pricing-features">
              <li>Property & unit management</li>
              <li>Tenant & lease tracking</li>
              <li>Rent invoicing & payments</li>
              <li>Maintenance requests</li>
              <li>Basic reports</li>
            </ul>
          </div>
          <div className="landing-pricing-card landing-pricing-card-featured">
            <h3>Professional</h3>
            <p className="landing-pricing-desc">For agencies and landlords with 20–200 units.</p>
            <ul className="landing-pricing-features">
              <li>Everything in Starter</li>
              <li>Multi-account management</li>
              <li>M-Pesa auto-reconciliation</li>
              <li>Advanced analytics</li>
              <li>Custom branding</li>
              <li>API access</li>
            </ul>
          </div>
          <div className="landing-pricing-card">
            <h3>Enterprise</h3>
            <p className="landing-pricing-desc">For large portfolios and property management firms.</p>
            <ul className="landing-pricing-features">
              <li>Everything in Professional</li>
              <li>Unlimited units & accounts</li>
              <li>Dedicated support</li>
              <li>Custom integrations</li>
              <li>SLA guarantee</li>
              <li>On-premise option</li>
            </ul>
          </div>
        </div>
        <p className="landing-pricing-note muted">Pricing is managed per account and plan. No fixed public prices are advertised. Contact sales for a custom quote.</p>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="landing-section landing-section-alt" aria-labelledby="faq-title">
        <div className="landing-section-header">
          <p className="landing-section-eyebrow">FAQ</p>
          <h2 id="faq-title" className="landing-section-title">Frequently asked questions</h2>
        </div>
        <div className="landing-faq">
          <details className="landing-faq-item">
            <summary>Who can use RentFlow?</summary>
            <p>Landlords, agents and tenants, each with role-specific access. Landlords manage properties, agents manage assigned portfolios, tenants view their lease and submit requests.</p>
          </details>
          <details className="landing-faq-item">
            <summary>Is my data isolated per account?</summary>
            <p>Yes. All records are scoped to your account. Multi-account users (agents) see only their assigned accounts. Row-level security enforced at the database level.</p>
          </details>
          <details className="landing-faq-item">
            <summary>Can tenants submit maintenance requests?</summary>
            <p>Yes, tenants can submit requests with optional images via their portal. Requests route to the assigned property manager or landlord for action.</p>
          </details>
          <details className="landing-faq-item">
            <summary>How does M-Pesa integration work?</summary>
            <p>Tenants pay via STK Push or Paybill. Payments are automatically matched to invoices using reference numbers. Failed payments are flagged for follow-up.</p>
          </details>
          <details className="landing-faq-item">
            <summary>Can I import existing data?</summary>
            <p>Yes. CSV import for properties, units, tenants and leases. Historical payment records can be imported for arrears tracking.</p>
          </details>
          <details className="landing-faq-item">
            <summary>What support is available?</summary>
            <p>Email support for all plans. Professional and Enterprise plans include priority support and dedicated account management.</p>
          </details>
        </div>
      </section>

      {/* CTA Section */}
      <section className="landing-cta" aria-labelledby="cta-title">
        <div className="landing-cta-inner">
          <h2 id="cta-title" className="landing-cta-title">Ready to simplify your property operations?</h2>
          <p className="landing-cta-sub">Join thousands of Kenyan property professionals who trust RentFlow.</p>
          <div className="landing-cta-actions">
            <Link className="button button-primary button-cta" href="/register">Create your account</Link>
            <Link className="button button-outline button-cta" href="/login">Sign in to existing account</Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer" role="contentinfo">
        <div className="landing-footer-inner">
          <div className="landing-footer-brand">
            <Link href="/" className="brand brand-footer" aria-label="RentFlow home">
              <svg viewBox="0 0 38 38" aria-hidden="true">
                <path d="M4 17 19 6l15 11M9 16v17h20V16M14 22h10M14 27h8M25 30l2 3 2-3" />
              </svg>
              <span>rent<span>flow</span></span>
            </Link>
            <p className="landing-footer-tagline">Property operations, kept clear.</p>
          </div>
          <nav className="landing-footer-links" aria-label="Footer navigation">
            <div className="landing-footer-column">
              <h4>Product</h4>
              <a href="#features">Features</a>
              <a href="#pricing">Pricing</a>
              <a href="#faq">FAQ</a>
            </div>
            <div className="landing-footer-column">
              <h4>Company</h4>
              <a href="#">About</a>
              <a href="#">Blog</a>
              <a href="#">Careers</a>
            </div>
            <div className="landing-footer-column">
              <h4>Legal</h4>
              <a href="#">Privacy</a>
              <a href="#">Terms</a>
              <a href="#">Security</a>
            </div>
            <div className="landing-footer-column">
              <h4>Support</h4>
              <a href="#">Help Center</a>
              <a href="#">Contact</a>
              <a href="#">Status</a>
            </div>
          </nav>
          <div className="landing-footer-bottom">
            <p className="muted">© 2025 RentFlow. All rights reserved.</p>
            <div className="landing-footer-social" aria-label="Social links">
              <a href="#" aria-label="Twitter"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 9.724h-3.304l-7.124-8.177-8.2 9.28H2.494l8.318-9.4-7.124-8.176h3.308l7.227 8.26-8.502-9.724h3.304l7.124 8.177 8.2-9.28h3.308z"/></svg></a>
              <a href="#" aria-label="LinkedIn"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg></a>
              <a href="#" aria-label="GitHub"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg></a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
