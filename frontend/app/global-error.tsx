"use client";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";
export const runtime = "nodejs";
export const dynamicParams = false;

export default function GlobalError() {
  return (
    <html lang="en">
      <body>
        <div style={{ padding: "2rem", textAlign: "center" }}>
          <h1>Something went wrong!</h1>
          <p>We encountered an unexpected error. Please try again.</p>
          <button onClick={() => window.location.reload()} style={{ padding: "0.5rem 1rem", background: "#174d3d", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}