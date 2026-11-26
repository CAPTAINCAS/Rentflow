"use client";

import { createContext, useContext, useState, useMemo, useCallback, type ReactNode } from "react";
import { useRouter } from "next/navigation";

interface ManagedAccount {
  id: string;
  name: string;
}

interface AccountContextValue {
  managedAccount: ManagedAccount | null;
  setManagedAccount: (account: ManagedAccount | null) => void;
  isManagingAccount: boolean;
  clearManagedAccount: () => void;
}

const AccountContext = createContext<AccountContextValue | null>(null);

export function AccountProvider({ children }: { children: ReactNode }) {
  const [managedAccount, setManagedAccountState] = useState<ManagedAccount | null>(null);
  const router = useRouter();

  const setManagedAccount = useCallback((account: ManagedAccount | null) => {
    setManagedAccountState(account);
    if (account) {
      // Navigate to dashboard when selecting an account
      router.push("/dashboard");
    } else {
      // Return to platform when clearing
      router.push("/platform");
    }
  }, [router]);

  const clearManagedAccount = useCallback(() => {
    setManagedAccountState(null);
    router.push("/platform");
  }, [router]);

  const value = useMemo(() => ({
    managedAccount,
    setManagedAccount,
    isManagingAccount: managedAccount !== null,
    clearManagedAccount,
  }), [managedAccount, setManagedAccount, clearManagedAccount]);

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccountContext() {
  const context = useContext(AccountContext);
  if (!context) {
    throw new Error("useAccountContext must be used within an AccountProvider");
  }
  return context;
}

// Helper to get the account_id query parameter for API calls
export function getAccountIdParam(managedAccount: ManagedAccount | null): string {
  return managedAccount ? `?account_id=${managedAccount.id}` : "";
}

export function withAccountId(path: string, managedAccount: ManagedAccount | null): string {
  if (!managedAccount) return path;
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}account_id=${managedAccount.id}`;
}