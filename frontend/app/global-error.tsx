"use client";

import { useEffect } from "react";

export const dynamic = "force-dynamic";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <div style={{ padding: "2rem", textAlign: "center" }}>
          <h1>Something went wrong!</h1>
          <p>We encountered an unexpected error. Please try again.</p>
          <button onClick={reset} style={{ padding: "0.5rem 1rem", background: "#174d3d", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}