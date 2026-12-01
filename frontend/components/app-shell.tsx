"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, asRecord, stringValue, type JsonRecord, setCsrfToken, clearTokens, getRefreshToken } from "@/lib/api";
import { Loading } from "@/components/ui";
import { useAccountContext } from "./account-context";
import { Icon, navIcons } from "./icons";
import type { ReactNode } from "react";

type NavLink = [string, string, string];

const landlordLinks: NavLink[] = [
  ["/dashboard", "Overview", navIcons.landlord.dashboard],
  ["/properties", "Properties", navIcons.landlord.properties],
  ["/units", "Units", navIcons.landlord.units],
  ["/tenants", "Tenants", navIcons.landlord.tenants],
  ["/leases", "Leases", navIcons.landlord.leases],
  ["/maintenance", "Maintenance", navIcons.landlord.maintenance],
  ["/payments", "Payments", navIcons.landlord.payments],
  ["/payments/review", "Review queue", navIcons.landlord.review],
  ["/ledger", "Ledger", navIcons.landlord.ledger],
  ["/reports", "Reports", navIcons.landlord.reports],
];
const tenantLinks: NavLink[] = [
  ["/tenant", "My account", navIcons.tenant.dashboard],
  ["/maintenance", "Maintenance", navIcons.tenant.maintenance],
  ["/tenant/payments", "Payments", navIcons.tenant.payments],
];
const superAdminLinks: NavLink[] = [
  ["/platform", "Platform", navIcons.superAdmin.platform],
  ["/platform/accounts", "Accounts", navIcons.superAdmin.accounts],
  ["/platform/subscriptions", "Subscriptions", navIcons.superAdmin.subscriptions],
  ["/platform/payments", "Payments", navIcons.superAdmin.payments],
  ["/platform/revenue", "Revenue", navIcons.superAdmin.revenue],
  ["/platform/audit", "Audit", navIcons.superAdmin.audit],
];
const agentLinks: NavLink[] = [
  ["/agent", "Overview", navIcons.agent.dashboard],
  ["/properties", "Properties", navIcons.agent.properties],
  ["/units", "Units", navIcons.agent.units],
  ["/tenants", "Tenants", navIcons.agent.tenants],
  ["/leases", "Leases", navIcons.agent.leases],
  ["/maintenance", "Maintenance", navIcons.agent.maintenance],
  ["/payments", "Payments", navIcons.agent.payments],
  ["/reports", "Reports", navIcons.agent.reports],
];

export function useSession(pathname: string) {
  const isPublicPage = pathname === "/" || ["/login", "/register", "/forgot-password", "/reset-password"].includes(pathname);
  return useQuery<JsonRecord | null>({
    queryKey: ["session"],
    queryFn: async () => {
      try {
        const data = await api<unknown>("/auth/me");
        const record = asRecord(data);
        if (!record) return null;
        return { ...record, ...(asRecord(record.user) ?? asRecord(record.account) ?? {}) } as JsonRecord;
      } catch (error) {
        if ((error as { status?: number }).status === 401) {
          try {
            const refreshToken = getRefreshToken();
            await api("/auth/refresh", { method: "POST", body: JSON.stringify({ refreshToken }) });
            const refreshed = asRecord(await api<unknown>("/auth/me"));
            if (!refreshed) return null;
            return { ...refreshed, ...(asRecord(refreshed.user) ?? asRecord(refreshed.account) ?? {}) } as JsonRecord;
          } catch (refreshError) {
            if ((refreshError as { status?: number }).status === 401) return null;
            throw refreshError;
          }
        }
        throw error;
      }
    },
    enabled: !isPublicPage, // Skip session check on public pages
    retry: (count, error) => (error as { status?: number }).status === 401 ? false : count < 1,
    staleTime: 5 * 60_000,
    gcTime: 10 * 60_000,
  });
}

function roleOf(session: JsonRecord | null | undefined) {
  const role = stringValue(session?.role ?? asRecord(session?.user)?.role).toLowerCase();
  if (role.includes("super_admin") || role.includes("superadmin")) return "super_admin";
  if (role.includes("tenant")) return "tenant";
  if (role.includes("agent")) return "agent";
  if (role) return "landlord";
  return "unknown";
}

function Brand() {
  return (
    <Link href="/" className="brand" aria-label="RentFlow home">
      <svg viewBox="0 0 38 38" aria-hidden="true">
        <path d="M4 17 19 6l15 11M9 16v17h20V16M14 22h10M14 27h8M25 30l2 3 2-3" />
      </svg>
      <span>rent<span>flow</span></span>
    </Link>
  );
}

function AccountBanner({ accountName, onExit }: { accountName: string; onExit: () => void }) {
  return (
    <div className="account-banner" role="alert">
      <div className="banner-content">
        <span className="banner-icon" aria-hidden="true">
          <Icon name="alert" size={16} />
        </span>
        <span className="banner-text">Managing account: <strong>{accountName}</strong> (Super Admin mode)</span>
      </div>
      <button className="button button-outline button-sm" onClick={onExit} aria-label="Exit account management mode">
        Exit account management
      </button>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const sessionQuery = useSession(pathname);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { managedAccount, isManagingAccount, clearManagedAccount } = useAccountContext();
  const logout = useMutation({
    mutationFn: () => {
      const refreshToken = getRefreshToken();
      return api("/auth/logout", { method: "POST", body: JSON.stringify({ refreshToken }) });
    },
    onSuccess: async () => {
      clearTokens();
      clearManagedAccount();
      await queryClient.setQueryData(["session"], null);
      await queryClient.clear();
      router.push("/login");
    },
  });
  if (pathname === "/" || ["/login", "/register", "/forgot-password", "/reset-password"].includes(pathname)) return <>{children}</>;
  if (sessionQuery.isPending) return <main className="session-loading"><Brand /><Loading label="Checking your session" /></main>;
  if (sessionQuery.isError) return <main className="session-loading"><Brand /><p className="muted">We couldn&apos;t check your account. Check your connection and try again.</p><button className="button button-outline" onClick={() => sessionQuery.refetch()}>Retry</button><Link href="/login" className="text-link">Go to sign in</Link></main>;
  const session = sessionQuery.data;
  if (!session) return <main className="logged-out-shell"><Brand /><div className="logged-out-copy"><p className="eyebrow">PROPERTY OPERATIONS · KENYA</p><h1>Every rent entry,<br />in its right place.</h1><p>Sign in to see live property, lease and payment records. Account data is never replaced with sample figures.</p><div className="row-actions"><Link className="button button-primary" href="/login">Sign in</Link><Link className="button button-outline" href="/register">Create account</Link></div></div><p className="logged-out-note">A clear record of what is owed, received and still needs attention.</p></main>;
  const role = roleOf(session);
  const isSuperAdmin = role === "super_admin";
  const isTenantPath = pathname === "/tenant" || pathname.startsWith("/tenant/");

  const effectiveRole = isSuperAdmin && isManagingAccount ? "landlord" : role;
  const isEffectiveLandlord = effectiveRole === "landlord";
  const isEffectiveTenant = effectiveRole === "tenant";
  const isEffectiveAgent = effectiveRole === "agent";

  const allowed = isSuperAdmin && !isManagingAccount
    ? pathname.startsWith("/platform") || pathname === "/"
    : isSuperAdmin && isManagingAccount
    ? !isTenantPath && !pathname.startsWith("/platform")
    : isEffectiveTenant
    ? isTenantPath || pathname === "/"
    : isEffectiveAgent
    ? !isTenantPath && !pathname.startsWith("/platform")
    : !isTenantPath && !pathname.startsWith("/platform");

  if (!allowed && pathname !== "/") {
    const target = isSuperAdmin && !isManagingAccount ? "/platform" : isEffectiveTenant ? "/tenant" : isEffectiveAgent ? "/agent" : "/dashboard";
    return <main className="session-loading"><Brand /><h1>This view isn&apos;t available for your account.</h1><p className="muted">You&apos;re signed in with the {role} role.</p><Link className="button button-outline" href={target}>Go to your account</Link></main>;
  }

  let links: [string, string, string][];
  if (isSuperAdmin && !isManagingAccount) {
    links = superAdminLinks;
  } else if (isEffectiveLandlord) {
    links = landlordLinks;
  } else if (isEffectiveTenant) {
    links = tenantLinks;
  } else if (isEffectiveAgent) {
    links = agentLinks;
  } else {
    links = landlordLinks;
  }

  const name = stringValue(session.name ?? session.full_name ?? session.email) || "Account";

  return (
    <div className="app-frame">
      <aside className="side-rail">
        <Brand />
        <div className="rail-label">WORKSPACE</div>
        <nav aria-label="Primary navigation">
          {links.map(([href, label, iconName]) => (
            <Link
              key={href}
              href={href}
              className={`nav-link ${pathname === href ? "active" : ""}`}
              aria-current={pathname === href ? "page" : undefined}
            >
              <span className="nav-icon" aria-hidden="true">
                <Icon name={iconName} size={18} />
              </span>
              <span>{label}</span>
            </Link>
          ))}
        </nav>
        <div className="rail-bottom">
          <div className="account-chip">
            <span className="account-dot" />
            <span className="account-name">{name}</span>
            {isSuperAdmin && isManagingAccount && (
              <span className="role-badge">SUPER ADMIN</span>
            )}
          </div>
          <button className="text-button" disabled={logout.isPending} onClick={() => logout.mutate()}>
            {logout.isPending ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </aside>
      <div className="workspace">
        <header className="mobile-header">
          <Brand />
          <span className="role-tag">{isEffectiveTenant ? "TENANT" : isSuperAdmin && isManagingAccount ? "SUPER ADMIN" : "LANDLORD"}</span>
          <button className="mobile-signout" aria-label="Sign out" onClick={() => logout.mutate()}>
            <Icon name="logOut" size={18} />
          </button>
        </header>
        <main className="main-content">
          {isSuperAdmin && isManagingAccount && managedAccount && (
            <AccountBanner accountName={managedAccount.name} onExit={clearManagedAccount} />
          )}
          {children}
        </main>
        <nav className="bottom-nav" aria-label="Mobile navigation">
          {links.slice(0, 5).map(([href, label, iconName]) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className={`bottom-link ${pathname === href ? "active" : ""}`}
            >
              <span aria-hidden="true"><Icon name={iconName} size={20} /></span>
              <small>{label}</small>
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
