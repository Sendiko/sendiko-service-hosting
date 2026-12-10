"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "../../lib/use-language";

type CustomerData = {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
};

type ProjectData = {
  id: string;
  name: string;
  project: string;
  status: string;
  contact: string;
  package?: {
    name: string;
    resource: string;
    monthlyPrice: number;
  } | null;
  billings?: Array<{
    id: string;
    amount: number;
    date: string;
    paymentMethod: string;
  }>;
};

type OrderData = {
  id: string;
  project: string;
  durationMonths: number;
  totalAmount: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
  package?: {
    name: string;
    resource: string;
  } | null;
  invoice?: {
    id: string;
    invoiceNumber: string;
    shareToken: string;
    status: string;
  } | null;
};

type InvoiceSummary = {
  id: string;
  invoiceNumber: string;
  shareToken: string;
  status: string;
  issueDate: string;
  dueDate: string;
  totalAmount: number;
  projectName: string;
};

function formatIDR(amount: number) {
  return `Rp ${new Intl.NumberFormat("id-ID").format(amount)}`;
}

export default function AccountPage() {
  const router = useRouter();

  const [customer, setCustomer] = useState<CustomerData | null>(null);
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [invoices, setInvoices] = useState<InvoiceSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const { isId, setLanguage: switchLanguage } = useLanguage();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState("");
  const [profileError, setProfileError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    async function loadAccount() {
      try {
        const response = await fetch("/api/account");
        if (response.status === 401) {
          router.push("/account/login");
          return;
        }
        if (!response.ok) {
          throw new Error("Unable to load account information.");
        }
        const data = await response.json();
        setCustomer(data.customer);
        setName(data.customer.name);
        setEmail(data.customer.email);
        setProjects(data.projects || []);
        setOrders(data.orders || []);
        setInvoices(data.invoices || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    loadAccount();
  }, [router]);

  async function handleUpdateProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileError("");
    setProfileSuccess("");
    setProfileLoading(true);

    try {
      const response = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setProfileError(
          data.error ||
            (isId ? "Gagal memperbarui profil." : "Failed to update profile."),
        );
        return;
      }

      setCustomer((prev) =>
        prev ? { ...prev, name: data.customer.name, email: data.customer.email } : null,
      );
      setProfileSuccess(
        isId
          ? "Profil akun berhasil diperbarui."
          : "Account profile updated successfully.",
      );
      setTimeout(() => setProfileSuccess(""), 4000);
    } catch (error) {
      console.error(error);
      setProfileError(
        isId
          ? "Terjadi kesalahan jaringan. Silakan coba lagi."
          : "Network error. Please try again.",
      );
    } finally {
      setProfileLoading(false);
    }
  }

  async function handleUpdatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (newPassword.length < 6) {
      setPasswordError(
        isId
          ? "Kata sandi baru minimal harus 6 karakter."
          : "New password must be at least 6 characters.",
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError(
        isId ? "Konfirmasi kata sandi baru tidak cocok." : "New passwords do not match.",
      );
      return;
    }

    setPasswordLoading(true);

    try {
      const response = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setPasswordError(
          data.error ||
            (isId ? "Gagal mengubah kata sandi." : "Failed to change password."),
        );
        return;
      }

      setPasswordSuccess(
        isId ? "Kata sandi berhasil diperbarui." : "Password updated successfully.",
      );
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setPasswordSuccess(""), 4000);
    } catch (error) {
      console.error(error);
      setPasswordError(
        isId
          ? "Terjadi kesalahan jaringan. Silakan coba lagi."
          : "Network error. Please try again.",
      );
    } finally {
      setPasswordLoading(false);
    }
  }

  async function handleLogout() {
    try {
      await fetch("/api/account/logout", { method: "POST" });
    } catch (error) {
      console.error(error);
    } finally {
      router.push("/account/login");
      router.refresh();
    }
  }

  if (loading) {
    return (
      <div className="app-shell" style={{ justifyContent: "center", alignItems: "center" }}>
        <p style={{ color: "var(--muted)" }}>
          {isId ? "Memuat akun customer..." : "Loading customer account..."}
        </p>
      </div>
    );
  }

  const initials = customer?.name
    ? customer.name
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "CU";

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
              {isId ? "Beranda" : "Home"}
            </Link>
            <span className="topbar-avatar" aria-hidden="true">
              {initials}
            </span>
            <button onClick={handleLogout} className="topbar-signout" type="button">
              {isId ? "Keluar" : "Sign out"}
            </button>
          </div>
        </div>
      </header>

      <main className="account-main">
        <section className="account-header">
          <div>
            <h1>{customer?.name || (isId ? "Akun customer" : "Customer account")}</h1>
            <div className="account-meta tabular">
              <span>{customer?.email}</span>
              {customer?.createdAt && (
                <span>
                  {isId ? "Terdaftar " : "Member since "}
                  {new Date(customer.createdAt).toLocaleDateString(
                    isId ? "id-ID" : "en-US",
                    { year: "numeric", month: "short", day: "numeric" },
                  )}
                </span>
              )}
            </div>
          </div>

          <Link href="/order" className="btn-primary btn-sm">
            {isId ? "Pesan hosting baru" : "Order new project"}{" "}
            <span aria-hidden="true">↗</span>
          </Link>
        </section>

        {/* Hosted Projects */}
        <section className="panel-sheet">
          <div className="panel-head">
            <div>
              <h2>{isId ? "Project dan deployment aktif" : "Projects and deployments"}</h2>
              <p>
                {isId
                  ? "Lingkungan hosting yang terhubung ke akun kamu."
                  : "Active and past hosting environments linked to your account."}
              </p>
            </div>
          </div>

          {projects.length > 0 ? (
            <div className="ledger-list">
              {projects.map((proj) => (
                <div key={proj.id} className="ledger-row">
                  <div className="ledger-row-top">
                    <h3>{proj.project}</h3>
                    <span className={`status-cell ${proj.status.toLowerCase()}`}>
                      {proj.status}
                    </span>
                  </div>
                  <div className="ledger-row-meta tabular">
                    <span>
                      {isId ? "Klien: " : "Client: "}
                      {proj.name}
                    </span>
                    {proj.package && (
                      <>
                        <span>
                          {isId ? "Paket: " : "Package: "}
                          {proj.package.name}
                        </span>
                        <span>{proj.package.resource}</span>
                        <strong>
                          Rp {proj.package.monthlyPrice}K{isId ? "/bulan" : "/month"}
                        </strong>
                      </>
                    )}
                  </div>
                  {proj.billings && proj.billings.length > 0 && (
                    <div className="ledger-row-meta tabular">
                      <span>
                        {isId ? "Pembayaran terakhir: " : "Latest payment: "}
                        {formatIDR(proj.billings[0].amount)} ({proj.billings[0].paymentMethod}){" "}
                        {isId ? "pada " : "on "}
                        {proj.billings[0].date.slice(0, 10)}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-block">
              <h3>{isId ? "Belum ada deployment aktif" : "No active deployments yet"}</h3>
              <p>
                {isId
                  ? "Punya repo GitHub yang siap ditayangkan untuk presentasi atau tugas kuliah? Mulai pesanan baru atau tanyakan lewat WhatsApp."
                  : "Have a repository ready for your class demo or final project? Place a new order or ask directly on WhatsApp."}
              </p>
              <a
                className="btn-secondary btn-sm"
                href="https://wa.me/6285171119432?text=Halo%20Kak%20Sendiko%2C%20saya%20sudah%20buat%20akun%20customer%20dan%20ingin%20hosting%20project."
                target="_blank"
                rel="noopener noreferrer"
              >
                {isId ? "Tanya via WhatsApp" : "Ask via WhatsApp"}{" "}
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          )}
        </section>

        {/* Orders History */}
        <section className="panel-sheet">
          <div className="panel-head">
            <div>
              <h2>{isId ? "Riwayat pesanan hosting" : "Hosting orders"}</h2>
              <p>
                {isId
                  ? "Pesanan yang dibuat melalui akunmu beserta status pembayarannya."
                  : "Orders placed through your account and their current status."}
              </p>
            </div>
            <Link href="/order" className="btn-secondary btn-sm">
              {isId ? "Buat pesanan baru" : "Place new order"} ↗
            </Link>
          </div>

          {orders.length > 0 ? (
            <div className="ledger-list">
              {orders.map((ord) => (
                <div key={ord.id} className="ledger-row">
                  <div className="ledger-row-top">
                    <div>
                      <h3>{ord.project}</h3>
                      <span
                        className="tabular"
                        style={{ color: "var(--muted)", fontSize: "var(--text-sm)" }}
                      >
                        {isId ? "ID Pesanan: " : "Order ID: "}
                        {ord.id}
                      </span>
                    </div>
                    <span className={`status-cell ${ord.status.toLowerCase()}`}>
                      {ord.status}
                    </span>
                  </div>
                  <div className="ledger-row-meta tabular">
                    {ord.package && (
                      <span>
                        {ord.package.name} ({ord.package.resource})
                      </span>
                    )}
                    <span>
                      {ord.durationMonths}{" "}
                      {isId ? "bulan" : ord.durationMonths === 1 ? "month" : "months"}
                    </span>
                    <span>{ord.paymentMethod}</span>
                    <strong>{formatIDR(ord.totalAmount)}</strong>
                  </div>
                  {ord.invoice && (
                    <div className="ledger-row-top" style={{ paddingTop: "6px" }}>
                      <span
                        className="tabular"
                        style={{ color: "var(--muted)", fontSize: "var(--text-sm)" }}
                      >
                        {ord.invoice.invoiceNumber} ({ord.invoice.status})
                      </span>
                      <Link
                        href={`/invoice/${ord.invoice.id}?token=${ord.invoice.shareToken}`}
                        className="table-action-link"
                      >
                        {isId ? "Buka invoice ↗" : "Open invoice ↗"}
                      </Link>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-block">
              <h3>{isId ? "Belum ada riwayat pesanan" : "No order history yet"}</h3>
              <p>
                {isId
                  ? "Pesanan hosting yang kamu buat akan muncul di sini lengkap dengan nomor invoice."
                  : "Hosting orders you submit will appear here along with their generated invoices."}
              </p>
              <Link href="/order" className="btn-secondary btn-sm">
                {isId ? "Pesan hosting sekarang" : "Order hosting now"} ↗
              </Link>
            </div>
          )}
        </section>

        {/* Invoices List */}
        <section className="panel-sheet">
          <div className="panel-head">
            <div>
              <h2>{isId ? "Daftar invoice" : "Invoices"}</h2>
              <p>
                {isId
                  ? "Buka, cetak, atau simpan PDF untuk semua tagihan hosting kamu."
                  : "View, print, or save PDF copies of your hosting invoices."}
              </p>
            </div>
          </div>

          {invoices.length > 0 ? (
            <div className="ledger-list">
              {invoices.map((inv) => (
                <div key={inv.id} className="ledger-row">
                  <div className="ledger-row-top">
                    <div>
                      <h3 className="tabular">{inv.invoiceNumber}</h3>
                      <span style={{ color: "var(--muted)", fontSize: "var(--text-sm)" }}>
                        {inv.projectName}
                      </span>
                    </div>
                    <span className={`status-cell ${inv.status.toLowerCase()}`}>
                      {inv.status}
                    </span>
                  </div>
                  <div className="ledger-row-top">
                    <div className="ledger-row-meta tabular">
                      <span>
                        {isId ? "Terbit: " : "Issued: "}
                        {inv.issueDate.slice(0, 10)}
                      </span>
                      <span>
                        {isId ? "Jatuh tempo: " : "Due: "}
                        {inv.dueDate.slice(0, 10)}
                      </span>
                      <strong>{formatIDR(inv.totalAmount)}</strong>
                    </div>
                    <Link
                      href={`/invoice/${inv.id}?token=${inv.shareToken}`}
                      className="table-action-link"
                    >
                      {isId ? "Buka atau cetak ↗" : "Open or print ↗"}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-block">
              <h3>{isId ? "Belum ada invoice" : "No invoices yet"}</h3>
              <p>
                {isId
                  ? "Invoice dibuat otomatis setiap kali kamu memesan paket hosting."
                  : "Invoices are created automatically whenever you place a hosting order."}
              </p>
            </div>
          )}
        </section>

        {/* Profile & Security Forms */}
        <section className="account-two-col">
          <div className="panel-sheet">
            <div className="panel-head">
              <div>
                <h2>{isId ? "Informasi pribadi" : "Personal information"}</h2>
                <p>
                  {isId
                    ? "Perbarui nama tampilan dan alamat email kontak akunmu."
                    : "Update your display name and contact email address."}
                </p>
              </div>
            </div>

            {profileSuccess && (
              <p className="alert-ok" role="alert">
                {profileSuccess}
              </p>
            )}
            {profileError && (
              <p className="alert-error" role="alert">
                {profileError}
              </p>
            )}

            <form className="field-grid" onSubmit={handleUpdateProfile}>
              <label className="field-label">
                {isId ? "Nama lengkap" : "Full name"}
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isId ? "Nama lengkapmu" : "Your full name"}
                />
              </label>

              <label className="field-label">
                {isId ? "Alamat email" : "Email address"}
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isId ? "Alamat email kontakmu" : "Your contact email"}
                />
              </label>

              <div>
                <button
                  className="btn-cobalt btn-sm"
                  disabled={profileLoading}
                  type="submit"
                >
                  {profileLoading
                    ? isId
                      ? "Menyimpan..."
                      : "Saving..."
                    : isId
                      ? "Simpan perubahan"
                      : "Save changes"}
                </button>
              </div>
            </form>
          </div>

          <div className="panel-sheet">
            <div className="panel-head">
              <div>
                <h2>{isId ? "Keamanan kata sandi" : "Password security"}</h2>
                <p>
                  {isId
                    ? "Ubah kata sandi akun untuk menjaga keamanan akses."
                    : "Change your account password to keep credentials secure."}
                </p>
              </div>
            </div>

            {passwordSuccess && (
              <p className="alert-ok" role="alert">
                {passwordSuccess}
              </p>
            )}
            {passwordError && (
              <p className="alert-error" role="alert">
                {passwordError}
              </p>
            )}

            <form className="field-grid" onSubmit={handleUpdatePassword}>
              <label className="field-label">
                {isId ? "Kata sandi saat ini" : "Current password"}
                <input
                  required
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder={isId ? "Masukkan kata sandi saat ini" : "Enter current password"}
                />
              </label>

              <label className="field-label">
                {isId ? "Kata sandi baru" : "New password"}
                <input
                  required
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder={isId ? "Minimal 6 karakter" : "Minimum 6 characters"}
                />
              </label>

              <label className="field-label">
                {isId ? "Konfirmasi kata sandi baru" : "Confirm new password"}
                <input
                  required
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={isId ? "Ulangi kata sandi baru" : "Repeat new password"}
                />
              </label>

              <div>
                <button
                  className="btn-cobalt btn-sm"
                  disabled={passwordLoading}
                  type="submit"
                >
                  {passwordLoading
                    ? isId
                      ? "Memperbarui..."
                      : "Updating..."
                    : isId
                      ? "Perbarui kata sandi"
                      : "Update password"}
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
