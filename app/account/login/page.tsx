"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "../../../lib/use-language";

export default function CustomerLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { isId, setLanguage: switchLanguage } = useLanguage();
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/account/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(
          data.error ||
            (isId
              ? "Alamat email atau kata sandi tidak valid."
              : "Invalid email or password."),
        );
        return;
      }

      router.push("/account");
      router.refresh();
    } catch (requestError) {
      console.error(requestError);
      setError(
        isId
          ? "Tidak dapat terhubung ke server. Silakan coba lagi."
          : "Unable to reach the server. Please try again.",
      );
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
            <span>Sendiko Hosting</span>
          </Link>
          <div
            className="segmented segmented-compact"
            role="group"
            aria-label={isId ? "Pilih bahasa" : "Choose language"}
          >
            <button type="button" aria-pressed={isId} onClick={() => switchLanguage("id")}>
              ID
            </button>
            <button type="button" aria-pressed={!isId} onClick={() => switchLanguage("en")}>
              EN
            </button>
          </div>
        </div>

        <h1>{isId ? "Masuk ke akun" : "Sign in"}</h1>
        <p className="auth-copy">
          {isId
            ? "Kelola profil akun, status hosting, pesanan, dan invoice project kamu."
            : "Manage your profile, active deployments, orders, and invoices."}
        </p>

        <form className="field-grid" onSubmit={submit}>
          <label className="field-label">
            {isId ? "Alamat email" : "Email address"}
            <input
              autoComplete="email"
              placeholder="you@student.ac.id"
              required
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label className="field-label">
            {isId ? "Kata sandi" : "Password"}
            <input
              autoComplete="current-password"
              placeholder="••••••••"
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
            {isLoading
              ? isId
                ? "Sedang masuk..."
                : "Signing in..."
              : isId
                ? "Masuk"
                : "Sign in"}{" "}
            <span aria-hidden="true">↗</span>
          </button>
        </form>

        <div className="auth-footer">
          <Link href="/account/register" className="inline-link">
            {isId ? "Belum punya akun? Daftar" : "Need an account? Sign up"}
          </Link>
          <Link href="/" style={{ color: "var(--muted)" }}>
            {isId ? "Kembali ke beranda" : "Back to home"}
          </Link>
        </div>
      </section>
    </main>
  );
}
