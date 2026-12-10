"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "../../../lib/use-language";

export default function CustomerRegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { isId, setLanguage: switchLanguage } = useLanguage();
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password.length < 6) {
      setError(
        isId
          ? "Kata sandi minimal harus 6 karakter."
          : "Password must be at least 6 characters.",
      );
      return;
    }

    if (password !== confirmPassword) {
      setError(
        isId ? "Konfirmasi kata sandi tidak cocok." : "Passwords do not match.",
      );
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/account/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(
          data.error ||
            (isId ? "Tidak dapat membuat akun." : "Unable to create account."),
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

        <h1>{isId ? "Buat akun baru" : "Create account"}</h1>
        <p className="auth-copy">
          {isId
            ? "Daftar sekali untuk melacak pesanan hosting dan mengakses invoice project kamu."
            : "Register once to track hosting orders and access your project invoices."}
        </p>

        <form className="field-grid" onSubmit={submit}>
          <label className="field-label">
            {isId ? "Nama lengkap" : "Full name"}
            <input
              autoComplete="name"
              placeholder="Ahmad Fauzi"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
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
              autoComplete="new-password"
              placeholder={isId ? "Minimal 6 karakter" : "Minimum 6 characters"}
              required
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          <label className="field-label">
            {isId ? "Konfirmasi kata sandi" : "Confirm password"}
            <input
              autoComplete="new-password"
              placeholder={isId ? "Ulangi kata sandi" : "Repeat your password"}
              required
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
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
                ? "Membuat akun..."
                : "Creating account..."
              : isId
                ? "Buat akun"
                : "Create account"}{" "}
            <span aria-hidden="true">↗</span>
          </button>
        </form>

        <div className="auth-footer">
          <Link href="/account/login" className="inline-link">
            {isId ? "Sudah punya akun? Masuk" : "Already have an account? Sign in"}
          </Link>
          <Link href="/" style={{ color: "var(--muted)" }}>
            {isId ? "Kembali ke beranda" : "Back to home"}
          </Link>
        </div>
      </section>
    </main>
  );
}
