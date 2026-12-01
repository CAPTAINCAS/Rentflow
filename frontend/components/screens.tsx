"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { api, apiUrl, asRecord, collection, firstValue, stringValue, type JsonRecord } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/format";
import { buildTenantLedger } from "@/lib/ledger";
import { useSession } from "@/components/app-shell";
import { useAccountContext } from "@/components/account-context";
import { EmptyState, ErrorState, Field, Loading, StatusPill, DashboardSkeleton, TenantSkeleton } from "@/components/ui";
import { Icon, kpiIcons, activityIcons, quickActionIcons } from "@/components/icons";

type ScreenKind = "dashboard" | "properties" | "units" | "tenants" | "leases" | "ledger" | "payments" | "review" | "reports" | "tenant" | "tenantPayments" | "maintenance" | "maintenanceDetail" | "maintenanceManage";
type SelectSource = "properties" | "units" | "tenants";
type FieldSpec = { name: string; label: string; type?: string; required?: boolean; hint?: string; minLength?: number; select?: SelectSource | "unitStatus"; editable?: boolean };
type EntitySpec = { title: string; singular: string; endpoint: string; key: string; fields: FieldSpec[]; columns: string[]; editable: boolean; deletable: boolean };
type FormOptions = { properties: JsonRecord[]; units: JsonRecord[]; tenants: JsonRecord[] };

const specs: Record<string, EntitySpec> = {
  properties: {
    title: "Properties", singular: "property", endpoint: "/properties", key: "properties",
    fields: [
      { name: "name", label: "Property name", required: true },
      { name: "address", label: "Address" },
      { name: "description", label: "Notes" },
    ],
    columns: ["name", "address", "created_at"], editable: true, deletable: true,
  },
  units: {
    title: "Units", singular: "unit", endpoint: "/units", key: "units",
    fields: [
      { name: "property_id", label: "Property", required: true, select: "properties", editable: false },
      { name: "code", label: "Unit code", required: true, hint: "Use a short code such as A12; it may be the M-Pesa account reference." },
      { name: "rent_amount", label: "Monthly rent (KES)", type: "number", required: true },
      { name: "status", label: "Status", required: true, select: "unitStatus" },
    ],
    columns: ["code", "property_name", "rent_amount", "status"], editable: true, deletable: true,
  },
  tenants: {
    title: "Tenants", singular: "tenant", endpoint: "/tenants", key: "tenants",
    fields: [
      { name: "full_name", label: "Full name", required: true },
      { name: "email", label: "Email address", type: "email", required: true },
      { name: "phone", label: "Phone", type: "tel" },
      { name: "national_id", label: "National ID" },
      { name: "password", label: "Initial tenant password", type: "password", required: true, minLength: 12, hint: "12–128 characters. Creates a tenant login. Share the initial password securely." },
    ],
    columns: ["full_name", "phone", "email"], editable: true, deletable: true,
  },
  leases: {
    title: "Leases", singular: "lease", endpoint: "/leases", key: "leases",
    fields: [
      { name: "unit_id", label: "Vacant unit", required: true, select: "units", editable: false },
      { name: "tenant_id", label: "Tenant", required: true, select: "tenants", editable: false },
      { name: "start_date", label: "Start date", type: "date", required: true, editable: false },
      { name: "rent_amount", label: "Monthly rent (KES)", type: "number", required: true },
      { name: "due_day", label: "Rent due day (1–31)", type: "number", required: true },
      { name: "deposit_amount", label: "Deposit (KES)", type: "number", required: true },
      { name: "end_date", label: "End date", type: "date" },
    ],
    columns: ["unit_code", "tenant_name", "start_date", "rent_amount", "due_day", "deposit_amount", "status"], editable: true, deletable: false,
  },
};

const labels: Record<string, string> = {
  name: "Name", full_name: "Tenant", email: "Email", phone: "Phone", address: "Address", code: "Unit",
  unit_code: "Unit", property_name: "Property", tenant_name: "Tenant", rent_amount: "Monthly rent",
  amount: "Amount", paid_amount: "Paid", balance: "Balance", status: "Status", start_date: "Start date",
  due_date: "Due date", created_at: "Date", payment_date: "Date", method: "Method", receipt_number: "Receipt",
  deposit_amount: "Deposit", national_id: "ID", period: "Period", description: "Description", id: "Reference",
  running_balance: "Running balance", entry_type: "Entry", due_day: "Due day", days_overdue: "Days overdue",
};

function labelOf(key: string) { return labels[key] ?? key.replaceAll("_", " ").replace(/^./, c => c.toUpperCase()); }
function rowValue(row: JsonRecord, key: string): unknown {
  const aliases: Record<string, string[]> = {
    full_name: ["full_name", "name", "tenant_name"],
    name: ["name", "full_name", "tenant_name", "property_name"],
    tenant_name: ["tenant_name", "full_name", "tenant", "name"],
    unit_code: ["unit_code", "code", "unit_name"],
    rent_amount: ["rent_amount", "monthly_rent"],
    balance: ["balance", "outstanding_amount", "amount_due"],
    amount: ["amount", "amount_kes", "total"],
    paid_amount: ["paid_amount", "amount_paid", "collected"],
    status: ["status", "state"],
    created_at: ["created_at", "date", "created"],
    payment_date: ["payment_date", "transaction_date", "received_at", "created_at", "date"],
    receipt_number: ["receipt_number", "external_ref", "mpesa_receipt", "receipt", "reference"],
  };
  return firstValue(row, aliases[key] ?? [key]);
}
function renderValue(row: JsonRecord, key: string) {
  const value = key === "_date" ? row._date : rowValue(row, key);
  if (value === undefined || value === null || value === "") return "—";
  if (/amount|balance|rent|deposit|paid/.test(key)) return formatMoney(value);
  if (/date|_at$/.test(key)) return formatDate(value);
  if (key === "status") return <StatusPill value={value} />;
  if (key === "category") return <span>{categoryLabel(value)}</span>;
  if (key === "days_overdue") return `${stringValue(value)} days`;
  if (typeof value === "object") return stringValue(asRecord(value)?.name) || "—";
  return stringValue(value);
}
function Header({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <header className="page-header"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></div>{action && <div className="header-actions">{action}</div>}</header>;
}
function Panel({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return <section className="panel"><div className="panel-head"><h2>{title}</h2>{aside}</div>{children}</section>;
}
function Table({ rows, columns, emptyTitle, emptyDetail, actions }: { rows: JsonRecord[]; columns: string[]; emptyTitle: string; emptyDetail: string; actions?: (row: JsonRecord) => ReactNode }) {
  return <div className="table-wrap">{rows.length === 0 ? <EmptyState title={emptyTitle} detail={emptyDetail} /> : <table><thead><tr>{columns.map(column => <th key={column}>{labelOf(column)}</th>)}{actions && <th>Actions</th>}</tr></thead><tbody>{rows.map((row, index) => <tr key={stringValue(row.id) || String(index)}>{columns.map(column => <td key={column}>{renderValue(row, column)}</td>)}{actions && <td>{actions(row)}</td>}</tr>)}</tbody></table>}</div>;
}
function useList(key: string, endpoint: string, resourceKey: string, accountId?: string) {
  return useQuery<JsonRecord[]>({
    queryKey: [key, accountId],
    queryFn: async () => collection(await api(endpoint, {}, accountId), resourceKey),
    staleTime: 60_000,
  });
}
function QueryError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorState message={(error as Error)?.message || "The API could not return this information."} onRetry={retry} />;
}
function metricValue(source: JsonRecord, keys: string[]) { return firstValue(source, keys); }

function Dashboard() {
  const { managedAccount } = useAccountContext();
  const accountId = managedAccount?.id;
  const now = useMemo(() => new Date().getTime(), []);
  const query = useQuery<JsonRecord>({
    queryKey: ["dashboard", accountId],
    queryFn: () => api<JsonRecord>("/dashboard", {}, accountId),
    staleTime: 60_000,
  });
  if (query.isPending) return <><Header eyebrow="PROPERTY OPERATIONS" title="Dashboard" description="A live view of rent due, received and still needing attention." /><DashboardSkeleton /></>;
  if (query.isError) return <><Header eyebrow="PROPERTY OPERATIONS" title="Dashboard" description="A live view of rent due, received and still needing attention." /><QueryError error={query.error} retry={() => query.refetch()} /></>;
  const data = query.data ?? {};
  const expected = metricValue(data, ["expected_this_month"]);
  const collected = metricValue(data, ["collected_this_month"]);
  const rate = metricValue(data, ["collection_rate"]);
  const arrears = metricValue(data, ["arrears_total"]);
  const vacant = metricValue(data, ["vacant_units"]);
  const totalProperties = metricValue(data, ["total_properties"]);
  const totalUnits = metricValue(data, ["total_units"]);
  const occupiedUnits = metricValue(data, ["occupied_units"]);
  const activeTenants = metricValue(data, ["active_tenants"]);
  const recent = collection(firstValue(data, ["recent_payments"]), "payments");
  const recentActivity = collection(firstValue(data, ["recent_activity"]), "activity");
  const leases = collection(firstValue(data, ["leases"]), "leases");
  const maintenance = collection(firstValue(data, ["maintenance"]), "maintenance");
  const occupancyRate = totalUnits && occupiedUnits ? Math.round((Number(occupiedUnits) / Number(totalUnits)) * 100) : 0;
  const collectionRateValue = rate === undefined ? null : Number(rate);
  const expiringLeases = leases
    .filter(l => {
      const end = stringValue(l.end_date);
      if (!end) return false;
      const endDate = new Date(end);
      const diff = (endDate.getTime() - now) / (1000 * 60 * 60 * 24);
      return diff >= 0 && diff <= 60;
    })
    .sort((a, b) => new Date(stringValue(a.end_date)).getTime() - new Date(stringValue(b.end_date)).getTime())
    .slice(0, 5);
  const pendingMaintenance = maintenance
    .filter(m => stringValue(m.status) === "submitted" || stringValue(m.status) === "under_review")
    .slice(0, 5);
  
  return (
    <>
      <Header
        eyebrow="PROPERTY OPERATIONS"
        title="Dashboard"
        description="A live view of rent due, received and still needing attention."
        action={<Link className="button button-primary" href="/payments/review">Review unmatched</Link>}
      />
      
      {/* Primary KPI Cards - Premium Design */}
      <section className="kpi-section" aria-label="Key Financial Metrics">
        <div className="kpi-grid primary">
          <article className="kpi-card premium primary">
            <div className="kpi-card-header">
              <div className="kpi-icon-wrapper green">
                <Icon name={kpiIcons.collection} size={24} />
              </div>
              <div className="kpi-trend-indicator up">
                <Icon name="trendingUp" size={12} />
                <span>This month</span>
              </div>
            </div>
            <div className="kpi-card-body">
              <p className="kpi-label">Expected This Month</p>
              <p className="kpi-value">{formatMoney(expected)}</p>
              <p className="kpi-detail">Rent due from active leases</p>
            </div>
            <div className="kpi-card-footer">
              <span className="kpi-sparkline" aria-hidden="true">▁▂▃▅▆▇█▇▆▅▃▂▁</span>
              <span className="kpi-footnote">Monthly projection</span>
            </div>
          </article>

          <article className="kpi-card premium primary">
            <div className="kpi-card-header">
              <div className="kpi-icon-wrapper green">
                <Icon name={kpiIcons.revenue} size={24} />
              </div>
              <div className="kpi-trend-indicator up">
                <Icon name="checkCircle" size={12} />
                <span>Recorded</span>
              </div>
            </div>
            <div className="kpi-card-body">
              <p className="kpi-label">Collected This Month</p>
              <p className="kpi-value">{formatMoney(collected)}</p>
              <p className="kpi-detail">Completed payments recorded</p>
            </div>
            <div className="kpi-card-footer">
              <span className="kpi-sparkline" aria-hidden="true">▂▃▅▆▇█▇▆▅▃▂</span>
              <span className="kpi-footnote">Strong collection</span>
            </div>
          </article>

          <article className="kpi-card premium warning">
            <div className="kpi-card-header">
              <div className="kpi-icon-wrapper amber">
                <Icon name={kpiIcons.occupancy} size={24} />
              </div>
              <div className="kpi-trend-indicator {collectionRateValue !== null && collectionRateValue >= 90 ? 'up' : collectionRateValue !== null && collectionRateValue < 70 ? 'down' : 'neutral'}">
                <Icon name={collectionRateValue !== null && collectionRateValue >= 90 ? 'trendingUp' : collectionRateValue !== null && collectionRateValue < 70 ? 'trendingDown' : 'minus'} size={12} />
                <span>{collectionRateValue !== null ? `${collectionRateValue.toFixed(0)}%` : '—'}</span>
              </div>
            </div>
            <div className="kpi-card-body">
              <p className="kpi-label">Collection Rate</p>
              <p className="kpi-value">{collectionRateValue === null ? "—" : `${collectionRateValue.toFixed(0)}%`}</p>
              <p className="kpi-detail">
                {collectionRateValue !== null && collectionRateValue >= 90 ? 'Excellent' :
                 collectionRateValue !== null && collectionRateValue < 70 ? 'Needs attention' : 'On track'}
              </p>
            </div>
            <div className="kpi-card-footer">
              <span className="kpi-sparkline" aria-hidden="true">▁▂▃▅▆▇▆▅▃▂▁</span>
              <span className="kpi-footnote">Monthly performance</span>
            </div>
          </article>

          <article className="kpi-card premium danger">
            <div className="kpi-card-header">
              <div className="kpi-icon-wrapper rust">
                <Icon name={kpiIcons.arrears} size={24} />
              </div>
              <div className="kpi-trend-indicator neutral">
                <Icon name="alert" size={12} />
                <span>{String(vacant) || "0"} vacant</span>
              </div>
            </div>
            <div className="kpi-card-body">
              <p className="kpi-label">Arrears Total</p>
              <p className="kpi-value">{formatMoney(arrears)}</p>
              <p className="kpi-detail">{occupancyRate}% occupied · {String(vacant) || "0"} vacant units</p>
            </div>
            <div className="kpi-card-footer">
              <span className="kpi-sparkline" aria-hidden="true">▁▂▃▅▆▇█▇▆▅▃▂▁</span>
              <span className="kpi-footnote">Requires follow-up</span>
            </div>
          </article>
        </div>
      </section>

      {/* Secondary KPIs - Portfolio Overview */}
      <section className="kpi-section secondary" aria-label="Portfolio Overview">
        <div className="kpi-grid secondary">
          <article className="kpi-card premium info">
            <div className="kpi-card-header">
              <div className="kpi-icon-wrapper blue">
                <Icon name={kpiIcons.properties} size={24} />
              </div>
            </div>
            <div className="kpi-card-body">
              <p className="kpi-label">Properties</p>
              <p className="kpi-value">{String(totalProperties) || "0"}</p>
              <p className="kpi-detail">Active properties in portfolio</p>
            </div>
          </article>

          <article className="kpi-card premium info">
            <div className="kpi-card-header">
              <div className="kpi-icon-wrapper blue">
                <Icon name={kpiIcons.units} size={24} />
              </div>
            </div>
            <div className="kpi-card-body">
              <p className="kpi-label">Units</p>
              <p className="kpi-value">{String(totalUnits) || "0"}</p>
              <p className="kpi-detail">{String(occupiedUnits) || "0"} occupied · {String(vacant) || "0"} vacant</p>
            </div>
          </article>

          <article className="kpi-card premium info">
            <div className="kpi-card-header">
              <div className="kpi-icon-wrapper blue">
                <Icon name={kpiIcons.tenants} size={24} />
              </div>
            </div>
            <div className="kpi-card-body">
              <p className="kpi-label">Active Tenants</p>
              <p className="kpi-value">{String(activeTenants) || "0"}</p>
              <p className="kpi-detail">Currently under lease</p>
            </div>
          </article>

          <article className="kpi-card premium info">
            <div className="kpi-card-header">
              <div className="kpi-icon-wrapper blue">
                <Icon name={kpiIcons.occupancy} size={24} />
              </div>
            </div>
            <div className="kpi-card-body">
              <p className="kpi-label">Occupancy Rate</p>
              <p className="kpi-value">{occupancyRate}%</p>
              <p className="kpi-detail">
                {occupancyRate >= 90 ? 'Strong' : occupancyRate < 70 ? 'Low' : 'Stable'}
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="dashboard-content-grid">
        <div className="dashboard-main">
          {/* Collection Chart - Enhanced */}
          <section className="chart-card premium">
            <div className="chart-header">
              <div>
                <h2 className="chart-title">Rent Collection Trend</h2>
                <p className="chart-subtitle">Monthly expected vs collected vs arrears (last 6 months)</p>
              </div>
              <div className="chart-actions">
                <button className="button button-ghost button-sm" aria-label="Download collection data">
                  <Icon name="download" size={14} />
                  <span>Export</span>
                </button>
                <button className="button button-ghost button-sm" aria-label="Refresh chart">
                  <Icon name="refresh" size={14} />
                </button>
              </div>
            </div>
            <div className="chart-wrapper">
              <CollectionChart data={firstValue(data, ["collection_trend"])} />
            </div>
            <div className="chart-legend">
              <div className="chart-legend-item"><span className="chart-legend-color" style={{background: "var(--green)"}}></span>Expected</div>
              <div className="chart-legend-item"><span className="chart-legend-color" style={{background: "var(--amber)"}}></span>Collected</div>
              <div className="chart-legend-item"><span className="chart-legend-color" style={{background: "var(--rust)"}}></span>Arrears</div>
            </div>
          </section>

          {/* Recent Activity */}
          <section className="activity-card premium">
            <div className="activity-header">
              <h2 className="activity-title">Recent Activity</h2>
              <Link className="text-link" href="/payments">View all payments</Link>
            </div>
            <div className="activity-list">
              {recent.length > 0 ? recent.slice(0, 5).map((payment, idx) => (
                <div key={stringValue(payment.id) || idx} className="activity-item premium">
                  <div className="activity-icon payment" aria-hidden="true">
                    <Icon name={activityIcons.payment} size={16} />
                  </div>
                  <div className="activity-content">
                    <div className="activity-main">Payment from {stringValue(payment.tenant_name) || "Unknown tenant"}</div>
                    <div className="activity-meta">
                      <span>{stringValue(payment.unit_code) || "—"}</span>
                      <span>{formatDate(payment.payment_date)}</span>
                      <span>{stringValue(payment.method) || "—"}</span>
                    </div>
                  </div>
                  <div className="activity-amount">{formatMoney(payment.amount)}</div>
                </div>
              )) : recentActivity.length > 0 ? recentActivity.slice(0, 5).map((activity, idx) => {
                const type = stringValue(activity.type);
                const iconName = type === "maintenance" ? "wrench" : type === "lease" ? "fileText" : "user";
                return (
                  <div key={stringValue(activity.id) || idx} className="activity-item premium">
                    <div className="activity-icon" style={{ background: "var(--blue-pale)", color: "var(--blue)" }} aria-hidden="true">
                      <Icon name={iconName} size={16} />
                    </div>
                    <div className="activity-content">
                      <div className="activity-main">{stringValue(activity.description) || "Activity recorded"}</div>
                      <div className="activity-meta">
                        <span>{formatDate(activity.created_at)}</span>
                      </div>
                    </div>
                  </div>
                );
              }) : (
                <div className="activity-item empty" style={{ justifyContent: "center", color: "var(--muted)" }}>
                  <Icon name="info" size={20} />
                  <span>No recent activity recorded</span>
                </div>
              )}
            </div>
          </section>
        </div>

        <aside className="dashboard-sidebar">
          {/* Quick Actions - Redesigned */}
          <section className="tools-section premium">
            <div className="section-header">
              <h2>Quick Actions</h2>
              <p className="section-description">Common property management tasks</p>
            </div>
            <div className="tools-grid">
              <Link className="tool-card" href="/properties">
                <div className="tool-icon" style={{ background: "var(--green-pale)", color: "var(--green)" }}>
                  <Icon name={quickActionIcons.addProperty} size={22} />
                </div>
                <div className="tool-content">
                  <h3>Add Property</h3>
                  <p>New building or complex</p>
                </div>
                <Icon name="chevronRight" size={18} className="tool-arrow" />
              </Link>
              <Link className="tool-card" href="/units">
                <div className="tool-icon" style={{ background: "var(--blue-pale)", color: "var(--blue)" }}>
                  <Icon name={quickActionIcons.addUnit} size={22} />
                </div>
                <div className="tool-content">
                  <h3>Add Unit</h3>
                  <p>New rental unit</p>
                </div>
                <Icon name="chevronRight" size={18} className="tool-arrow" />
              </Link>
              <Link className="tool-card" href="/tenants">
                <div className="tool-icon" style={{ background: "var(--amber-pale)", color: "var(--amber)" }}>
                  <Icon name={quickActionIcons.addTenant} size={22} />
                </div>
                <div className="tool-content">
                  <h3>Add Tenant</h3>
                  <p>New resident</p>
                </div>
                <Icon name="chevronRight" size={18} className="tool-arrow" />
              </Link>
              <Link className="tool-card" href="/leases">
                <div className="tool-icon" style={{ background: "var(--rust-pale)", color: "var(--rust)" }}>
                  <Icon name={quickActionIcons.createLease} size={22} />
                </div>
                <div className="tool-content">
                  <h3>Create Lease</h3>
                  <p>New agreement</p>
                </div>
                <Icon name="chevronRight" size={18} className="tool-arrow" />
              </Link>
              <Link className="tool-card" href="/payments">
                <div className="tool-icon" style={{ background: "#e8efff", color: "#3a7bd5" }}>
                  <Icon name={quickActionIcons.recordPayment} size={22} />
                </div>
                <div className="tool-content">
                  <h3>Record Payment</h3>
                  <p>Manual entry</p>
                </div>
                <Icon name="chevronRight" size={18} className="tool-arrow" />
              </Link>
              <Link className="tool-card" href="/maintenance">
                <div className="tool-icon" style={{ background: "var(--green-pale)", color: "var(--green)" }}>
                  <Icon name={quickActionIcons.maintenance} size={22} />
                </div>
                <div className="tool-content">
                  <h3>Maintenance</h3>
                  <p>Manage requests</p>
                </div>
                <Icon name="chevronRight" size={18} className="tool-arrow" />
              </Link>
            </div>
          </section>

          {/* Upcoming Lease Expirations */}
          <section className="activity-card premium">
            <div className="activity-header">
              <h2 className="activity-title">Lease Expirations</h2>
              <Link className="text-link" href="/leases">View all leases</Link>
            </div>
            <div className="activity-list">
              {expiringLeases.length > 0 ? expiringLeases.map((lease, idx) => {
                const daysLeft = Math.ceil((new Date(stringValue(lease.end_date)).getTime() - now) / (1000 * 60 * 60 * 24));
                const isUrgent = daysLeft <= 30;
                return (
                  <div key={stringValue(lease.id) || idx} className="activity-item premium">
                    <div className="activity-icon lease" aria-hidden="true">
                      <Icon name={activityIcons.lease} size={16} />
                    </div>
                    <div className="activity-content">
                      <div className="activity-main">{stringValue(lease.tenant_name) || "Unknown tenant"}</div>
                      <div className="activity-meta">
                        <span>{stringValue(lease.unit_code) || "—"}</span>
                        <span>Expires {formatDate(lease.end_date)}</span>
                      </div>
                    </div>
                    <div className="activity-amount" style={{ color: isUrgent ? "var(--rust)" : "var(--amber)" }}>
                      {daysLeft} days
                    </div>
                  </div>
                );
              }) : (
                <div className="activity-item empty success" style={{ justifyContent: "center", color: "var(--green)" }}>
                  <Icon name="checkCircle" size={20} />
                  <span>No upcoming expirations</span>
                </div>
              )}
            </div>
          </section>

          {/* Maintenance Alerts */}
          <section className="activity-card premium">
            <div className="activity-header">
              <h2 className="activity-title">Maintenance</h2>
              <Link className="text-link" href="/maintenance">View all</Link>
            </div>
            <div className="activity-list">
              {pendingMaintenance.length > 0 ? pendingMaintenance.map((req, idx) => (
                <div key={stringValue(req.id) || idx} className="activity-item premium">
                  <div className="activity-icon maintenance" aria-hidden="true">
                    <Icon name={activityIcons.maintenance} size={16} />
                  </div>
                  <div className="activity-content">
                    <div className="activity-main">{stringValue(req.category) || "Maintenance request"}</div>
                    <div className="activity-meta">
                      <span>{stringValue(req.tenant_name) || "Unknown tenant"}</span>
                      <span>{stringValue(req.unit_code) || "—"}</span>
                      <span className="status status-warm">{stringValue(req.status) || "Pending"}</span>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="activity-item empty success" style={{ justifyContent: "center", color: "var(--green)" }}>
                  <Icon name="checkCircle" size={20} />
                  <span>No pending maintenance</span>
                </div>
              )}
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}

// Simple SVG-based chart component
function CollectionChart({ data }: { data: unknown }) {
  const points = Array.isArray(data) ? data : [];
  if (points.length === 0) {
    return (
      <div className="chart-svg" style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)" }}>
        No trend data available
      </div>
    );
  }
  
  const width = "100%";
  const height = 280;
  const padding = { top: 20, right: 20, bottom: 40, left: 60 };
  const chartWidth = width === "100%" ? 800 : Number(width); // fallback for calculations
  const chartHeight = height - padding.top - padding.bottom;
  
  // Find min/max values
  const allValues = points.flatMap(p => [
    Number(p.expected) || 0,
    Number(p.collected) || 0,
    Number(p.arrears) || 0
  ]);
  const maxValue = Math.max(...allValues, 1);
  const minValue = 0;
  
  const xStep = chartWidth / Math.max(points.length - 1, 1);
  
  const getY = (value: number) => padding.top + chartHeight - ((value - minValue) / (maxValue - minValue)) * chartHeight;
  const getX = (index: number) => padding.left + index * xStep;
  
  return (
    <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" style={{ width: "100%", height: "100%" }}>
      <defs>
        <linearGradient id="expectedGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--green)" stopOpacity="0.3" />
          <stop offset="100%" stopColor="var(--green)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="collectedGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--amber)" stopOpacity="0.3" />
          <stop offset="100%" stopColor="var(--amber)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="arrearsGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--rust)" stopOpacity="0.2" />
          <stop offset="100%" stopColor="var(--rust)" stopOpacity="0" />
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
        d={`${points.map((p, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(Number(p.expected) || 0)}`).join(" ")} L ${getX(points.length - 1)} ${padding.top + chartHeight} L ${padding.left} ${padding.top + chartHeight} Z`}
        fill="url(#expectedGradient)"
        stroke="none"
      />
      <path
        d={`${points.map((p, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(Number(p.collected) || 0)}`).join(" ")} L ${getX(points.length - 1)} ${padding.top + chartHeight} L ${padding.left} ${padding.top + chartHeight} Z`}
        fill="url(#collectedGradient)"
        stroke="none"
      />
      <path
        d={`${points.map((p, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(Number(p.arrears) || 0)}`).join(" ")} L ${getX(points.length - 1)} ${padding.top + chartHeight} L ${padding.left} ${padding.top + chartHeight} Z`}
        fill="url(#arrearsGradient)"
        stroke="none"
      />
      
      {/* Lines */}
      <path
        d={points.map((p, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(Number(p.expected) || 0)}`).join(" ")}
        stroke="var(--green)"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={points.map((p, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(Number(p.collected) || 0)}`).join(" ")}
        stroke="var(--amber)"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={points.map((p, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(Number(p.arrears) || 0)}`).join(" ")}
        stroke="var(--rust)"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      
      {/* Points */}
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={getX(i)} cy={getY(Number(p.expected) || 0)} r="4" fill="var(--green)" stroke="var(--white)" strokeWidth="2" />
          <circle cx={getX(i)} cy={getY(Number(p.collected) || 0)} r="4" fill="var(--amber)" stroke="var(--white)" strokeWidth="2" />
          <circle cx={getX(i)} cy={getY(Number(p.arrears) || 0)} r="4" fill="var(--rust)" stroke="var(--white)" strokeWidth="2" />
        </g>
      ))}
    </svg>
  );
}

function formOptions(accountId?: string): Promise<FormOptions> {
  return Promise.all([
    api("/properties", {}, accountId),
    api("/units", {}, accountId),
    api("/tenants", {}, accountId),
  ]).then(([properties, units, tenants]) => ({
    properties: collection(properties, "properties"),
    units: collection(units, "units"),
    tenants: collection(tenants, "tenants"),
  }));
}
function optionsFor(field: FieldSpec, options: FormOptions): { value: string; label: string; disabled?: boolean }[] {
  if (field.select === "unitStatus") return [{ value: "vacant", label: "Vacant" }, { value: "maintenance", label: "Maintenance" }, { value: "occupied", label: "Occupied (set by an active lease)", disabled: true }];
  if (field.select === "properties") return options.properties.map(row => ({ value: stringValue(row.id), label: stringValue(row.name) || stringValue(row.id) })).filter(item => item.value);
  if (field.select === "units") return options.units.filter(row => stringValue(row.status).toLowerCase() === "vacant").map(row => ({ value: stringValue(row.id), label: `${stringValue(row.code)} · ${stringValue(row.property_name)}` })).filter(item => item.value);
  if (field.select === "tenants") return options.tenants.map(row => ({ value: stringValue(row.id), label: stringValue(row.full_name) || stringValue(row.id) })).filter(item => item.value);
  return [];
}

function EntityForm({ spec, initial, options, optionsLoading, onCancel, onSaved }: { spec: EntitySpec; initial?: JsonRecord; options: FormOptions; optionsLoading: boolean; onCancel: () => void; onSaved: (values: Record<string, string>) => void }) {
  const fields = useMemo(() => spec.fields.filter(field => !(initial && (field.name === "password" || field.editable === false))), [initial, spec]);
  const schema = useMemo(() => z.object(Object.fromEntries(fields.map(field => [field.name, field.required ? z.string().trim().min(field.minLength ?? 1, field.minLength ? `Use at least ${field.minLength} characters` : `${field.label} is required`) : z.string()]))), [fields]);
  const form = useForm<Record<string, string>>({ resolver: zodResolver(schema) as Resolver<Record<string, string>>, defaultValues: Object.fromEntries(fields.map(field => [field.name, stringValue(initial?.[field.name])])) });
  return <form className="inline-form" onSubmit={form.handleSubmit(onSaved)}><div className="form-grid">
    {fields.map(field => <Field key={field.name} label={field.label} hint={field.hint} error={form.formState.errors[field.name]?.message as string | undefined}>
      {field.select ? <select disabled={optionsLoading} {...form.register(field.name)}><option value="">{optionsLoading ? "Loading choices…" : "Choose an option"}</option>{optionsFor(field, options).map(option => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}</select>
        : <input type={field.type ?? "text"} min={field.type === "number" ? "0" : undefined} max={field.name === "due_day" ? "31" : undefined} step={field.type === "number" ? "any" : undefined} autoComplete={field.type === "password" ? "new-password" : undefined} {...form.register(field.name)} />}
    </Field>)}
  </div><div className="form-actions"><button type="button" className="button button-outline" onClick={onCancel}>Cancel</button><button className="button button-primary" disabled={form.formState.isSubmitting}>{initial ? "Save changes" : `Add ${spec.singular}`}</button></div></form>;
}

function EntityManager({ name }: { name: keyof typeof specs }) {
  const spec = specs[name];
  const { managedAccount } = useAccountContext();
  const accountId = managedAccount?.id;
  const query = useList(spec.key, spec.endpoint, spec.key, accountId);
  const client = useQueryClient();
  const [editing, setEditing] = useState<JsonRecord | null | "new">(null);
  const [error, setError] = useState("");
  const needsOptions = name === "units" || name === "leases";
  const optionsQuery = useQuery<FormOptions>({ queryKey: ["form-options", accountId], queryFn: () => formOptions(accountId), enabled: needsOptions });
  const options = optionsQuery.data ?? { properties: [], units: [], tenants: [] };
  const save = useMutation({
    mutationFn: ({ values, id }: { values: Record<string, string>; id?: string }) => {
      const body: JsonRecord = {};
      for (const [key, value] of Object.entries(values)) {
        const field = spec.fields.find(item => item.name === key);
        body[key] = value === "" ? null : field?.type === "number" ? Number(value) : value;
      }
      return api(id ? `${spec.endpoint}/${encodeURIComponent(id)}` : spec.endpoint, { method: id ? "PATCH" : "POST", body: JSON.stringify(body) }, accountId);
    },
    onSuccess: async () => {
      setError(""); setEditing(null);
      await Promise.all([client.invalidateQueries({ queryKey: [spec.key, accountId] }), client.invalidateQueries({ queryKey: ["form-options", accountId] }), client.invalidateQueries({ queryKey: ["dashboard", accountId] })]);
    },
    onError: error => setError((error as Error).message),
  });
  const remove = useMutation({
    mutationFn: (id: string) => api(`${spec.endpoint}/${encodeURIComponent(id)}`, { method: "DELETE" }, accountId),
    onSuccess: async () => { await client.invalidateQueries({ queryKey: [spec.key, accountId] }); await client.invalidateQueries({ queryKey: ["form-options", accountId] }); },
    onError: error => setError((error as Error).message),
  });
  const onSaved = (values: Record<string, string>) => {
    const id = editing && editing !== "new" ? stringValue(editing.id) : undefined;
    save.mutate({ values, id });
  };
  const initial = editing && editing !== "new" ? editing : undefined;
  return <>
    <Header eyebrow="RECORDS" title={spec.title} description={`Manage live ${spec.title.toLowerCase()} records. Changes are saved through the API.`} action={<button className="button button-primary" onClick={() => { setError(""); setEditing("new"); }}>＋ Add {spec.singular}</button>} />
    {error && <div className="notice notice-error" role="alert">{error}</div>}
    <Panel title={`${spec.title} register`} aside={<span className="muted">{query.data ? `${query.data.length} records` : "Live records"}</span>}>
      {editing && <EntityForm key={editing === "new" ? "new" : stringValue(editing.id)} spec={spec} initial={initial} options={options} optionsLoading={needsOptions && optionsQuery.isPending} onCancel={() => setEditing(null)} onSaved={onSaved} />}
      {query.isPending ? <Loading label={`Loading ${spec.title.toLowerCase()}`} /> : query.isError ? <QueryError error={query.error} retry={() => query.refetch()} /> :
        <Table rows={query.data ?? []} columns={spec.columns} emptyTitle={`No ${spec.title.toLowerCase()} yet`} emptyDetail={`Create the first ${spec.singular} record when you're ready. No sample records are shown.`} actions={row => <div className="row-actions">
          {spec.editable && <button className="row-action" onClick={() => { setError(""); setEditing(row); }}>Edit</button>}
          {spec.deletable && <button className="row-action danger" onClick={() => { const id = stringValue(row.id); if (id && window.confirm(`Delete this ${spec.singular}? This action cannot be undone.`)) remove.mutate(id); }}>Delete</button>}
        </div>} />}
    </Panel>
  </>;
}

function Ledger() {
  const { managedAccount } = useAccountContext();
  const accountId = managedAccount?.id;
  const invoices = useList("invoices", "/invoices", "invoices", accountId);
  const payments = useList("payments", "/payments", "payments", accountId);
  const arrears = useList("arrears", "/arrears", "arrears", accountId);
  if (invoices.isPending || payments.isPending || arrears.isPending) return <><Header eyebrow="RENT RECORDS" title="Invoice ledger" description="Account-scoped invoices, completed payments, running balances and overdue items." /><Loading label="Loading ledger and arrears" /></>;
  if (invoices.isError) return <><Header eyebrow="RENT RECORDS" title="Invoice ledger" description="Account-scoped invoices and payment history." /><QueryError error={invoices.error} retry={() => invoices.refetch()} /></>;
  if (payments.isError) return <><Header eyebrow="RENT RECORDS" title="Invoice ledger" description="Account-scoped invoices and payment history." /><QueryError error={payments.error} retry={() => payments.refetch()} /></>;
  if (arrears.isError) return <><Header eyebrow="RENT RECORDS" title="Invoice ledger" description="Account-scoped invoices and payment history." /><QueryError error={arrears.error} retry={() => arrears.refetch()} /></>;
  const entries = buildTenantLedger(invoices.data ?? [], payments.data ?? []);
  return <>
    <Header eyebrow="RENT RECORDS" title="Invoice ledger" description="Running tenant balances from invoices and completed payments. Unmatched or pending receipts are not treated as money collected." />
    <Panel title="Ledger & running balances" aside={<span className="muted">Amounts in KES · balances reset per tenant</span>}>
      <Table rows={entries} columns={["_date", "entry_type", "period", "tenant_name", "unit_code", "amount", "running_balance", "status"]} emptyTitle="No ledger entries" emptyDetail="Invoices and completed payments will appear here when returned by the API." />
    </Panel>
    <Panel title="Overdue invoices" aside={<span className="muted">Days past due · partial balances included</span>}>
      <Table rows={arrears.data ?? []} columns={["tenant_name", "unit_code", "period", "due_date", "amount", "paid_amount", "balance", "days_overdue"]} emptyTitle="No overdue invoices" emptyDetail="Invoices with a positive balance past their due date will appear here." />
    </Panel>
  </>;
}

function Payments({ review = false }: { review?: boolean }) {
  const { managedAccount } = useAccountContext();
  const accountId = managedAccount?.id;
  const query = useList(review ? "unmatched" : "payments", review ? "/payments/unmatched" : "/payments", "payments", accountId);
  const units = useList("units", "/units", "units", accountId);
  const tenants = useList("tenants", "/tenants", "tenants", accountId);
  const client = useQueryClient();
  const [assign, setAssign] = useState<{ id: string; unit: string } | null>(null);
  const [recordOpen, setRecordOpen] = useState(false);
  const [tenantId, setTenantId] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("cash");
  const [notes, setNotes] = useState("");
  const [notice, setNotice] = useState("");
  const refreshRecords = async () => Promise.all([
    client.invalidateQueries({ queryKey: ["unmatched", accountId] }),
    client.invalidateQueries({ queryKey: ["payments", accountId] }),
    client.invalidateQueries({ queryKey: ["invoices", accountId] }),
    client.invalidateQueries({ queryKey: ["arrears", accountId] }),
    client.invalidateQueries({ queryKey: ["dashboard", accountId] }),
  ]);
  const assignment = useMutation({
    mutationFn: ({ id, unit_id }: { id: string; unit_id: string }) => api(`/payments/${encodeURIComponent(id)}/assign`, { method: "POST", body: JSON.stringify({ unit_id }) }, accountId),
    onSuccess: async () => { setNotice("Payment assigned to the unit's active tenant and allocated by the ledger."); setAssign(null); await refreshRecords(); },
    onError: error => setNotice((error as Error).message),
  });
  const manualPayment = useMutation({
    mutationFn: () => api("/payments", { method: "POST", body: JSON.stringify({ tenant_id: tenantId, amount: Number(amount), method, notes }) }, accountId),
    onSuccess: async () => { setNotice("Payment recorded and allocated to the tenant ledger."); setRecordOpen(false); setTenantId(""); setAmount(""); setNotes(""); await refreshRecords(); },
    onError: error => setNotice((error as Error).message),
  });
  const occupiedUnits = (units.data ?? []).filter(unit => stringValue(unit.status).toLowerCase() === "occupied");
  return <>
    <Header eyebrow="COLLECTIONS" title={review ? "Payment review" : "Payments"} description={review ? "Assign a payment only after confirming the matching occupied unit." : "View M-Pesa and manual payment records for this landlord account."} action={review ? <Link className="button button-outline" href="/payments">Payment history</Link> : <><button className="button button-outline" onClick={() => { setNotice(""); setRecordOpen(value => !value); }}>Record manual payment</button><Link className="button button-primary" href="/payments/review">Review unmatched</Link></>} />
    {notice && <div className={`notice ${assignment.isError || manualPayment.isError ? "notice-error" : "notice-success"}`} role="status">{notice}</div>}
    {!review && recordOpen && <Panel title="Record a payment" aside={<span className="muted">Cash, bank or other</span>}>
      <form className="inline-form" onSubmit={event => { event.preventDefault(); manualPayment.mutate(); }}>
        <div className="form-grid">
          <Field label="Tenant"><select required value={tenantId} onChange={event => setTenantId(event.target.value)}><option value="">Choose a tenant</option>{(tenants.data ?? []).map(tenant => <option key={stringValue(tenant.id)} value={stringValue(tenant.id)}>{stringValue(tenant.full_name)} · {stringValue(tenant.phone)}</option>)}</select></Field>
          <Field label="Amount (KES)"><input required type="number" min="0.01" step="0.01" value={amount} onChange={event => setAmount(event.target.value)} /></Field>
          <Field label="Method"><select value={method} onChange={event => setMethod(event.target.value)}><option value="cash">Cash</option><option value="bank">Bank</option><option value="other">Other</option></select></Field>
          <Field label="Notes"><input value={notes} onChange={event => setNotes(event.target.value)} /></Field>
        </div>
        {tenants.isError && <QueryError error={tenants.error} retry={() => tenants.refetch()} />}
        <div className="form-actions"><button type="button" className="button button-outline" onClick={() => setRecordOpen(false)}>Cancel</button><button className="button button-primary" disabled={manualPayment.isPending || !tenantId || !amount}>{manualPayment.isPending ? "Recording…" : "Record payment"}</button></div>
      </form>
    </Panel>}
    <Panel title={review ? "Unmatched queue" : "Payment history"} aside={<span className="muted">{review ? "Needs an account-side unit match" : "Live API records"}</span>}>
      {query.isPending ? <Loading label="Loading payment records" /> : query.isError ? <QueryError error={query.error} retry={() => query.refetch()} /> : <Table rows={query.data ?? []} columns={["payment_date", "tenant_name", "unit_code", "amount", "method", "receipt_number", "status"]} emptyTitle={review ? "No unmatched payments" : "No payment records"} emptyDetail={review ? "There are no account-linked payments waiting for assignment." : "Payment history will appear here when recorded by the API."} actions={review ? row => <button className="row-action" onClick={() => setAssign({ id: stringValue(row.id), unit: "" })}>Assign unit</button> : undefined} />}
    </Panel>
    {assign && <Panel title="Confirm payment allocation" aside={<button className="text-button" onClick={() => setAssign(null)}>Cancel</button>}>
      <form className="inline-form" onSubmit={event => { event.preventDefault(); if (assign.unit) assignment.mutate({ id: assign.id, unit_id: assign.unit }); }}>
        <p>This payment will be assigned to the active tenant of the selected unit, then allocated to outstanding invoices. Any excess remains as tenant credit.</p>
        <Field label="Occupied unit" hint="Only units with an active lease are accepted by the API."><select required value={assign.unit} onChange={event => setAssign({ ...assign, unit: event.target.value })}><option value="">Choose a unit</option>{occupiedUnits.map(unit => <option key={stringValue(unit.id)} value={stringValue(unit.id)}>{stringValue(unit.code)} · {stringValue(unit.property_name)}</option>)}</select></Field>
        {units.isError && <QueryError error={units.error} retry={() => units.refetch()} />}
        <div className="form-actions"><button className="button button-primary" disabled={!assign.unit || assignment.isPending}>{assignment.isPending ? "Assigning…" : "Confirm assignment"}</button></div>
      </form>
    </Panel>}
  </>;
}

function Reports() {
  const { managedAccount } = useAccountContext();
  const accountId = managedAccount?.id;
  const collectionsUrl = accountId ? `${apiUrl("/reports/collections.csv")}?account_id=${accountId}` : apiUrl("/reports/collections.csv");
  const arrearsUrl = accountId ? `${apiUrl("/reports/arrears.csv")}?account_id=${accountId}` : apiUrl("/reports/arrears.csv");
  return <><Header eyebrow="ACCOUNT REPORTS" title="Reports" description="Download account-backed CSV files for a selected collection month and current arrears." /><div className="report-links"><div className="report-card"><strong>Monthly collection</strong><span>Completed collection transactions for the chosen month (defaults to the current month).</span><a href={collectionsUrl} download>Download collections CSV ↗</a></div><div className="report-card"><strong>Arrears register</strong><span>Open invoice balances with the number of days overdue.</span><a href={arrearsUrl} download>Download arrears CSV ↗</a></div></div><p className="side-note" style={{ marginTop: 18 }}>Report downloads use your account session and include only records in this landlord account.</p></>;
}

function TenantHome({ paymentsOnly = false }: { paymentsOnly?: boolean }) {
  const invoices = useList("invoices", "/invoices", "invoices");
  const payments = useList("payments", "/payments", "payments");
  const dashboard = useQuery({
    queryKey: ["tenant-dashboard"],
    queryFn: () => api("/dashboard"),
    staleTime: 60_000,
  });
  const dash = asRecord(dashboard.data);
  const client = useQueryClient();
  const [form, setForm] = useState(false);
  const [message, setMessage] = useState("");
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [invoiceId, setInvoiceId] = useState("");
  const stk = useMutation({
    mutationFn: () => api("/payments/stk-push", { method: "POST", body: JSON.stringify({ phone, amount: Number(amount), invoice_id: invoiceId }) }),
    onSuccess: async () => { setMessage("Payment request sent. Follow the prompt on your phone to complete payment."); setForm(false); await Promise.all([client.invalidateQueries({ queryKey: ["payments"] }), client.invalidateQueries({ queryKey: ["invoices"] })]); },
    onError: error => setMessage((error as Error).message),
  });
  const outstanding = (invoices.data ?? []).reduce((sum, row) => {
    const value = Number(rowValue(row, "balance") ?? (Number(row.amount ?? 0) - Number(row.paid_amount ?? 0)));
    return sum + (Number.isFinite(value) ? Math.max(0, value) : 0);
  }, 0);
  const payableInvoices = (invoices.data ?? []).filter(invoice => Number(rowValue(invoice, "balance") ?? (Number(invoice.amount ?? 0) - Number(invoice.paid_amount ?? 0))) > 0);
  
  // Handle error states first
  if (dashboard.isError) return <><Header eyebrow="TENANT ACCOUNT" title={paymentsOnly ? "Your payments" : "Your rent account"} description={paymentsOnly ? "Your own payment history and receipts." : "Your balance, invoices and payment activity."} /><QueryError error={dashboard.error} retry={() => dashboard.refetch()} /></>;
  if (invoices.isError) return <><Header eyebrow="TENANT ACCOUNT" title={paymentsOnly ? "Your payments" : "Your rent account"} description={paymentsOnly ? "Your own payment history and receipts." : "Your balance, invoices and payment activity."} /><QueryError error={invoices.error} retry={() => invoices.refetch()} /></>;
  if (payments.isError) return <><Header eyebrow="TENANT ACCOUNT" title={paymentsOnly ? "Your payments" : "Your rent account"} description={paymentsOnly ? "Your own payment history and receipts." : "Your balance, invoices and payment activity."} /><QueryError error={payments.error} retry={() => payments.refetch()} /></>;
  
  // Show skeleton while loading
  if (dashboard.isPending || invoices.isPending || payments.isPending) {
    return <TenantSkeleton />;
  }
  
  const rentAmount = dash?.rent_amount != null ? formatMoney(Number(dash.rent_amount)) : "—";
  const leaseStatus = stringValue(dash?.lease_status) || "—";
  const leaseEnd = dash?.lease_end ? `Expires ${stringValue(dash.lease_end)}` : "";
  const maintenancePending = dash?.maintenance ? String((dash.maintenance as { pending?: number }).pending ?? 0) : "0";
  
  return <>
    <Header eyebrow="TENANT ACCOUNT" title={paymentsOnly ? "Your payments" : "Your rent account"} description={paymentsOnly ? "Your own payment history and receipts." : "Your balance, invoices and payment activity."} action={!paymentsOnly && <button className="button button-primary" onClick={() => { setMessage(""); setForm(value => !value); }}>Pay by M-Pesa</button>} />
    
    {!paymentsOnly && (
      <>
        {/* Balance Card */}
        <div className="tenant-balance-card">
          <div className="tenant-balance-header">
            <span className="tenant-balance-label">Outstanding Balance</span>
          </div>
          <div className="tenant-balance-value">{formatMoney(outstanding)}</div>
          <div className="tenant-balance-meta">
            <div className="tenant-balance-meta-item">
              <span className="tenant-balance-meta-label">Monthly Rent</span>
              <span className="tenant-balance-meta-value">{rentAmount}</span>
            </div>
            <div className="tenant-balance-meta-item">
              <span className="tenant-balance-meta-label">Lease Status</span>
              <span className="tenant-balance-meta-value">{leaseStatus}</span>
            </div>
            <div className="tenant-balance-meta-item">
              <span className="tenant-balance-meta-label">Pending Maintenance</span>
              <span className="tenant-balance-meta-value">{maintenancePending}</span>
            </div>
          </div>
        </div>

        {/* Property & Unit Info */}
        <section className="tenant-property-card">
          <div className="tenant-property-header">
            <h2 className="tenant-property-title">Your Tenancy</h2>
          </div>
          <div className="tenant-property-grid">
            <div className="tenant-property-item">
              <span className="tenant-property-item-label">Property</span>
              <span className="tenant-property-item-value">{stringValue(dash?.property_name) || "—"}</span>
            </div>
            <div className="tenant-property-item">
              <span className="tenant-property-item-label">Address</span>
              <span className="tenant-property-item-value">{stringValue(dash?.property_address) || "—"}</span>
            </div>
            <div className="tenant-property-item">
              <span className="tenant-property-item-label">Unit</span>
              <span className="tenant-property-item-value">{stringValue(dash?.unit_code) || "—"}</span>
            </div>
            <div className="tenant-property-item">
              <span className="tenant-property-item-label">Lease</span>
              <span className="tenant-property-item-value">{leaseStatus} {leaseEnd && `· ${leaseEnd}`}</span>
            </div>
          </div>
        </section>

        {/* Quick Stats - Premium KPI Cards */}
        <div className="tenant-kpi-grid">
          <div className="kpi-card premium">
            <div className="kpi-card-header">
              <div className="kpi-icon-wrapper blue">
                <Icon name="fileText" size={20} />
              </div>
              <div className="kpi-trend-indicator positive">
                <Icon name="trendingUp" size={12} />
                <span>All invoices</span>
              </div>
            </div>
            <div className="kpi-card-body">
              <span className="kpi-value-large">{invoices.data ? String(invoices.data.length) : "0"}</span>
              <span className="kpi-label-large">Total Invoices</span>
            </div>
            <div className="kpi-card-footer">
              <span className="kpi-detail">View all invoices</span>
            </div>
          </div>
          <div className="kpi-card premium">
            <div className="kpi-card-header">
              <div className="kpi-icon-wrapper green">
                <Icon name="checkCircle" size={20} />
              </div>
              <div className="kpi-trend-indicator positive">
                <Icon name="trendingUp" size={12} />
                <span>Completed</span>
              </div>
            </div>
            <div className="kpi-card-body">
              <span className="kpi-value-large">{payments.data ? String(payments.data.length) : "0"}</span>
              <span className="kpi-label-large">Payments Made</span>
            </div>
            <div className="kpi-card-footer">
              <span className="kpi-detail">Completed payments</span>
            </div>
          </div>
          <div className="kpi-card premium">
            <div className="kpi-card-header">
              <div className="kpi-icon-wrapper amber">
                <Icon name="wrench" size={20} />
              </div>
              <div className="kpi-trend-indicator">
                <Icon name="alertCircle" size={12} />
                <span>Pending</span>
              </div>
            </div>
            <div className="kpi-card-body">
              <span className="kpi-value-large">{maintenancePending}</span>
              <span className="kpi-label-large">Maintenance</span>
            </div>
            <div className="kpi-card-footer">
              <span className="kpi-detail">Pending requests</span>
            </div>
          </div>
          <div className="kpi-card premium">
            <div className="kpi-card-header">
              <div className="kpi-icon-wrapper blue">
                <Icon name="history" size={20} />
              </div>
              <div className="kpi-trend-indicator positive">
                <Icon name="trendingUp" size={12} />
                <span>History</span>
              </div>
            </div>
            <div className="kpi-card-body">
              <span className="kpi-value-large">{payments.data ? String(payments.data.length) : "0"}</span>
              <span className="kpi-label-large">Payment History</span>
            </div>
            <div className="kpi-card-footer">
              <span className="kpi-detail">View all records</span>
            </div>
          </div>
        </div>
      </>
    )}

    {message && <div className={`notice ${stk.isError ? "notice-error" : "notice-success"}`} role="status">{message}</div>}
    {form && <Panel title="M-Pesa payment request" aside={<button className="text-button" onClick={() => setForm(false)}>Close</button>}>
      <form className="inline-form" onSubmit={event => { event.preventDefault(); stk.mutate(); }}>
        <div className="form-grid"><Field label="Phone number" hint="Use the phone number registered with M-Pesa."><input type="tel" required autoComplete="tel" placeholder="07… or 2547…" value={phone} onChange={event => setPhone(event.target.value)} /></Field>
          <Field label="Amount (KES)" hint="Whole shillings only. Any overpayment is carried as account credit."><input type="number" required min="1" step="1" value={amount} onChange={event => setAmount(event.target.value)} /></Field>
          <Field label="Invoice"><select required value={invoiceId} onChange={event => setInvoiceId(event.target.value)}><option value="">Choose an open invoice</option>{payableInvoices.map(invoice => <option key={stringValue(invoice.id)} value={stringValue(invoice.id)}>{stringValue(invoice.period) || stringValue(invoice.id)} · balance {formatMoney(rowValue(invoice, "balance") ?? (Number(invoice.amount ?? 0) - Number(invoice.paid_amount ?? 0)))}</option>)}</select></Field>
        </div>
        <div className="form-actions"><button className="button button-primary" disabled={stk.isPending || payableInvoices.length === 0 || !invoiceId}>{stk.isPending ? "Sending request…" : "Request M-Pesa payment"}</button></div>
      </form>
    </Panel>}
    <div className="content-grid">
      <div>
        <Panel title={paymentsOnly ? "Payment history" : "Invoices & balances"}>
          {paymentsOnly ? (
            <Table rows={payments.data ?? []} columns={["payment_date", "amount", "method", "receipt_number", "status"]} emptyTitle="No payments recorded" emptyDetail="Your receipts and payment records will appear here when available." />
          ) : (
            <Table rows={invoices.data ?? []} columns={["period", "due_date", "amount", "paid_amount", "balance", "status"]} emptyTitle="No invoices available" emptyDetail="Your invoice history will appear here when available from the API." />
          )}
        </Panel>
      </div>
      {!paymentsOnly && (
        <div>
          <Panel title="Recent payments">
            <Table rows={(payments.data ?? []).slice(0, 5)} columns={["payment_date", "amount", "receipt_number", "status"]} emptyTitle="No payment history" emptyDetail="Completed payments and receipts will show here." />
            <div style={{ padding: "0 18px 17px" }}><Link className="text-link" href="/tenant/payments">Full payment history →</Link></div>
          </Panel>
        </div>
      )}
    </div>
  </>;
}


// ============================================================================
// Maintenance Management Screens
// ============================================================================

const MAINTENANCE_CATEGORIES = [
  { value: "plumbing", label: "Plumbing" },
  { value: "electrical", label: "Electrical" },
  { value: "security", label: "Security" },
  { value: "general_repair", label: "General repair" },
  { value: "other", label: "Other" },
];

function categoryLabel(value: unknown): string {
  const found = MAINTENANCE_CATEGORIES.find(c => c.value === value);
  return found ? found.label : stringValue(value);
}

function TenantMaintenance() {
  const pathname = usePathname();
  const session = useSession(pathname);
  const requests = useList("maintenance-requests", "/maintenance/requests", "maintenance-requests");
  const client = useQueryClient();
  const [submitting, setSubmitting] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [category, setCategory] = useState("plumbing");
  const [description, setDescription] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [unitId, setUnitId] = useState("");
  const [leaseId, setLeaseId] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [notice, setNotice] = useState("");

  const properties = useList("maintenance-properties", "/properties", "properties");
  const units = useList("maintenance-units", "/units", "units");

  const submit = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      formData.append("category", category);
      formData.append("description", description);
      formData.append("property_id", propertyId);
      if (unitId) formData.append("unit_id", unitId);
      if (leaseId) formData.append("lease_id", leaseId);
      if (imageFile) formData.append("image", imageFile);
      return api("/maintenance/requests", { method: "POST", body: formData });
    },
    onSuccess: async () => {
      setNotice("Maintenance request submitted. You’ll receive a reference number.");
      setFormOpen(false);
      setCategory("plumbing"); setDescription(""); setPropertyId(""); setUnitId(""); setLeaseId(""); setImageFile(null);
      await client.invalidateQueries({ queryKey: ["maintenance-requests"] });
    },
    onError: error => setNotice((error as Error).message),
  });

  if (session.isPending) return <Loading label="Checking your session" />;
  if (session.isError) return <QueryError error={session.error} retry={() => session.refetch()} />;

  return <>
    <Header eyebrow="TENANT MAINTENANCE" title="Maintenance requests" description="Report an issue with your unit and track its progress." action={<button className="button button-primary" onClick={() => { setNotice(""); setFormOpen(value => !value); }}>＋ Report an issue</button>} />
    {notice && <div className={`notice ${submitting ? "notice-error" : "notice-success"}`} role="status">{notice}</div>}
    {formOpen && <Panel title="Submit a maintenance request" aside={<button className="text-button" onClick={() => setFormOpen(false)}>Close</button>}>
      <form className="inline-form" onSubmit={event => { event.preventDefault(); setSubmitting(true); submit.mutate(); }}>
        <div className="form-grid">
          <Field label="Category" hint="What kind of issue is this?"><select required value={category} onChange={event => setCategory(event.target.value)}>{MAINTENANCE_CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}</select></Field>
          <Field label="Description" hint="Describe the issue in detail."><textarea required rows={4} value={description} onChange={event => setDescription(event.target.value)} /></Field>
          <Field label="Property" hint="Select the property this request is about."><select required value={propertyId} onChange={event => setPropertyId(event.target.value)}><option value="">Choose a property</option>{(properties.data ?? []).map(row => <option key={stringValue(row.id)} value={stringValue(row.id)}>{stringValue(row.name)}</option>)}</select></Field>
          <Field label="Unit" hint="Optional: the specific unit."><select value={unitId} onChange={event => setUnitId(event.target.value)}><option value="">None specified</option>{(units.data ?? []).map(row => <option key={stringValue(row.id)} value={stringValue(row.id)}>{stringValue(row.code)}</option>)}</select></Field>
          <Field label="Lease" hint="Optional: your active lease reference."><select value={leaseId} onChange={event => setLeaseId(event.target.value)}><option value="">None specified</option></select></Field>
          <Field label="Photo (optional)" hint="JPEG, PNG or WebP, up to 5 MB."><input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => { const file = event.target.files?.[0] ?? null; setImageFile(file); }} /></Field>
        </div>
        {requests.isError && <QueryError error={requests.error} retry={() => requests.refetch()} />}
        <div className="form-actions"><button type="button" className="button button-outline" onClick={() => setFormOpen(false)}>Cancel</button><button className="button button-primary" disabled={submit.isPending || !description || !propertyId}>{submit.isPending ? "Submitting…" : "Submit request"}</button></div>
      </form>
    </Panel>}
    <Panel title="Your maintenance requests" aside={<span className="muted">{requests.data ? `${requests.data.length} requests` : "Live records"}</span>}>
      {requests.isPending ? <Loading label="Loading your requests" /> : requests.isError ? <QueryError error={requests.error} retry={() => requests.refetch()} /> : <Table rows={requests.data ?? []} columns={["reference", "category", "status", "priority", "created_at"]} emptyTitle="No maintenance requests" emptyDetail="Submit your first maintenance request using the form above." actions={row => <Link className="row-action" href={`/maintenance/${stringValue(row.id)}`}>View</Link>} />}
    </Panel>
  </>;
}

function MaintenanceRequestDetail() {
  // This is a placeholder; the actual detail page uses a route param handled
  // by the Next.js page component which passes the request ID.
  return <><Header eyebrow="MAINTENANCE" title="Request details" description="View the full history, comments and status of a maintenance request." /><Loading label="Loading request details" /></>;
}

function LandlordMaintenance() {
  const { managedAccount } = useAccountContext();
  const accountId = managedAccount?.id;
  const requests = useList("landlord-maintenance", "/maintenance/requests", "maintenance-requests", accountId);
  const client = useQueryClient();
  const [notice, setNotice] = useState("");

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => api(`/maintenance/requests/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status }) }, accountId),
    onSuccess: async () => { setNotice("Request status updated."); await client.invalidateQueries({ queryKey: ["landlord-maintenance", accountId] }); },
    onError: error => setNotice((error as Error).message),
  });

  return <>
    <Header eyebrow="MAINTENANCE MANAGEMENT" title="All maintenance requests" description="View, assign and resolve maintenance requests for your properties." />
    {notice && <div className="notice notice-success" role="status">{notice}</div>}
    <Panel title="Maintenance requests" aside={<span className="muted">{requests.data ? `${requests.data.length} requests` : "Live records"}</span>}>
      {requests.isPending ? <Loading label="Loading requests" /> : requests.isError ? <QueryError error={requests.error} retry={() => requests.refetch()} /> : <Table rows={requests.data ?? []} columns={["reference", "tenant_name", "property_name", "unit_code", "category", "status", "created_at"]} emptyTitle="No maintenance requests" emptyDetail="Tenant maintenance requests will appear here." actions={row => <div className="row-actions"><Link className="row-action" href={`/maintenance/${stringValue(row.id)}`}>View</Link>{stringValue(row.status) === "submitted" && <button className="row-action" onClick={() => { updateStatus.mutate({ id: stringValue(row.id), status: "under_review" }); }}>Review</button>}</div>} />}
    </Panel>
  </>;
}

export function Screen({ kind }: { kind: ScreenKind }) {
  const pathname = usePathname();
  const session = useSession(pathname);
  if (session.isPending) return <Loading label="Checking your account role" />;
  if (session.isError) return <QueryError error={session.error} retry={() => session.refetch()} />;
  const role = stringValue(session.data?.role ?? asRecord(session.data?.user)?.role).toLowerCase();
  const tenant = role === "tenant";
  const tenantScreen = kind === "tenant" || kind === "tenantPayments";
  if (tenant && !tenantScreen) return <div className="session-loading"><h1>This view isn’t available for your account.</h1><p className="muted">Tenant accounts can only view their own balance, invoices, payment history and M-Pesa payment form.</p><Link className="button button-outline" href="/tenant">Go to your account</Link></div>;
  if (!tenant && tenantScreen) return <div className="session-loading"><h1>Tenant account view</h1><p className="muted">This page is available to a tenant account.</p><Link className="button button-outline" href="/dashboard">Go to dashboard</Link></div>;
  if (tenant) return <TenantHome paymentsOnly={kind === "tenantPayments"} />;
  switch (kind) {
    case "dashboard": return <Dashboard />;
    case "properties": case "units": case "tenants": case "leases": return <EntityManager name={kind} />;
    case "ledger": return <Ledger />;
    case "payments": return <Payments />;
    case "review": return <Payments review />;
    case "reports": return <Reports />;
    case "maintenance": return <TenantMaintenance />;
    case "maintenanceDetail": return <MaintenanceRequestDetail />;
    case "maintenanceManage": return <LandlordMaintenance />;
    default: return <TenantHome paymentsOnly={kind === "tenantPayments"} />;
  }
}
