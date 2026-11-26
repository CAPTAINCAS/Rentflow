"use client";
import { useQuery } from "@tanstack/react-query";
import { api, asRecord } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { Loading, ErrorState } from "@/components/ui";
import Link from "next/link";

export default function PlatformPage() {
  const q = useQuery({ queryKey: ["platform-overview"], queryFn: () => api<unknown>("/platform/overview") });
  if (q.isPending) return <main className="main-content"><Loading label="Loading platform overview" /></main>;
  if (q.isError) return <main className="main-content"><ErrorState message="Could not load platform overview" onRetry={() => q.refetch()} /></main>;
  const data = asRecord(q.data);
  const subs = asRecord(data?.subscriptions);
  return (
    <main className="main-content">
      <div className="page-header"><h1>Platform overview</h1><p>RentFlow by TechNova — super admin</p></div>
      <div className="summary-band">
        <div className="metric"><span className="metric-label">Accounts</span><span className="metric-value">{String(data?.total_accounts ?? 0)}</span></div>
        <div className="metric"><span className="metric-label">Properties</span><span className="metric-value">{String(data?.total_properties ?? 0)}</span></div>
        <div className="metric"><span className="metric-label">Units</span><span className="metric-value">{String(data?.total_units ?? 0)}</span></div>
        <div className="metric"><span className="metric-label">Tenants</span><span className="metric-value">{String(data?.total_tenants ?? 0)}</span></div>
      </div>
      <div className="content-grid">
        <div>
          <section className="panel"><div className="panel-head"><h2>Subscription status</h2></div>
            <div className="summary-band" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))" }}>
              <div className="metric"><span className="metric-label">Active</span><span className="metric-value">{String(subs?.active ?? 0)}</span></div>
              <div className="metric"><span className="metric-label">Trialing</span><span className="metric-value">{String(subs?.trialing ?? 0)}</span></div>
              <div className="metric"><span className="metric-label">Past due</span><span className="metric-value">{String(subs?.past_due ?? 0)}</span></div>
              <div className="metric"><span className="metric-label">Suspended</span><span className="metric-value">{String(subs?.suspended ?? 0)}</span></div>
              <div className="metric"><span className="metric-label">Cancelled</span><span className="metric-value">{String(subs?.cancelled ?? 0)}</span></div>
            </div>
          </section>
        </div>
        <div>
          <section className="panel"><div className="panel-head"><h2>Subscription revenue</h2></div>
            <div className="metric" style={{ gridColumn: "1 / -1" }}><span className="metric-label">Total revenue</span><span className="metric-value">{formatMoney(data?.subscription_revenue)}</span></div>
          </section>
        </div>
      </div>
      <div className="quick-links" style={{ marginTop: 24 }}>
        {[
          ["/platform/accounts", "Manage accounts"],
          ["/platform/subscriptions", "Subscriptions"],
          ["/platform/payments", "Subscription payments"],
          ["/platform/revenue", "Revenue analytics"],
          ["/platform/audit", "Audit logs"],
        ].map(([href, text]) => (
          <Link className="quick-link" href={href} key={href}><span>{text}</span><span aria-hidden="true">→</span></Link>
        ))}
      </div>
    </main>
  );
}