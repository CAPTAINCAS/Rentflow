"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { AccountProvider } from "./account-context";

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        retry: 1,
        refetchOnReconnect: false,
      },
      mutations: { retry: 0 },
    },
  }));
  return <QueryClientProvider client={client}><AccountProvider>{children}</AccountProvider></QueryClientProvider>;
}
