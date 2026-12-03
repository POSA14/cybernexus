"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("SentinelX workspace failed to load:", error);
  }, [error]);

  return (
    <main className="setup-page">
      <section className="setup-card" role="alert">
        <p className="section-kicker">WORKSPACE ERROR</p>
        <h1>Could not load security records</h1>
        <p className="setup-intro">The database request failed. Check the PostgreSQL connection and try again.</p>
        {error.digest && <p className="setup-footnote">Reference: {error.digest}</p>}
        <button className="primary-button" onClick={reset} type="button">Try again</button>
      </section>
    </main>
  );
}
