"use client";
import { useQuery } from "@tanstack/react-query";
import { api, asRecord } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { Loading, ErrorState, EmptyState } from "@/components/ui";
import Link from "next/link";

export default function AgentPage() {
  const q = useQuery({ queryKey: ["dashboard"], queryFn: () => api<unknown>("/dashboard") });
  if (q.isPending) return <main className="main-content"><Loading label="Loading agent overview" /></main>;
  if (q.isError) return <main className="main-content"><ErrorState message="Could not load overview" onRetry={() => q.refetch()} /></main>;
  const data = asRecord(q.data);
  const recent = Array.isArray(data?.recent_payments) ? data.recent_payments : [];
  return (
    <main className="main-content">
      <div className="page-header"><h1>Agent overview</h1><p>Properties, units and tenants you are assigned to manage.</p></div>
      <div className="summary-band">
        <div className="metric"><span className="metric-label">Properties</span><span className="metric-value">{String(data?.properties ?? 0)}</span></div>
        <div className="metric"><span className="metric-label">Units</span><span className="metric-value">{String(data?.units ?? 0)}</span><span className="metric-note">{String(data?.occupied_units ?? 0)} occupied, {String(data?.vacant_units ?? 0)} vacant</span></div>
        <div className="metric"><span className="metric-label">Tenants</span><span className="metric-value">{String(data?.tenants ?? 0)}</span></div>
        <div className="metric"><span className="metric-label">Arrears total</span><span className="metric-value">{formatMoney(data?.arrears_total)}</span></div>
      </div>
      <div className="content-grid">
        <div>
          <section className="panel"><div className="panel-head"><h2>Recent payments</h2><span className="muted">Live API records</span></div>
            {recent.length === 0 ? (
              <EmptyState title="No payments recorded" detail="Payments will appear here once recorded by the API." />
            ) : (
              <div className="table-wrap"><table><thead><tr>
                <th>Date</th><th>Tenant</th><th>Unit</th><th>Amount</th><th>Method</th><th>Status</th><th>Receipt</th>
              </tr></thead><tbody>
                {recent.map((row: Record<string, unknown>, index: number) => (
                  <tr key={String(row.id) || String(index)}>
                    <td>{String(row.payment_date ?? "")}</td>
                    <td>{String(row.tenant_name ?? "")}</td>
                    <td>{String(row.unit_code ?? "")}</td>
                    <td>{formatMoney(row.amount)}</td>
                    <td>{String(row.method ?? "")}</td>
                    <td>{String(row.status ?? "")}</td>
                    <td>{String(row.receipt_number ?? "")}</td>
                  </tr>
                ))}
              </tbody></table></div>
            )}
          </section>
        </div>
        <aside>
          <div className="section-heading"><h2>Work areas</h2></div>
          <div className="quick-links">
            {[
              ["/properties", "Properties"],
              ["/units", "Units"],
              ["/tenants", "Tenants"],
              ["/leases", "Leases"],
              ["/maintenance", "Maintenance"],
              ["/payments", "Payments"],
              ["/reports", "Reports"],
            ].map(([href, text]) => (
              <Link className="quick-link" href={href} key={href}><span>{text}</span><span aria-hidden="true">→</span></Link>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
}