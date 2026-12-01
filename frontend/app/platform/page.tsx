"use client";

import { useQuery } from "@tanstack/react-query";
import { api, asRecord, collection, firstValue, stringValue } from "@/lib/api";
import { formatMoney, formatDate } from "@/lib/format";
import { ErrorState, PlatformSkeleton } from "@/components/ui";
import Link from "next/link";
import { Icon, kpiIcons, activityIcons, quickActionIcons } from "@/components/icons";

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
  const activeRate = totalAccounts > 0 ? Math.round((Number(activeAccounts) / Number(totalAccounts)) * 100) : 0;
  
  return (
    <main className="main-content">
      {/* Top Header */}
      <header className="platform-header">
        <div className="header-content">
          <div className="header-main">
            <p className="eyebrow">SUPER ADMIN CONTROL CENTER</p>
            <h1>Platform Overview</h1>
            <p className="header-subtitle">RentFlow by TechNova — Real-time platform metrics and management</p>
          </div>
          <div className="header-actions">
            <button className="button button-ghost" aria-label="Search platform">
              <Icon name="search" size={18} />
            </button>
            <button className="button button-ghost" aria-label="Notifications">
              <Icon name="bell" size={18} />
            </button>
            <div className="user-menu">
              <button className="button button-outline" aria-label="User menu">
                <Icon name="user" size={18} />
                <span>Admin</span>
                <Icon name="chevronDown" size={14} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Primary KPI Cards - Enhanced Design */}
      <section className="kpi-section" aria-label="Key Platform Metrics">
        <div className="kpi-grid primary">
          <article className="kpi-card premium primary">
            <div className="kpi-card-header">
              <div className="kpi-icon-wrapper green">
                <Icon name={kpiIcons.properties} size={24} />
              </div>
              <div className="kpi-trend-indicator up">
                <Icon name="trendingUp" size={12} />
                <span>+{newAccountsThisMonth} this month</span>
              </div>
            </div>
            <div className="kpi-card-body">
              <p className="kpi-label">Total Accounts</p>
              <p className="kpi-value">{String(totalAccounts)}</p>
              <p className="kpi-detail">{String(activeAccounts)} active · {activeRate}% activation rate</p>
            </div>
            <div className="kpi-card-footer">
              <span className="kpi-sparkline" aria-hidden="true">▁▂▃▅▆▇█▇▆▅▃▂▁</span>
              <span className="kpi-footnote">Growing steadily</span>
            </div>
          </article>

          <article className="kpi-card premium primary">
            <div className="kpi-card-header">
              <div className="kpi-icon-wrapper blue">
                <Icon name={kpiIcons.units} size={24} />
              </div>
              <div className="kpi-trend-indicator neutral">
                <Icon name="minus" size={12} />
                <span>{String(totalUnits)} units</span>
              </div>
            </div>
            <div className="kpi-card-body">
              <p className="kpi-label">Properties Managed</p>
              <p className="kpi-value">{String(totalProperties)}</p>
              <p className="kpi-detail">{String(totalUnits)} units across all accounts</p>
            </div>
            <div className="kpi-card-footer">
              <span className="kpi-sparkline" aria-hidden="true">▂▃▅▆▇█▇▆▅▃▂</span>
              <span className="kpi-footnote">Portfolio expanding</span>
            </div>
          </article>

          <article className="kpi-card premium warning">
            <div className="kpi-card-header">
              <div className="kpi-icon-wrapper amber">
                <Icon name={kpiIcons.tenants} size={24} />
              </div>
              <div className="kpi-trend-indicator up">
                <Icon name="trendingUp" size={12} />
                <span>Active leases</span>
              </div>
            </div>
            <div className="kpi-card-body">
              <p className="kpi-label">Total Tenants</p>
              <p className="kpi-value">{String(totalTenants)}</p>
              <p className="kpi-detail">Active lease holders platform-wide</p>
            </div>
            <div className="kpi-card-footer">
              <span className="kpi-sparkline" aria-hidden="true">▁▂▃▅▆▇▆▅▃▂▁</span>
              <span className="kpi-footnote">Healthy occupancy</span>
            </div>
          </article>

          <article className="kpi-card premium revenue">
            <div className="kpi-card-header">
              <div className="kpi-icon-wrapper revenue">
                <Icon name={kpiIcons.revenue} size={24} />
              </div>
              <div className="kpi-trend-indicator up">
                <Icon name="trendingUp" size={12} />
                <span>Monthly recurring</span>
              </div>
            </div>
            <div className="kpi-card-body">
              <p className="kpi-label">Monthly Revenue</p>
              <p className="kpi-value">{formatMoney(monthlyRevenue)}</p>
              <p className="kpi-detail">Subscription revenue this month</p>
            </div>
            <div className="kpi-card-footer">
              <span className="kpi-sparkline" aria-hidden="true">▁▂▃▅▆▇█▇▆▅▃▂▁</span>
              <span className="kpi-footnote">Strong MRR growth</span>
            </div>
          </article>
        </div>
      </section>

      {/* Secondary KPIs - Revenue & Health Metrics */}
      <section className="kpi-section secondary" aria-label="Revenue and Health Metrics">
        <div className="kpi-grid secondary">
          <article className="kpi-card premium info">
            <div className="kpi-card-header">
              <div className="kpi-icon-wrapper blue">
                <Icon name={kpiIcons.revenue} size={24} />
              </div>
            </div>
            <div className="kpi-card-body">
              <p className="kpi-label">Total Revenue (All-time)</p>
              <p className="kpi-value">{formatMoney(subscriptionRevenue)}</p>
              <p className="kpi-detail">Cumulative subscription revenue</p>
            </div>
          </article>

          <article className="kpi-card premium info">
            <div className="kpi-card-header">
              <div className="kpi-icon-wrapper green">
                <Icon name={kpiIcons.growth} size={24} />
              </div>
            </div>
            <div className="kpi-card-body">
              <p className="kpi-label">New Accounts</p>
              <p className="kpi-value">{String(newAccountsThisMonth)}</p>
              <p className="kpi-detail">Registrations this month</p>
            </div>
          </article>

          <article className="kpi-card premium danger">
            <div className="kpi-card-header">
              <div className="kpi-icon-wrapper rust">
                <Icon name={kpiIcons.arrears} size={24} />
              </div>
            </div>
            <div className="kpi-card-body">
              <p className="kpi-label">Churned Accounts</p>
              <p className="kpi-value">{String(churnedAccounts)}</p>
              <p className="kpi-detail">Cancelled this month</p>
            </div>
          </article>

          <article className="kpi-card premium info">
            <div className="kpi-card-header">
              <div className="kpi-icon-wrapper blue">
                <Icon name={kpiIcons.occupancy} size={24} />
              </div>
            </div>
            <div className="kpi-card-body">
              <p className="kpi-label">Platform Health</p>
              <p className="kpi-value">{activeRate}%</p>
              <p className="kpi-detail">{activeRate >= 80 ? "Healthy" : activeRate >= 60 ? "Needs attention" : "Critical"} activation rate</p>
            </div>
          </article>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="platform-content-grid">
        <div className="platform-main">
          {/* Revenue Trend Chart - Enhanced */}
          <section className="chart-card premium">
            <div className="chart-header">
              <div>
                <h2 className="chart-title">Revenue Trend</h2>
                <p className="chart-subtitle">Monthly subscription revenue & new accounts (last 6 months)</p>
              </div>
              <div className="chart-actions">
                <button className="button button-ghost button-sm" aria-label="Download revenue data">
                  <Icon name="download" size={14} />
                  <span>Export</span>
                </button>
                <button className="button button-ghost button-sm" aria-label="Refresh chart">
                  <Icon name="refresh" size={14} />
                </button>
              </div>
            </div>
            <div className="chart-wrapper">
              <RevenueChart data={revenueTrend} />
            </div>
            <div className="chart-legend">
              <div className="chart-legend-item">
                <span className="chart-legend-color" style={{ background: "var(--green)" }}></span>
                <span>Revenue</span>
              </div>
              <div className="chart-legend-item">
                <span className="chart-legend-color" style={{ background: "var(--amber)" }}></span>
                <span>New Accounts</span>
              </div>
            </div>
          </section>

          {/* Subscription Status Breakdown - Enhanced */}
          <section className="chart-card premium">
            <div className="chart-header">
              <div>
                <h2 className="chart-title">Subscription Distribution</h2>
                <p className="chart-subtitle">Current subscription status across all accounts</p>
              </div>
            </div>
            <div className="chart-wrapper" style={{ height: 280, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <SubscriptionStatusChart
                active={num(subs?.active)}
                trialing={num(subs?.trialing)}
                past_due={num(subs?.past_due)}
                suspended={num(subs?.suspended)}
                cancelled={num(subs?.cancelled)}
              />
            </div>
            <div className="chart-legend">
              <div className="chart-legend-item"><span className="chart-legend-color" style={{ background: "var(--green)" }}></span>Active ({String(num(subs?.active))})</div>
              <div className="chart-legend-item"><span className="chart-legend-color" style={{ background: "var(--amber)" }}></span>Trialing ({String(num(subs?.trialing))})</div>
              <div className="chart-legend-item"><span className="chart-legend-color" style={{ background: "var(--rust)" }}></span>Past Due ({String(num(subs?.past_due))})</div>
              <div className="chart-legend-item"><span className="chart-legend-color" style={{ background: "#777" }}></span>Suspended ({String(num(subs?.suspended))})</div>
              <div className="chart-legend-item"><span className="chart-legend-color" style={{ background: "#999" }}></span>Cancelled ({String(num(subs?.cancelled))})</div>
            </div>
          </section>

          {/* Recent Account Registrations */}
          <section className="activity-card premium">
            <div className="activity-header">
              <h2 className="activity-title">Recent Registrations</h2>
              <Link className="text-link" href="/platform/accounts">View all accounts</Link>
            </div>
            <div className="activity-list">
              {recentAccounts.length > 0 ? recentAccounts.slice(0, 5).map((account, idx) => (
                <div key={stringValue(account.id) || idx} className="activity-item premium">
                  <div className="activity-icon tenant" aria-hidden="true">
                    <Icon name={activityIcons.registration} size={16} />
                  </div>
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
                  <div className="activity-action">
                    <Link href={`/platform/accounts/${stringValue(account.id)}`} className="button button-ghost button-sm">
                      <Icon name="arrowRight" size={14} />
                    </Link>
                  </div>
                </div>
              )) : (
                <div className="activity-item empty" style={{ justifyContent: "center", color: "var(--muted)" }}>
                  <Icon name="info" size={20} />
                  <span>No recent registrations</span>
                </div>
              )}
            </div>
          </section>
        </div>

        <aside className="platform-sidebar">
          {/* Platform Tools - Redesigned */}
          <section className="tools-section premium">
            <div className="section-header">
              <h2>Platform Tools</h2>
              <p className="section-description">Quick access to platform management functions</p>
            </div>
            <div className="tools-grid">
              <Link className="tool-card" href="/platform/accounts">
                <div className="tool-icon" style={{ background: "var(--green-pale)", color: "var(--green)" }}>
                  <Icon name={quickActionIcons.viewAccounts} size={22} />
                </div>
                <div className="tool-content">
                  <h3>Manage Accounts</h3>
                  <p>View, switch & configure accounts</p>
                </div>
                <Icon name="chevronRight" size={18} className="tool-arrow" />
              </Link>
              <Link className="tool-card" href="/platform/subscriptions">
                <div className="tool-icon" style={{ background: "var(--blue-pale)", color: "var(--blue)" }}>
                  <Icon name={quickActionIcons.subscriptions} size={22} />
                </div>
                <div className="tool-content">
                  <h3>Subscriptions</h3>
                  <p>Status, billing & renewals</p>
                </div>
                <Icon name="chevronRight" size={18} className="tool-arrow" />
              </Link>
              <Link className="tool-card" href="/platform/payments">
                <div className="tool-icon" style={{ background: "var(--amber-pale)", color: "var(--amber)" }}>
                  <Icon name={quickActionIcons.payments} size={22} />
                </div>
                <div className="tool-content">
                  <h3>Payments</h3>
                  <p>Subscription fees & transactions</p>
                </div>
                <Icon name="chevronRight" size={18} className="tool-arrow" />
              </Link>
              <Link className="tool-card" href="/platform/revenue">
                <div className="tool-icon" style={{ background: "var(--rust-pale)", color: "var(--rust)" }}>
                  <Icon name={quickActionIcons.revenue} size={22} />
                </div>
                <div className="tool-content">
                  <h3>Revenue Analytics</h3>
                  <p>Detailed reports & forecasting</p>
                </div>
                <Icon name="chevronRight" size={18} className="tool-arrow" />
              </Link>
              <Link className="tool-card" href="/platform/audit">
                <div className="tool-icon" style={{ background: "#e8efff", color: "#3a7bd5" }}>
                  <Icon name={quickActionIcons.audit} size={22} />
                </div>
                <div className="tool-content">
                  <h3>Audit Logs</h3>
                  <p>Activity trail & compliance</p>
                </div>
                <Icon name="chevronRight" size={18} className="tool-arrow" />
              </Link>
            </div>
          </section>

          {/* Accounts Requiring Attention */}
          <section className="activity-card premium">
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
                  <div key={stringValue(account.id) || idx} className="activity-item premium">
                    <div className="activity-icon warning" aria-hidden="true">
                      <Icon name={activityIcons.activity} size={16} />
                    </div>
                    <div className="activity-content">
                      <div className="activity-main">{stringValue(account.name) || "Unnamed account"}</div>
                      <div className="activity-meta">
                        <span className={`status ${stringValue(account.subscription_status) === "past_due" ? "status-warm" : "status-bad"}`}>
                          {stringValue(account.subscription_status) || "Unknown"}
                        </span>
                        <span>{stringValue(account.email) || "—"}</span>
                      </div>
                    </div>
                    <div className="activity-action">
                      <Link href={`/platform/accounts/${stringValue(account.id)}`} className="button button-ghost button-sm">
                        <Icon name="arrowRight" size={14} />
                      </Link>
                    </div>
                  </div>
                )) : (
                  <div className="activity-item empty success" style={{ justifyContent: "center", color: "var(--green)" }}>
                    <Icon name="checkCircle" size={20} />
                    <span>All accounts in good standing</span>
                  </div>
                );
              })()}
            </div>
          </section>

          {/* Platform Activity */}
          <section className="activity-card premium">
            <div className="activity-header">
              <h2 className="activity-title">Platform Activity</h2>
            </div>
            <div className="activity-list">
              {platformActivity.length > 0 ? platformActivity.slice(0, 5).map((activity, idx) => {
                const type = stringValue(activity.type);
                const iconName = type === "payment" ? "creditCard" : type === "registration" ? "userPlus" : "activity";
                return (
                  <div key={stringValue(activity.id) || idx} className="activity-item premium">
                    <div className="activity-icon" style={{ background: "var(--blue-pale)", color: "var(--blue)" }} aria-hidden="true">
                      <Icon name={iconName} size={16} />
                    </div>
                    <div className="activity-content">
                      <div className="activity-main">{stringValue(activity.description) || "Activity recorded"}</div>
                      <div className="activity-meta">
                        <span>{formatDate(activity.created_at)}</span>
                        <span>{stringValue(activity.account_name) || "System"}</span>
                      </div>
                    </div>
                  </div>
                );
              }) : (
                <div className="activity-item empty" style={{ justifyContent: "center", color: "var(--muted)" }}>
                  <Icon name="info" size={20} />
                  <span>No recent platform activity</span>
                </div>
              )}
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}

// Revenue Chart Component - Enhanced
function RevenueChart({ data }: { data: unknown }) {
  const points = Array.isArray(data) ? data : [];
  if (points.length === 0) {
    return (
      <div className="chart-empty" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", color: "var(--muted)", gap: "12px", padding: "24px", textAlign: "center" }}>
        <Icon name="barChart" size={48} style={{ opacity: 0.3 }} />
        <p style={{ fontSize: "14px", fontWeight: 500 }}>No revenue trend data available</p>
        <p style={{ fontSize: "12px", maxWidth: "280px" }}>Revenue charts will appear once platform activity generates subscription data.</p>
      </div>
    );
  }
  
  const height = 280;
  const padding = { top: 20, right: 20, bottom: 40, left: 60 };
  const chartWidth = 800;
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
          <stop offset="0%" stopColor="var(--green)" stopOpacity="0.25" />
          <stop offset="100%" stopColor="var(--green)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="accountsGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--amber)" stopOpacity="0.25" />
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
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={points.map((p, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY((Number(p.new_accounts) || 0) * (maxValue / 10))}`).join(" ")}
        stroke="var(--amber)"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      
      {/* Points */}
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={getX(i)} cy={getY(Number(p.revenue) || 0)} r="5" fill="var(--green)" stroke="var(--white)" strokeWidth="2" />
          <circle cx={getX(i)} cy={getY((Number(p.new_accounts) || 0) * (maxValue / 10))} r="5" fill="var(--amber)" stroke="var(--white)" strokeWidth="2" />
        </g>
      ))}
    </svg>
  );
}

// Subscription Status Donut Chart - Enhanced
function SubscriptionStatusChart({ 
  active, trialing, past_due, suspended, cancelled 
}: { 
  active: number; trialing: number; past_due: number; suspended: number; cancelled: number;
}) {
  const total = active + trialing + past_due + suspended + cancelled;
  if (total === 0) {
    return (
      <div className="chart-empty" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", color: "var(--muted)", gap: "12px", padding: "24px", textAlign: "center" }}>
        <Icon name="pieChart" size={48} style={{ opacity: 0.3 }} />
        <p style={{ fontSize: "14px", fontWeight: 500 }}>No subscription data</p>
        <p style={{ fontSize: "12px", maxWidth: "280px" }}>Subscription distribution will appear once accounts are created.</p>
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
      <circle cx={centerX} cy={centerY} r={45} fill="var(--white)" />
      <text x={centerX} y={centerY - 5} textAnchor="middle" fontSize="22" fontWeight="700" fill="var(--ink)" fontFamily="var(--serif)">
        {total}
      </text>
      <text x={centerX} y={centerY + 18} textAnchor="middle" fontSize="11" fill="var(--muted)" style={{ textTransform: "uppercase", letterSpacing: "0.1em" }}>
        Accounts
      </text>
    </svg>
  );
}