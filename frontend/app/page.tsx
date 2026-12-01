import Link from "next/link";

export default function Home() {
  return (
    <div className="rf-home">
      <nav className="rf-nav">
        <div className="rf-container rf-nav-inner">
          <Link href="/" className="rf-brand">RentFlow</Link>
          <div className="rf-nav-links">
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
          </div>
          <div className="rf-nav-actions">
            <Link href="/login" className="rf-btn rf-btn-ghost">Sign in</Link>
            <Link href="/register" className="rf-btn rf-btn-primary">Get started</Link>
          </div>
        </div>
      </nav>

      <section className="rf-hero">
        <div className="rf-hero-bg" style={{ backgroundImage: "url(/images/rentflow-bg.png)" }} />
        <div className="rf-hero-overlay" />
        <div className="rf-container rf-hero-inner">
          <p className="rf-eyebrow">PROPERTY MANAGEMENT MADE SIMPLE</p>
          <h1 className="rf-hero-title">Manage properties.<br />Collect rent.<br />Stay in control.</h1>
          <p className="rf-hero-desc">A smarter way to manage properties, tenants, leases, payments and maintenance—all in one platform.</p>
          <div className="rf-hero-actions">
            <Link href="/register" className="rf-btn rf-btn-primary">Get started free</Link>
            <a href="#features" className="rf-btn rf-btn-outline">Explore features</a>
          </div>
        </div>
      </section>

      <section id="features" className="rf-section">
        <div className="rf-container">
          <h2 className="rf-section-title">Everything you need to manage rentals</h2>
          <p className="rf-section-sub">From tenant records to rent collection, keep your property operations organised.</p>
          <div className="rf-grid rf-grid-3">
            {[
              ["Property management", "Manage properties, units, occupancy and property information in one place.", "M3 21V7l9-4 9 4v14M9 21V11h6v10"],
              ["Tenant management", "Keep tenant records, contacts, lease details and tenant access organised.", "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"],
              ["Rent tracking", "Track invoices, payments, balances and rent collection.", "M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"],
              ["M-Pesa payments", "Simplify payment tracking with M-Pesa payment support.", "M2 10h20M2 14h20M6 6h.01M6 18h.01"],
              ["Maintenance management", "Receive maintenance requests, track progress and manage resolutions.", "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"],
              ["Reports and insights", "Monitor occupancy, rent performance and outstanding balances.", "M3 3v18h18M7 16l4-4 4 4 6-6"],
            ].map(([t, d, path]) => (
              <div key={t} className="rf-card rf-feature-card">
                <div className="rf-icon-wrap">
                  <svg viewBox="0 0 24 24" className="rf-icon-svg" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>
                </div>
                <h3 className="rf-card-title">{t}</h3>
                <p className="rf-card-desc">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="rf-section rf-section-alt">
        <div className="rf-container">
          <h2 className="rf-section-title">Get started in four simple steps</h2>
          <div className="rf-grid rf-grid-4">
            {[
              ["01", "Add your properties", "Create your properties and units, then organise your portfolio."],
              ["02", "Add tenants", "Assign tenants to units and manage their lease information."],
              ["03", "Track payments", "Monitor rent, payments and outstanding balances."],
              ["04", "Manage requests", "Handle maintenance requests and keep everything organised."],
            ].map(([n, t, d]) => (
              <div key={n} className="rf-step">
                <span className="rf-step-num">{n}</span>
                <h3 className="rf-card-title">{t}</h3>
                <p className="rf-card-desc">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="rf-section">
        <div className="rf-container">
          <h2 className="rf-section-title">Plans built for your portfolio</h2>
          <p className="rf-section-sub">Flexible property management for landlords, agents and growing property businesses.</p>
          <div className="rf-grid rf-grid-3">
            {[
              ["STARTER", "For landlords managing a small portfolio.", ["Property and unit management", "Tenant records", "Rent tracking", "Maintenance requests", "Basic reporting"]],
              ["PROFESSIONAL", "For growing property management operations.", ["Everything in Starter", "Multi-property management", "Advanced reporting", "Payment tracking", "Management tools"]],
              ["ENTERPRISE", "For large property portfolios.", ["Portfolio-wide management", "Advanced access controls", "Custom integrations", "Expanded reporting", "Enterprise support"]],
            ].map(([name, desc, feats]) => (
              <div key={name as string} className="rf-card">
                <h3 className="rf-plan-name">{name as string}</h3>
                <p className="rf-card-desc">{desc as string}</p>
                <ul className="rf-list">
                  {(feats as string[]).map((f) => <li key={f}>{f}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="rf-section rf-section-alt">
        <div className="rf-container">
          <h2 className="rf-section-title">Frequently asked questions</h2>
          <div className="rf-faq">
            {[
              ["What is RentFlow?", "RentFlow is a property management platform for landlords, agents and tenants."],
              ["Who can use RentFlow?", "Landlords, property managers, agents and tenants can use RentFlow."],
              ["Can I manage multiple properties?", "Yes, you can manage multiple properties and units in one account."],
              ["Can I track tenant rent payments?", "Yes, RentFlow tracks invoices, payments and outstanding balances."],
              ["Can tenants submit maintenance requests?", "Yes, tenants can submit and track maintenance requests."],
              ["Is RentFlow accessible on mobile?", "Yes, RentFlow works on mobile browsers."],
            ].map(([q, a]) => (
              <details key={q} className="rf-faq-item">
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="rf-cta">
        <div className="rf-container">
          <h2 className="rf-cta-title">Take control of your property operations.</h2>
          <p className="rf-cta-desc">Simplify management, stay organised and keep your rental business moving.</p>
          <Link href="/register" className="rf-btn rf-btn-primary">Get started with RentFlow</Link>
        </div>
      </section>

      <footer className="rf-footer">
        <div className="rf-container rf-footer-inner">
          <div>
            <div className="rf-brand">RentFlow</div>
            <p className="rf-footer-desc">Property management made simpler.</p>
          </div>
          <div className="rf-footer-cols">
            <div>
              <h4>PRODUCT</h4>
              <a href="#features">Features</a>
              <a href="#pricing">Pricing</a>
              <a href="#faq">FAQ</a>
            </div>
            <div>
              <h4>ACCOUNT</h4>
              <Link href="/login">Sign in</Link>
              <Link href="/register">Create account</Link>
            </div>
          </div>
        </div>
        <div className="rf-container">
          <p className="rf-copyright">© 2026 RentFlow. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
