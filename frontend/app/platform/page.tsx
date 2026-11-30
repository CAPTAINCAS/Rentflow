"use client";
import { useQuery } from "@tanstack/react-query";
import { api, asRecord, collection, firstValue, stringValue } from "@/lib/api";
import { formatMoney, formatDate } from "@/lib/format";
import { ErrorState, PlatformSkeleton } from "@/components/ui";
import Link from "next/link";

function num(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number(value) || 0;
  return 0;
}

export default function PlatformPage() {
  const q = useQuery({
    queryKey: ["platform-overview"],
    queryFn: () => api<unknown>("/platform/overview"),
    staleTime: 60_000,
  });
  if (q.isPending) return <main className="main-content"><PlatformSkeleton /></main>;
  if (q.isError) return <main className="main-content"><ErrorState message="Could not load platform overview" onRetry={() => q.refetch()} /></main>;
  const data = asRecord(q.data);
  const subs = asRecord(data?.subscriptions);
  const recentAccounts = collection(firstValue(data, ["recent_accounts"]), "accounts");
  const revenueTrend = firstValue(data, ["revenue_trend"]);
  const platformActivity = collection(firstValue(data, ["platform_activity"]), "activity");
  
  const totalAccounts = num(data?.total_accounts);
  const activeAccounts = num(data?.active_accounts);
  const totalProperties = num(data?.total_properties);
  const totalUnits = num(data?.total_units);
  const totalTenants = num(data?.total_tenants);
  const subscriptionRevenue = num(data?.subscription_revenue);
  const monthlyRevenue = num(data?.monthly_revenue);
  const newAccountsThisMonth = num(data?.new_accounts_this_month);
  const churnedAccounts = num(data?.churned_accounts);
  
  return (
    <main className="main-content">
      <div className="page-header">
        <div>
          <h1>Platform Overview</h1>
          <p>RentFlow by TechNova — Super Admin Control Center</p>
        </div>
      </div>
      
      {/* Primary KPI Cards */}
      <div className="summary-band" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "16px", border: "none", marginBottom: "24px", padding: 0 }}>
        <div className="kpi-card primary">
          <div className="kpi-header">
            <div>
              <span className="kpi-label">Total Accounts</span>
              <span className="kpi-value">{String(totalAccounts)}</span>
            </div>
            <div className="kpi-icon green" aria-hidden="true">🏢</div>
          </div>
          <span className="kpi-note">{String(activeAccounts)} active · {String(newAccountsThisMonth)} new this month</span>
        </div>
        <div className="kpi-card primary">
          <div className="kpi-header">
            <div>
              <span className="kpi-label">Properties Managed</span>
              <span className="kpi-value">{String(totalProperties)}</span>
            </div>
            <div className="kpi-icon green" aria-hidden="true">🏘️</div>
          </div>
          <span className="kpi-note">{String(totalUnits)} units across all accounts</span>
        </div>
        <div className="kpi-card warning">
          <div className="kpi-header">
            <div>
              <span className="kpi-label">Total Tenants</span>
              <span className="kpi-value">{String(totalTenants)}</span>
            </div>
            <div className="kpi-icon amber" aria-hidden="true">👥</div>
          </div>
          <span className="kpi-note">Active lease holders</span>
        </div>
        <div className="kpi-card primary">
          <div className="kpi-header">
            <div>
              <span className="kpi-label">Monthly Revenue</span>
              <span className="kpi-value">{formatMoney(monthlyRevenue)}</span>
            </div>
            <div className="kpi-icon green" aria-hidden="true">💰</div>
          </div>
          <span className="kpi-note">Subscription revenue this month</span>
        </div>
      </div>

      {/* Secondary KPIs */}
      <div className="summary-band" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "16px", border: "none", marginBottom: "24px", padding: 0 }}>
        <div className="kpi-card info">
          <div className="kpi-header">
            <div>
              <span className="kpi-label">Total Revenue</span>
              <span className="kpi-value">{formatMoney(subscriptionRevenue)}</span>
            </div>
            <div className="kpi-icon blue" aria-hidden="true">📈</div>
          </div>
          <span className="kpi-note">All-time subscription revenue</span>
        </div>
        <div className="kpi-card info">
          <div className="kpi-header">
            <div>
              <span className="kpi-label">New Accounts</span>
              <span className="kpi-value">{String(newAccountsThisMonth)}</span>
            </div>
            <div className="kpi-icon blue" aria-hidden="true">➕</div>
          </div>
          <span className="kpi-trend up">↑ This month</span>
        </div>
        <div className="kpi-card danger">
          <div className="kpi-header">
            <div>
              <span className="kpi-label">Churned</span>
              <span className="kpi-value">{String(churnedAccounts)}</span>
            </div>
            <div className="kpi-icon rust" aria-hidden="true">↘️</div>
          </div>
          <span className="kpi-trend down">↓ This month</span>
        </div>
        <div className="kpi-card info">
          <div className="kpi-header">
            <div>
              <span className="kpi-label">Active Rate</span>
              <span className="kpi-value">{totalAccounts > 0 ? Math.round((Number(activeAccounts) / Number(totalAccounts)) * 100) : 0}%</span>
            </div>
            <div className="kpi-icon blue" aria-hidden="true">✅</div>
          </div>
          <span className="kpi-trend {activeAccounts / (totalAccounts || 1) >= 0.8 ? 'up' : 'neutral'}">
            {activeAccounts / (totalAccounts || 1) >= 0.8 ? '↑ Healthy' : '→ Monitor'}
          </span>
        </div>
      </div>

      <div className="content-grid">
        <div>
          {/* Revenue Trend Chart */}
          <section className="chart-card">
            <div className="chart-header">
              <div>
                <h2 className="chart-title">Revenue Trend</h2>
                <p className="chart-subtitle">Monthly subscription revenue (last 6 months)</p>
              </div>
            </div>
            <div className="chart-wrapper">
              <RevenueChart data={revenueTrend} />
            </div>
            <div className="chart-legend">
              <div className="chart-legend-item"><span className="chart-legend-color" style={{background: "var(--green)"}}></span>Revenue</div>
              <div className="chart-legend-item"><span className="chart-legend-color" style={{background: "var(--amber)"}}></span>New Accounts</div>
            </div>
          </section>

          {/* Subscription Status Breakdown */}
          <section className="chart-card">
            <div className="chart-header">
              <h2 className="chart-title">Subscription Status</h2>
              <p className="chart-subtitle">Current subscription distribution across all accounts</p>
            </div>
            <div className="chart-wrapper" style={{ height: 240, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <SubscriptionStatusChart
                active={num(subs?.active)}
                trialing={num(subs?.trialing)}
                past_due={num(subs?.past_due)}
                suspended={num(subs?.suspended)}
                cancelled={num(subs?.cancelled)}
              />
            </div>
            <div className="chart-legend">
              <div className="chart-legend-item"><span className="chart-legend-color" style={{background: "var(--green)"}}></span>Active ({String(num(subs?.active))})</div>
              <div className="chart-legend-item"><span className="chart-legend-color" style={{background: "var(--amber)"}}></span>Trialing ({String(num(subs?.trialing))})</div>
              <div className="chart-legend-item"><span className="chart-legend-color" style={{background: "var(--rust)"}}></span>Past Due ({String(num(subs?.past_due))})</div>
              <div className="chart-legend-item"><span className="chart-legend-color" style={{background: "#777"}}></span>Suspended ({String(num(subs?.suspended))})</div>
              <div className="chart-legend-item"><span className="chart-legend-color" style={{background: "#999"}}></span>Cancelled ({String(num(subs?.cancelled))})</div>
            </div>
          </section>

          {/* Recent Account Registrations */}
          <section className="activity-card">
            <div className="activity-header">
              <h2 className="activity-title">Recent Registrations</h2>
              <Link className="text-link" href="/platform/accounts">View all accounts</Link>
            </div>
            <div className="activity-list">
              {recentAccounts.length > 0 ? recentAccounts.slice(0, 5).map((account, idx) => (
                <div key={stringValue(account.id) || idx} className="activity-item">
                  <div className="activity-icon tenant" aria-hidden="true">🏢</div>
                  <div className="activity-content">
                    <div className="activity-main">{stringValue(account.name) || "Unnamed account"}</div>
                    <div className="activity-meta">
                      <span>{stringValue(account.email) || "—"}</span>
                      <span>Registered {formatDate(account.created_at)}</span>
                      <span className={`status ${stringValue(account.subscription_status) === "active" ? "status-good" : "status-warm"}`}>
                        {stringValue(account.subscription_status) || "Unknown"}
                      </span>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="activity-item" style={{ justifyContent: "center", color: "var(--muted)" }}>
                  No recent registrations
                </div>
              )}
            </div>
          </section>
        </div>

        <aside>
          {/* Quick Navigation */}
          <div className="section-heading" style={{ marginTop: 0 }}>
            <h2>Platform Tools</h2>
          </div>
          <div className="quick-action-grid">
            <Link className="quick-action" href="/platform/accounts">
              <div className="quick-action-icon" aria-hidden="true">🏢</div>
              <span className="quick-action-label">Manage Accounts</span>
              <span className="quick-action-hint">View & switch</span>
            </Link>
            <Link className="quick-action" href="/platform/subscriptions">
              <div className="quick-action-icon" aria-hidden="true">📋</div>
              <span className="quick-action-label">Subscriptions</span>
              <span className="quick-action-hint">Status & billing</span>
            </Link>
            <Link className="quick-action" href="/platform/payments">
              <div className="quick-action-icon" aria-hidden="true">💳</div>
              <span className="quick-action-label">Payments</span>
              <span className="quick-action-hint">Subscription fees</span>
            </Link>
            <Link className="quick-action" href="/platform/revenue">
              <div className="quick-action-icon" aria-hidden="true">📊</div>
              <span className="quick-action-label">Revenue Analytics</span>
              <span className="quick-action-hint">Detailed reports</span>
            </Link>
            <Link className="quick-action" href="/platform/audit">
              <div className="quick-action-icon" aria-hidden="true">📝</div>
              <span className="quick-action-label">Audit Logs</span>
              <span className="quick-action-hint">Activity trail</span>
            </Link>
          </div>

          {/* Accounts Requiring Attention */}
          <section className="activity-card">
            <div className="activity-header">
              <h2 className="activity-title">Needs Attention</h2>
              <Link className="text-link" href="/platform/accounts">View all</Link>
            </div>
            <div className="activity-list">
              {(() => {
                const attentionAccounts = recentAccounts
                  .filter(a => stringValue(a.subscription_status) === "past_due" || stringValue(a.subscription_status) === "suspended")
                  .slice(0, 5);
                return attentionAccounts.length > 0 ? attentionAccounts.map((account, idx) => (
                  <div key={stringValue(account.id) || idx} className="activity-item">
                    <div className="activity-icon tenant" aria-hidden="true">⚠️</div>
                    <div className="activity-content">
                      <div className="activity-main">{stringValue(account.name) || "Unnamed account"}</div>
                      <div className="activity-meta">
                        <span className={`status ${stringValue(account.subscription_status) === "past_due" ? "status-warm" : "status-bad"}`}>
                          {stringValue(account.subscription_status) || "Unknown"}
                        </span>
                        <span>{stringValue(account.email) || "—"}</span>
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="activity-item" style={{ justifyContent: "center", color: "var(--muted)" }}>
                    All accounts in good standing
                  </div>
                );
              })()}
            </div>
          </section>

          {/* Platform Activity */}
          <section className="activity-card">
            <div className="activity-header">
              <h2 className="activity-title">Platform Activity</h2>
            </div>
            <div className="activity-list">
              {platformActivity.length > 0 ? platformActivity.slice(0, 5).map((activity, idx) => (
                <div key={stringValue(activity.id) || idx} className="activity-item">
                  <div className={`activity-icon ${stringValue(activity.type) || "tenant"}`} aria-hidden="true">
                    {stringValue(activity.type) === "payment" ? "💳" : stringValue(activity.type) === "registration" ? "🏢" : "📝"}
                  </div>
                  <div className="activity-content">
                    <div className="activity-main">{stringValue(activity.description) || "Activity recorded"}</div>
                    <div className="activity-meta">
                      <span>{formatDate(activity.created_at)}</span>
                      <span>{stringValue(activity.account_name) || "System"}</span>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="activity-item" style={{ justifyContent: "center", color: "var(--muted)" }}>
                  No recent platform activity
                </div>
              )}
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}

// Revenue Chart Component
function RevenueChart({ data }: { data: unknown }) {
  const points = Array.isArray(data) ? data : [];
  if (points.length === 0) {
    return (
      <div className="chart-svg" style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)" }}>
        No revenue trend data available
      </div>
    );
  }
  
  const height = 280;
  const padding = { top: 20, right: 20, bottom: 40, left: 60 };
  const chartWidth = 800; // fallback for calculations
  const chartHeight = height - padding.top - padding.bottom;
  
  const allValues = points.flatMap(p => [
    Number(p.revenue) || 0,
    Number(p.new_accounts) || 0
  ]);
  const maxValue = Math.max(...allValues, 1);
  const minValue = 0;
  
  const xStep = chartWidth / Math.max(points.length - 1, 1);
  
  const getY = (value: number) => padding.top + chartHeight - ((value - minValue) / (maxValue - minValue)) * chartHeight;
  const getX = (index: number) => padding.left + index * xStep;
  
  return (
    <svg className="chart-svg" viewBox={`0 0 ${chartWidth + padding.left + padding.right} ${height}`} preserveAspectRatio="none" style={{ width: "100%", height: "100%" }}>
      <defs>
        <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--green)" stopOpacity="0.3" />
          <stop offset="100%" stopColor="var(--green)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="accountsGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--amber)" stopOpacity="0.3" />
          <stop offset="100%" stopColor="var(--amber)" stopOpacity="0" />
        </linearGradient>
      </defs>
      
      {/* Grid lines */}
      <g stroke="var(--line)" strokeWidth="0.5">
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
          <line key={i} x1={padding.left} y1={padding.top + chartHeight * ratio} x2={padding.left + chartWidth} y2={padding.top + chartHeight * ratio} />
        ))}
        {points.map((_, i) => (
          <line key={`v${i}`} x1={getX(i)} y1={padding.top} x2={getX(i)} y2={padding.top + chartHeight} />
        ))}
      </g>
      
      {/* Y-axis labels */}
      <g fontSize="10" fill="var(--muted)" textAnchor="end">
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
          <text key={i} x={padding.left - 8} y={padding.top + chartHeight * (1 - ratio) + 4} dominantBaseline="middle">
            {Math.round(maxValue * (1 - ratio)).toLocaleString()}
          </text>
        ))}
      </g>
      
      {/* X-axis labels */}
      <g fontSize="10" fill="var(--muted)" textAnchor="middle">
        {points.map((p, i) => (
          <text key={i} x={getX(i)} y={padding.top + chartHeight + 20} dominantBaseline="hanging">
            {stringValue(p.month) || `M${i + 1}`}
          </text>
        ))}
      </g>
      
      {/* Areas */}
      <path
        d={`${points.map((p, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(Number(p.revenue) || 0)}`).join(" ")} L ${getX(points.length - 1)} ${padding.top + chartHeight} L ${padding.left} ${padding.top + chartHeight} Z`}
        fill="url(#revenueGradient)"
        stroke="none"
      />
      <path
        d={`${points.map((p, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY((Number(p.new_accounts) || 0) * (maxValue / 10))}`).join(" ")} L ${getX(points.length - 1)} ${padding.top + chartHeight} L ${padding.left} ${padding.top + chartHeight} Z`}
        fill="url(#accountsGradient)"
        stroke="none"
      />
      
      {/* Lines */}
      <path
        d={points.map((p, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(Number(p.revenue) || 0)}`).join(" ")}
        stroke="var(--green)"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={points.map((p, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY((Number(p.new_accounts) || 0) * (maxValue / 10))}`).join(" ")}
        stroke="var(--amber)"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      
      {/* Points */}
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={getX(i)} cy={getY(Number(p.revenue) || 0)} r="4" fill="var(--green)" stroke="var(--white)" strokeWidth="2" />
          <circle cx={getX(i)} cy={getY((Number(p.new_accounts) || 0) * (maxValue / 10))} r="4" fill="var(--amber)" stroke="var(--white)" strokeWidth="2" />
        </g>
      ))}
    </svg>
  );
}

// Subscription Status Donut Chart
function SubscriptionStatusChart({ 
  active, trialing, past_due, suspended, cancelled 
}: { 
  active: number; trialing: number; past_due: number; suspended: number; cancelled: number;
}) {
  const total = active + trialing + past_due + suspended + cancelled;
  if (total === 0) {
    return (
      <div className="chart-svg" style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)" }}>
        No subscription data
      </div>
    );
  }
  
  const segments = [
    { value: active, color: "var(--green)", label: "Active" },
    { value: trialing, color: "var(--amber)", label: "Trialing" },
    { value: past_due, color: "var(--rust)", label: "Past Due" },
    { value: suspended, color: "#777", label: "Suspended" },
    { value: cancelled, color: "#999", label: "Cancelled" },
  ].filter(s => s.value > 0);
  
  const radius = 80;
  const centerX = 150;
  const centerY = 120;
  
  let currentAngle = -90;
  
  return (
    <svg className="chart-svg" viewBox="0 0 300 240" preserveAspectRatio="xMidYMid meet" style={{ width: "100%", height: "100%" }}>
      {segments.map((segment, i) => {
        const angle = (segment.value / total) * 360;
        const startAngle = currentAngle;
        const endAngle = currentAngle + angle;
        currentAngle = endAngle;
        
        const startRad = (startAngle * Math.PI) / 180;
        const endRad = (endAngle * Math.PI) / 180;
        
        const x1 = centerX + radius * Math.cos(startRad);
        const y1 = centerY + radius * Math.sin(startRad);
        const x2 = centerX + radius * Math.cos(endRad);
        const y2 = centerY + radius * Math.sin(endRad);
        
        const largeArcFlag = angle > 180 ? 1 : 0;
        
        const pathD = [
          `M ${centerX} ${centerY}`,
          `L ${x1} ${y1}`,
          `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
          "Z"
        ].join(" ");
        
        return (
          <path
            key={i}
            d={pathD}
            fill={segment.color}
            stroke="var(--white)"
            strokeWidth="2"
          />
        );
      })}
      <circle cx={centerX} cy={centerY} r={35} fill="var(--white)" />
      <text x={centerX} y={centerY - 5} textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--ink)" fontFamily="var(--serif)">
        {total}
      </text>
      <text x={centerX} y={centerY + 15} textAnchor="middle" fontSize="10" fill="var(--muted)" style={{ textTransform: "uppercase", letterSpacing: "0.1em" }}>
        Accounts
      </text>
    </svg>
  );
}