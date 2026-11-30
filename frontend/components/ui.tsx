import type { ReactNode, ButtonHTMLAttributes } from "react";

export function Loading({ label = "Loading account data" }: { label?: string }) {
  return <div className="state-line" role="status"><span className="spinner" aria-hidden="true" />{label}…</div>;
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <div className="notice notice-error" role="alert"><span>{message}</span>{onRetry && <button className="text-button" onClick={onRetry}>Try again</button>}</div>;
}

export function EmptyState({ title, detail, children }: { title: string; detail: string; children?: ReactNode }) {
  return <div className="empty-state"><span className="empty-rule" aria-hidden="true" /><h3>{title}</h3><p>{detail}</p>{children}</div>;
}

export function StatusPill({ value }: { value: unknown }) {
  const label = typeof value === "string" ? value.replaceAll("_", " ") : "Unknown";
  const normalized = label.toLowerCase();
  const kind = /paid|active|occupied|complete|collected|settled/.test(normalized) ? "good" : /pending|due|vacant|unmatched|review|partial/.test(normalized) ? "warm" : /fail|overdue|inactive|cancel/.test(normalized) ? "bad" : "neutral";
  return <span className={`status status-${kind}`}>{label}</span>;
}

export function Field({ label, error, children, hint }: { label: string; error?: string; children: ReactNode; hint?: string }) {
  return <label className="field"><span className="field-label">{label}</span>{children}{hint && <span className="field-hint">{hint}</span>}{error && <span className="field-error" role="alert">{error}</span>}</label>;
}

export function Button({ children, variant = "primary", ...props }: { children: ReactNode; variant?: "primary" | "outline" | "ghost" | "danger" } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls = variant === "primary" ? "button button-primary" : variant === "outline" ? "button button-outline" : variant === "danger" ? "button button-danger" : "button button-ghost";
  return <button className={cls} {...props}>{children}</button>;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`panel ${className}`.trim()}>{children}</section>;
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "good" | "warm" | "bad" | "neutral" }) {
  return <span className={`status status-${tone}`}>{children}</span>;
}

// Skeleton loaders for better perceived performance
export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}

export function SkeletonText({ lines = 1, className = "" }: { lines?: number; className?: string }) {
  return (
    <div className={`skeleton-text ${className}`} aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className="skeleton-line" style={{ width: i === lines - 1 ? "60%" : "100%" }} />
      ))}
    </div>
  );
}

export function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <div className={`skeleton-card ${className}`} aria-hidden="true">
      <Skeleton className="skeleton-card-header" />
      <SkeletonText lines={3} />
    </div>
  );
}

export function SkeletonMetric({ className = "" }: { className?: string }) {
  return (
    <div className={`skeleton-metric ${className}`} aria-hidden="true">
      <Skeleton className="skeleton-metric-label" />
      <Skeleton className="skeleton-metric-value" />
    </div>
  );
}

export function SkeletonTable({ rows = 5, columns = 4, className = "" }: { rows?: number; columns?: number; className?: string }) {
  return (
    <div className={`skeleton-table ${className}`} aria-hidden="true">
      <div className="skeleton-table-header">
        {Array.from({ length: columns }, (_, i) => <Skeleton key={i} className="skeleton-table-th" />)}
      </div>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton-table-row">
          {Array.from({ length: columns }, (_, j) => <Skeleton key={j} className="skeleton-table-td" />)}
        </div>
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="dashboard-skeleton" aria-hidden="true">
      <div className="skeleton-page-header">
        <SkeletonText lines={2} className="skeleton-header-text" />
        <Skeleton className="skeleton-header-action" />
      </div>
      <div className="skeleton-summary-band">
        <SkeletonMetric />
        <SkeletonMetric />
        <SkeletonMetric />
        <SkeletonMetric />
      </div>
      <div className="skeleton-content-grid">
        <div>
          <SkeletonCard className="skeleton-panel" />
          <SkeletonTable rows={4} columns={6} />
        </div>
        <aside>
          <SkeletonCard className="skeleton-quick-links" />
        </aside>
      </div>
    </div>
  );
}

export function PlatformSkeleton() {
  return (
    <div className="platform-skeleton" aria-hidden="true">
      <div className="skeleton-page-header">
        <SkeletonText lines={2} className="skeleton-header-text" />
      </div>
      <div className="skeleton-summary-band">
        <SkeletonMetric />
        <SkeletonMetric />
        <SkeletonMetric />
        <SkeletonMetric />
      </div>
      <div className="skeleton-content-grid">
        <div>
          <SkeletonCard className="skeleton-panel" />
          <div className="skeleton-summary-band skeleton-sub-metrics">
            <SkeletonMetric /><SkeletonMetric /><SkeletonMetric /><SkeletonMetric /><SkeletonMetric />
          </div>
        </div>
        <div>
          <SkeletonCard className="skeleton-panel" />
          <SkeletonMetric className="skeleton-wide-metric" />
        </div>
      </div>
      <div className="skeleton-quick-links">
        {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="skeleton-quick-link" />)}
      </div>
    </div>
  );
}

export function TenantSkeleton() {
  return (
    <div className="tenant-skeleton" aria-hidden="true">
      <div className="skeleton-page-header">
        <SkeletonText lines={2} className="skeleton-header-text" />
        <Skeleton className="skeleton-header-action" />
      </div>
      <div className="skeleton-summary-band">
        <SkeletonMetric />
        <SkeletonMetric />
        <SkeletonMetric />
        <SkeletonMetric />
      </div>
      <div className="skeleton-content-grid">
        <div>
          <SkeletonCard className="skeleton-panel" />
          <SkeletonTable rows={3} columns={5} />
        </div>
        <div>
          <SkeletonCard className="skeleton-panel" />
          <SkeletonTable rows={3} columns={4} />
        </div>
      </div>
    </div>
  );
}
