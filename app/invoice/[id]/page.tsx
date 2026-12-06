"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import type { InvoiceRecord, PaymentMethodRecord } from "../../../lib/seed-data";

function formatIDR(amount: number) {
  return `Rp ${new Intl.NumberFormat("id-ID").format(amount)}`;
}

function formatDate(iso: string | null | undefined, lang: "id" | "en") {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString(lang === "id" ? "id-ID" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function InvoiceContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [invoice, setInvoice] = useState<InvoiceRecord | null>(null);
  const [paymentDetails, setPaymentDetails] = useState<PaymentMethodRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [language, setLanguage] = useState<"id" | "en">("id");
  const isId = language === "id";

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const saved = localStorage.getItem("sendiko_lang") as "id" | "en" | null;
      if (saved === "id" || saved === "en") setLanguage(saved);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function switchLanguage(lang: "id" | "en") {
    setLanguage(lang);
    try {
      localStorage.setItem("sendiko_lang", lang);
    } catch {}
  }

  useEffect(() => {
    async function load() {
      try {
        const url = token
          ? `/api/invoices/${params.id}?token=${encodeURIComponent(token)}`
          : `/api/invoices/${params.id}`;
        const res = await fetch(url);
        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(data.error || "Unable to load invoice.");
        }
        const data = (await res.json()) as {
          invoice: InvoiceRecord;
          paymentMethodDetails: PaymentMethodRecord | null;
        };
        setInvoice(data.invoice);
        setPaymentDetails(data.paymentMethodDetails);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to load invoice.");
      } finally {
        setLoading(false);
      }
    }
    if (params.id) void load();
  }, [params.id, token]);

  if (loading) {
    return (
      <main className="invoice-page">
        <div className="invoice-sheet">
          <p style={{ color: "var(--muted)", fontFamily: "var(--font-geist-mono), monospace" }}>
            {isId ? "Memuat invoice..." : "Loading invoice..."}
          </p>
        </div>
      </main>
    );
  }

  if (error || !invoice) {
    return (
      <main className="invoice-page">
        <div className="invoice-sheet">
          <h2 style={{ marginBottom: "8px" }}>{isId ? "Invoice Tidak Ditemukan" : "Invoice Unavailable"}</h2>
          <p style={{ color: "var(--muted)", marginBottom: "24px" }}>{error}</p>
          <Link href="/" className="button button-secondary">
            {isId ? "Kembali ke Beranda" : "Back to Home"}
          </Link>
        </div>
      </main>
    );
  }

  const statusKey = invoice.status.toLowerCase();
  const waText = encodeURIComponent(
    isId
      ? `Halo Kak Sendiko, saya ingin konfirmasi pembayaran untuk Invoice ${invoice.invoiceNumber} (${invoice.projectName}) sebesar ${formatIDR(invoice.totalAmount)}.`
      : `Hi Sendiko, I would like to confirm payment for Invoice ${invoice.invoiceNumber} (${invoice.projectName}) of ${formatIDR(invoice.totalAmount)}.`,
  );

  return (
    <main className="invoice-page">
      <div className="invoice-toolbar no-print">
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <Link href="/account" className="button button-secondary button-small">
            ← {isId ? "Akun Saya" : "My Account"}
          </Link>
          <div className="language-switcher">
            <button type="button" className={language === "id" ? "active" : ""} onClick={() => switchLanguage("id")}>
              ID
            </button>
            <button type="button" className={language === "en" ? "active" : ""} onClick={() => switchLanguage("en")}>
              EN
            </button>
          </div>
        </div>

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          {invoice.status !== "Paid" && invoice.status !== "Cancelled" && (
            <a
              href={`https://wa.me/6285171119432?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="button button-secondary button-small"
            >
              {isId ? "Konfirmasi via WhatsApp ↗" : "Confirm via WhatsApp ↗"}
            </a>
          )}
          <button type="button" className="button button-small" onClick={() => window.print()}>
            {isId ? "Cetak / Simpan PDF" : "Print / Save PDF"} ↗
          </button>
        </div>
      </div>

      <article className="invoice-sheet">
        <header className="invoice-header">
          <div>
            <div className="brand" style={{ marginBottom: "12px" }}>
              <span className="brand-mark">SSH</span>
              <span>Sendiko Service Hosting</span>
            </div>
            <p style={{ color: "var(--muted)", fontSize: "13px", margin: 0 }}>
              Student & Project Hosting Infrastructure
              <br />
              WhatsApp: +62 851-7111-9432
            </p>
          </div>

          <div style={{ textAlign: "right" }}>
            <span className={`invoice-badge ${statusKey}`}>{invoice.status}</span>
            <h1 style={{ fontSize: "28px", margin: "12px 0 4px" }}>INVOICE</h1>
            <div style={{ fontFamily: "var(--font-geist-mono), monospace", fontSize: "14px", color: "var(--muted)" }}>
              {invoice.invoiceNumber}
            </div>
          </div>
        </header>

        <section className="invoice-meta">
          <div className="invoice-meta-item">
            <small>{isId ? "Ditagihkan Kepada" : "Billed To"}</small>
            <strong>{invoice.customerName}</strong>
            <div style={{ fontSize: "12px", color: "var(--muted)" }}>{invoice.customerEmail}</div>
          </div>
          <div className="invoice-meta-item">
            <small>{isId ? "Project" : "Project"}</small>
            <strong>{invoice.projectName}</strong>
          </div>
          <div className="invoice-meta-item">
            <small>{isId ? "Tanggal Terbit" : "Issue Date"}</small>
            <strong>{formatDate(invoice.issueDate, language)}</strong>
          </div>
          <div className="invoice-meta-item">
            <small>{isId ? "Jatuh Tempo" : "Due Date"}</small>
            <strong>{formatDate(invoice.dueDate, language)}</strong>
          </div>
        </section>

        <table className="invoice-table">
          <thead>
            <tr>
              <th>{isId ? "Deskripsi" : "Description"}</th>
              <th className="num">{isId ? "Qty" : "Qty"}</th>
              <th className="num">{isId ? "Harga Satuan" : "Unit Price"}</th>
              <th className="num">{isId ? "Total" : "Total"}</th>
            </tr>
          </thead>
          <tbody>
            {(invoice.items ?? []).map((item) => (
              <tr key={item.id}>
                <td>{item.description}</td>
                <td className="num">{item.quantity}</td>
                <td className="num">{formatIDR(item.unitPrice)}</td>
                <td className="num">{formatIDR(item.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="invoice-totals">
          <div className="invoice-totals-row">
            <span>{isId ? "Subtotal" : "Subtotal"}</span>
            <span>{formatIDR(invoice.subtotal)}</span>
          </div>
          {invoice.discount > 0 && (
            <div className="invoice-totals-row">
              <span>{isId ? "Diskon" : "Discount"}</span>
              <span>-{formatIDR(invoice.discount)}</span>
            </div>
          )}
          <div className="invoice-totals-row grand">
            <span>{isId ? "Total Tagihan" : "Total Due"}</span>
            <span>{formatIDR(invoice.totalAmount)}</span>
          </div>
        </div>

        <section style={{ marginTop: "32px", paddingTop: "24px", borderTop: "1px solid var(--line)", fontSize: "13px" }}>
          {invoice.status === "Paid" ? (
            <div style={{ color: "var(--green)", fontFamily: "var(--font-geist-mono), monospace" }}>
              ✓ {isId ? "LUNAS pada" : "PAID on"} {formatDate(invoice.paidAt, language)} — {invoice.paymentMethod}
            </div>
          ) : (
            <div>
              <strong style={{ display: "block", marginBottom: "8px" }}>
                {isId ? "Instruksi Pembayaran" : "Payment Instructions"}
              </strong>
              <p style={{ color: "var(--muted)", margin: "0 0 8px" }}>
                {isId ? "Metode:" : "Method:"} <strong style={{ color: "var(--foreground)" }}>{invoice.paymentMethod}</strong>
              </p>
              {paymentDetails?.accountInfo ? (
                <p style={{ color: "var(--muted)", margin: 0 }}>{paymentDetails.accountInfo}</p>
              ) : (
                <p style={{ color: "var(--muted)", margin: 0 }}>
                  Bank Jago (Kode: 542) · 1029-3849-5821 · a.n. Muhammad Sendiko
                </p>
              )}
            </div>
          )}

          {invoice.notes && (
            <div style={{ marginTop: "16px", color: "var(--muted)" }}>
              <strong>{isId ? "Catatan:" : "Notes:"}</strong> {invoice.notes}
            </div>
          )}
        </section>
      </article>
    </main>
  );
}

export default function InvoicePage() {
  return (
    <Suspense fallback={null}>
      <InvoiceContent />
    </Suspense>
  );
}
