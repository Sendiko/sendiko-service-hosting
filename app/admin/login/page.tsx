"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!response.ok) {
        setError(
          response.status === 503
            ? "Admin account is not configured."
            : "Invalid username or password.",
        );
        return;
      }
      router.push("/admin");
    } catch (requestError) {
      console.error(requestError);
      setError("Unable to reach the server.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="auth-shell blueprint-grid">
      <section className="auth-card">
        <div className="auth-top">
          <Link className="brand" href="/">
            <span className="brand-mark" aria-hidden="true">
              <span className="brand-mark-dot" />
            </span>
            <span>Sendiko Admin</span>
          </Link>
        </div>

        <h1>Admin workspace</h1>
        <p className="auth-copy">
          Sign in to manage hosting packages, clients, invoices, and orders.
        </p>

        <form className="field-grid" onSubmit={submit}>
          <label className="field-label">
            Username
            <input
              autoComplete="username"
              required
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </label>
          <label className="field-label">
            Password
            <input
              autoComplete="current-password"
              required
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          {error && (
            <p className="alert-error" role="alert" style={{ marginBottom: 0 }}>
              {error}
            </p>
          )}

          <button className="btn-primary" disabled={isLoading} type="submit" style={{ width: "100%" }}>
            {isLoading ? "Signing in..." : "Sign in"} <span aria-hidden="true">↗</span>
          </button>
        </form>

        <div className="auth-footer">
          <Link href="/" style={{ color: "var(--muted)" }}>
            Back to public site
          </Link>
        </div>
      </section>
    </main>
  );
}
