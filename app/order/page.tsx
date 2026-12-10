"use client";

import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { packageSeed, type PackageRecord } from "../../lib/seed-data";
import { useLanguage } from "../../lib/use-language";

type CustomerInfo = {
  id: string;
  name: string;
  email: string;
};

type OrderResult = {
  order: {
    id: string;
    name: string;
    email: string;
    project: string;
    durationMonths: number;
    totalAmount: number;
    paymentMethod: string;
    createdAt: string;
  };
  package: {
    name: string;
    resource: string;
    stack: string;
  };
  invoice?: {
    id: string;
    invoiceNumber: string;
    shareToken: string;
    status: string;
    dueDate: string;
  };
  paymentDetails: {
    method: string;
    bankName: string;
    bankCode: string;
    accountNumber: string;
    accountHolder: string;
    totalAmount: number;
  };
};

const allowedDurations = [1, 3, 6, 12] as const;

function formatIDR(amount: number) {
  return `Rp ${new Intl.NumberFormat("id-ID").format(amount)}`;
}

function OrderFormContent() {
  const searchParams = useSearchParams();
  const initialPackageParam = searchParams.get("package");
  const initialMonthsParam = Number(searchParams.get("months"));

  const [packages, setPackages] = useState<PackageRecord[]>(packageSeed);
  const [selectedPackageId, setSelectedPackageId] = useState<string>(
    initialPackageParam || packageSeed[0].id,
  );
  const [durationMonths, setDurationMonths] = useState<number>(
    allowedDurations.includes(initialMonthsParam as (typeof allowedDurations)[number])
      ? initialMonthsParam
      : 1,
  );

  const [customer, setCustomer] = useState<CustomerInfo | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [project, setProject] = useState("");
  const [notes, setNotes] = useState("");

  const [loadingAuth, setLoadingAuth] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [completedOrder, setCompletedOrder] = useState<OrderResult | null>(null);
  const [copied, setCopied] = useState(false);

  const { isId, setLanguage: switchLanguage } = useLanguage();

  useEffect(() => {
    async function checkAuth() {
      try {
        const response = await fetch("/api/account");
        if (response.ok) {
          const data = await response.json();
          if (data.customer) {
            setCustomer(data.customer);
            setName(data.customer.name);
            setEmail(data.customer.email);
          }
        }
      } catch (err) {
        console.error("Auth check failed:", err);
      } finally {
        setLoadingAuth(false);
      }
    }

    async function loadPackages() {
      try {
        const response = await fetch("/api/packages");
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data) && data.length > 0) {
            setPackages(data);
          }
        }
      } catch (err) {
        console.error("Failed to load packages:", err);
      }
    }

    checkAuth();
    loadPackages();
  }, []);

  const selectedPackage = useMemo(() => {
    return packages.find((p) => p.id === selectedPackageId) || packages[0];
  }, [packages, selectedPackageId]);

  const setupFee = selectedPackage.setupPrice * 1000;
  const monthlyFee = selectedPackage.monthlyPrice * 1000 * durationMonths;
  const devopsFee = 25000;
  const totalAmount = setupFee + monthlyFee + devopsFee;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!name.trim()) {
      setError(isId ? "Silakan masukkan nama lengkapmu." : "Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      setError(isId ? "Silakan masukkan alamat email kontakmu." : "Please enter your contact email address.");
      return;
    }

    if (!project.trim()) {
      setError(isId ? "Silakan masukkan nama project atau tugas kuliahmu." : "Please enter your project or assignment name.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          project: project.trim(),
          packageId: selectedPackage.id,
          durationMonths,
          notes: notes.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.error ||
            (isId
              ? "Gagal memproses pesanan. Silakan coba lagi."
              : "Unable to process order. Please try again."),
        );
        return;
      }

      setCompletedOrder(data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error(err);
      setError(
        isId
          ? "Terjadi kesalahan jaringan. Silakan coba lagi."
          : "Network error. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleCopyAccount() {
    navigator.clipboard.writeText("102938495821");
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  function getOrderWhatsAppUrl(orderResult: OrderResult) {
    const text = isId
      ? `Halo Kak Sendiko, saya telah melakukan pemesanan hosting baru:
- Order ID: ${orderResult.order.id}
- Project: ${orderResult.order.project}
- Paket: ${orderResult.package.name} (${orderResult.package.resource})
- Durasi: ${orderResult.order.durationMonths} Bulan
- Total Transfer: ${formatIDR(orderResult.order.totalAmount)} (ke Bank Jago)

Mohon konfirmasi dan proses setup deploymentnya kak. Terima kasih!`
      : `Hi Sendiko, I just placed a new hosting order:
- Order ID: ${orderResult.order.id}
- Project: ${orderResult.order.project}
- Package: ${orderResult.package.name} (${orderResult.package.resource})
- Duration: ${orderResult.order.durationMonths} Month(s)
- Total Transfer: ${formatIDR(orderResult.order.totalAmount)} (to Bank Jago)

Please confirm and proceed with deployment setup. Thank you!`;

    return `https://wa.me/6285171119432?text=${encodeURIComponent(text)}`;
  }

  return (
    <div className="app-shell paper-grid">
      <header className="app-topbar">
        <div className="app-topbar-inner">
          <Link className="brand brand-on-cobalt" href="/">
            <span className="brand-mark" aria-hidden="true">
              <span className="brand-mark-dot" />
            </span>
            <span>Sendiko Service Hosting</span>
          </Link>

          <div className="app-topbar-actions">
            <div
              className="segmented segmented-on-cobalt segmented-compact"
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

            <Link href="/" className="topbar-link">
              {isId ? "Kembali ke beranda" : "Back to home"}
            </Link>

            {customer ? (
              <Link href="/account" className="topbar-link">
                {customer.name} ↗
              </Link>
            ) : (
              <Link href="/account/login" className="topbar-link">
                {isId ? "Masuk" : "Sign in"}
              </Link>
            )}
          </div>
        </div>
      </header>

      {completedOrder ? (
        <main className="order-container">
          <section className="order-success-sheet">
            <h1>{isId ? "Pesanan hosting diterima." : "Hosting order received."}</h1>
            <p className="section-lead">
              {isId
                ? "Permintaan deployment kamu sudah tercatat. Selesaikan transfer bank di bawah ini agar setup container bisa segera dimulai."
                : "Your deployment request is registered. Complete the bank transfer below so container setup can begin."}
            </p>

            <div className="order-ref-line tabular">
              {isId ? "ID Pesanan: " : "Order ID: "}
              {completedOrder.order.id}
            </div>

            <div className="bank-details-list tabular">
              <div className="bank-row">
                <span>{isId ? "Nama bank" : "Bank name"}</span>
                <strong>
                  {completedOrder.paymentDetails.bankName} ({isId ? "Kode" : "Code"}:{" "}
                  {completedOrder.paymentDetails.bankCode})
                </strong>
              </div>
              <div className="bank-row">
                <span>{isId ? "Nomor rekening" : "Account number"}</span>
                <strong>{completedOrder.paymentDetails.accountNumber}</strong>
              </div>
              <div className="bank-row">
                <span>{isId ? "Atas nama" : "Account holder"}</span>
                <strong>{completedOrder.paymentDetails.accountHolder}</strong>
              </div>
              <div className="bank-row" style={{ borderTop: "1px solid var(--line)", paddingTop: "10px" }}>
                <span>{isId ? "Total transfer" : "Total transfer"}</span>
                <strong style={{ color: "var(--cobalt)" }}>
                  {formatIDR(completedOrder.order.totalAmount)}
                </strong>
              </div>
            </div>

            <div className="success-actions">
              <button type="button" className="btn-secondary" onClick={handleCopyAccount}>
                {copied
                  ? isId
                    ? "Nomor rekening tersalin"
                    : "Account number copied"
                  : isId
                    ? "Salin nomor rekening"
                    : "Copy account number"}
              </button>

              {completedOrder.invoice && (
                <Link
                  href={`/invoice/${completedOrder.invoice.id}?token=${completedOrder.invoice.shareToken}`}
                  className="btn-primary"
                >
                  {isId
                    ? `Lihat atau cetak invoice (${completedOrder.invoice.invoiceNumber})`
                    : `View or print invoice (${completedOrder.invoice.invoiceNumber})`}{" "}
                  <span aria-hidden="true">↗</span>
                </Link>
              )}

              <a
                href={getOrderWhatsAppUrl(completedOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-cobalt"
              >
                {isId ? "Konfirmasi transfer via WhatsApp" : "Confirm transfer via WhatsApp"}{" "}
                <span aria-hidden="true">↗</span>
              </a>

              <Link
                href={customer ? "/account" : "/"}
                className="inline-link"
                style={{ justifySelf: "center", marginTop: "6px" }}
              >
                {customer
                  ? isId
                    ? "Buka dashboard akun saya"
                    : "Open my account dashboard"
                  : isId
                    ? "Kembali ke beranda"
                    : "Return to home"}
              </Link>
            </div>
          </section>
        </main>
      ) : (
        <main className="order-container">
          <div className="page-intro">
            <h1>{isId ? "Pesan hosting project" : "Order project hosting"}</h1>
            <p>
              {isId
                ? "Pilih stack, kapasitas resource, dan durasi hosting. Subdomain custom serta container database disiapkan setelah konfirmasi."
                : "Choose your stack, resource allocation, and duration. Your custom subdomain and database container are provisioned after confirmation."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="order-layout">
            <div className="order-sheet">
              {/* 1. Contact Info */}
              <div className="order-section">
                <h2 className="order-section-title">
                  {isId ? "1. Informasi kontak" : "1. Contact information"}
                </h2>
                <p className="order-section-desc">
                  {customer
                    ? isId
                      ? "Pesanan ini otomatis terhubung ke akun customer kamu."
                      : "This order links automatically to your signed-in customer account."
                    : isId
                      ? "Masukkan kontak aktif untuk menerima invoice dan detail deployment."
                      : "Enter active contact details to receive your invoice and deployment details."}
                </p>

                {customer && (
                  <div className="signed-in-banner">
                    <span>
                      {isId ? "Masuk sebagai " : "Signed in as "}
                      <strong>{customer.name}</strong> ({customer.email})
                    </span>
                    <Link href="/account" className="inline-link">
                      {isId ? "Kelola profil" : "Manage profile"}
                    </Link>
                  </div>
                )}

                <div className="field-grid">
                  <label className="field-label">
                    {isId ? "Nama lengkap" : "Full name"}
                    <input
                      required
                      placeholder={isId ? "Contoh: Ahmad Fauzi" : "e.g. Ahmad Fauzi"}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={!!customer}
                    />
                  </label>

                  <label className="field-label">
                    {isId ? "Alamat email" : "Contact email"}
                    <input
                      required
                      type="email"
                      placeholder="ahmad.fauzi@student.ac.id"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={!!customer}
                    />
                  </label>

                  {!customer && !loadingAuth && (
                    <p style={{ color: "var(--muted)", fontSize: "var(--text-sm)", margin: 0 }}>
                      {isId ? "Sudah punya akun? " : "Already have an account? "}
                      <Link href="/account/login" className="inline-link">
                        {isId ? "Masuk" : "Sign in"}
                      </Link>
                      {isId
                        ? " untuk menghubungkan pesanan ini ke dashboard."
                        : " to connect this order to your dashboard."}
                    </p>
                  )}
                </div>
              </div>

              {/* 2. Project Details */}
              <div className="order-section">
                <h2 className="order-section-title">
                  {isId ? "2. Detail project" : "2. Project details"}
                </h2>
                <p className="order-section-desc">
                  {isId
                    ? "Tuliskan nama tugas atau project beserta tautan repositori bila sudah siap."
                    : "Tell us the project name and optional repository link or stack notes."}
                </p>

                <div className="field-grid">
                  <label className="field-label">
                    {isId ? "Nama project atau tugas kuliah" : "Project or assignment name"}
                    <input
                      required
                      placeholder={
                        isId
                          ? "Contoh: Sistem Informasi Perpustakaan"
                          : "e.g. Library Management System"
                      }
                      value={project}
                      onChange={(e) => setProject(e.target.value)}
                    />
                  </label>

                  <label className="field-label">
                    {isId
                      ? "URL repositori atau catatan stack (opsional)"
                      : "Repository URL or stack notes (optional)"}
                    <input
                      placeholder="https://github.com/username/project-repo"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </label>
                </div>
              </div>

              {/* 3. Package Selection */}
              <div className="order-section">
                <h2 className="order-section-title">
                  {isId ? "3. Paket dan kapasitas" : "3. Package and capacity"}
                </h2>
                <p className="order-section-desc">
                  {isId
                    ? "Pilih stack dan alokasi RAM serta storage yang sesuai."
                    : "Select the stack and RAM/storage allocation for your container."}
                </p>

                <label className="field-label">
                  {isId ? "Paket hosting" : "Hosting package"}
                  <select
                    value={selectedPackageId}
                    onChange={(e) => setSelectedPackageId(e.target.value)}
                  >
                    {packages.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.name} ({pkg.resource}) - Rp {pkg.monthlyPrice}K
                        {isId ? "/bln" : "/mo"}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="spec-summary-strip tabular">
                  <div>
                    <span>Stack</span>
                    <strong>{selectedPackage.stack}</strong>
                  </div>
                  <div>
                    <span>{isId ? "Kapasitas" : "Capacity"}</span>
                    <strong>{selectedPackage.resource}</strong>
                  </div>
                  <div>
                    <span>{isId ? "Biaya bulanan" : "Monthly rate"}</span>
                    <strong>
                      Rp {selectedPackage.monthlyPrice}K {isId ? "/ bulan" : "/ month"}
                    </strong>
                  </div>
                </div>
              </div>

              {/* 4. Duration Selection */}
              <div className="order-section">
                <h2 className="order-section-title">
                  {isId ? "4. Durasi layanan" : "4. Service duration"}
                </h2>
                <p className="order-section-desc">
                  {isId
                    ? "Tentukan berapa bulan project perlu tetap aktif untuk demo dan penilaian."
                    : "Select how many months your project should stay online for demos and grading."}
                </p>

                <div
                  className="segmented duration-segmented tabular"
                  role="group"
                  aria-label={isId ? "Pilih durasi layanan" : "Select service duration"}
                >
                  {allowedDurations.map((m) => (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={durationMonths === m}
                      onClick={() => setDurationMonths(m)}
                    >
                      <span>
                        {m} {isId ? "Bulan" : m === 1 ? "Month" : "Months"}
                      </span>
                      <small>Rp {selectedPackage.monthlyPrice * m}K</small>
                    </button>
                  ))}
                </div>
              </div>

              {/* 5. Payment Method */}
              <div className="order-section">
                <h2 className="order-section-title">
                  {isId ? "5. Metode pembayaran" : "5. Payment method"}
                </h2>
                <p className="order-section-desc">
                  {isId
                    ? "Transfer bank langsung setelah pesanan dibuat. Invoice otomatis tersedia untuk dicetak."
                    : "Direct bank transfer after submitting. A printable invoice is generated automatically."}
                </p>

                <div className="bank-details-list tabular">
                  <div className="bank-row">
                    <span>{isId ? "Bank tujuan" : "Destination bank"}</span>
                    <strong>Bank Jago ({isId ? "Kode" : "Code"}: 542)</strong>
                  </div>
                  <div className="bank-row">
                    <span>{isId ? "Nomor rekening" : "Account number"}</span>
                    <strong>1029-3849-5821</strong>
                  </div>
                  <div className="bank-row">
                    <span>{isId ? "Atas nama" : "Account holder"}</span>
                    <strong>Muhammad Sendiko</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Sticky Cobalt Cost Breakdown */}
            <aside className="order-summary">
              <h2>{isId ? "Rincian biaya" : "Cost breakdown"}</h2>
              <p className="order-summary-sub">
                {isId
                  ? "Total periode awal tanpa biaya tersembunyi."
                  : "Initial period total with zero hidden fees."}
              </p>

              <div className="summary-rows tabular">
                <div className="summary-row">
                  <span>{isId ? "Paket" : "Package"}</span>
                  <strong>{selectedPackage.name}</strong>
                </div>
                <div className="summary-row">
                  <span>{isId ? "Alokasi" : "Allocation"}</span>
                  <strong>{selectedPackage.resource}</strong>
                </div>
                <div className="summary-row">
                  <span>{isId ? "Durasi" : "Duration"}</span>
                  <strong>
                    {durationMonths}{" "}
                    {isId ? "bulan" : durationMonths === 1 ? "month" : "months"}
                  </strong>
                </div>
                <div className="summary-row">
                  <span>{isId ? "Setup Docker" : "Docker setup"}</span>
                  <strong>{formatIDR(setupFee)}</strong>
                </div>
                <div className="summary-row">
                  <span>
                    {isId
                      ? `Hosting (${durationMonths} bln)`
                      : `Hosting (${durationMonths} mo)`}
                  </span>
                  <strong>{formatIDR(monthlyFee)}</strong>
                </div>
                <div className="summary-row">
                  <span>{isId ? "DevOps awal" : "Initial DevOps"}</span>
                  <strong>{formatIDR(devopsFee)}</strong>
                </div>
                <div className="summary-row total">
                  <span>{isId ? "Total bayar" : "Total due"}</span>
                  <span>{formatIDR(totalAmount)}</span>
                </div>
              </div>

              {error && (
                <p className="alert-error" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary"
                style={{ width: "100%" }}
              >
                {submitting
                  ? isId
                    ? "Memproses pesanan..."
                    : "Processing order..."
                  : isId
                    ? "Konfirmasi dan buat pesanan"
                    : "Confirm and place order"}{" "}
                <span aria-hidden="true">↗</span>
              </button>

              <p className="summary-note">
                {isId
                  ? "Sudah termasuk subdomain custom, sertifikat SSL, satu container database, dan pemantauan dasar."
                  : "Includes custom subdomain, SSL certificate, one database container, and basic health monitoring."}
              </p>
            </aside>
          </form>
        </main>
      )}
    </div>
  );
}

function OrderPageFallback() {
  return (
    <div className="app-shell" style={{ justifyContent: "center", alignItems: "center" }}>
      <p style={{ color: "var(--muted)" }}>Memuat formulir pesanan...</p>
    </div>
  );
}

export default function OrderPage() {
  return (
    <Suspense fallback={<OrderPageFallback />}>
      <OrderFormContent />
    </Suspense>
  );
}
