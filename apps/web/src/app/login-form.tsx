"use client";

import Image from "next/image";
import { useActionState } from "react";
import { login, type LoginState } from "./actions";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, action, pending] = useActionState(login, initialState);

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="login-title">
        <div className="brand-banner">
          <Image
            alt="CYBERNEXUS — Secure, Monitor, Innovate"
            height={320}
            priority
            src="/cybernexus-logo.svg"
            width={1200}
          />
        </div>
        <p className="section-kicker">SECURITY OPERATIONS</p>
        <h1 id="login-title">Sign in to your workspace</h1>
        <p className="auth-description">Use the operator password configured for this installation.</p>
        <form action={action} className="login-form">
          <label htmlFor="password">Operator password</label>
          <input
            autoComplete="current-password"
            autoFocus
            id="password"
            name="password"
            required
            type="password"
          />
          {state.error && <p className="form-error" role="alert">{state.error}</p>}
          <button className="primary-button" disabled={pending} type="submit">
            {pending ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <p className="auth-footnote">Private workspace · Session expires after 8 hours</p>
      </section>
    </main>
  );
}
