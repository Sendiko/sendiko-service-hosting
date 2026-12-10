"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "../lib/use-language";

type StackCategoryKey =
  | "javascript-api"
  | "laravel-api"
  | "javascript-website"
  | "laravel-website";

type PlanItem = {
  id: string;
  resource: string;
  setupK: number;
  monthlyK: number;
};

const catalog: Record<
  StackCategoryKey,
  {
    label: string;
    descId: string;
    descEn: string;
    plans: PlanItem[];
  }
> = {
  "javascript-api": {
    label: "JavaScript API",
    descId: "Express, NestJS, Fastify, Hono, dan layanan backend Node.js.",
    descEn: "Express, NestJS, Fastify, Hono, and Node.js backend services.",
    plans: [
      { id: "javascript-api-1", resource: "512MB RAM / 1GB storage", setupK: 50, monthlyK: 50 },
      { id: "javascript-api-2", resource: "1GB RAM / 2GB storage", setupK: 50, monthlyK: 100 },
      { id: "javascript-api-3", resource: "2GB RAM / 4GB storage", setupK: 50, monthlyK: 150 },
    ],
  },
  "laravel-api": {
    label: "Laravel API",
    descId: "Backend API PHP dan Laravel dengan container Docker yang rapi.",
    descEn: "PHP and Laravel API hosting inside a tidy Docker container.",
    plans: [
      { id: "laravel-api-1", resource: "512MB RAM / 1GB storage", setupK: 65, monthlyK: 50 },
      { id: "laravel-api-2", resource: "1GB RAM / 2GB storage", setupK: 65, monthlyK: 100 },
      { id: "laravel-api-3", resource: "2GB RAM / 4GB storage", setupK: 65, monthlyK: 150 },
    ],
  },
  "javascript-website": {
    label: "JavaScript Website",
    descId: "Next.js, React, Vue, dan aplikasi web JavaScript modern.",
    descEn: "Next.js, React, Vue, and modern JavaScript web applications.",
    plans: [
      { id: "javascript-website-1", resource: "512MB RAM / 1GB storage", setupK: 50, monthlyK: 50 },
      { id: "javascript-website-2", resource: "1GB RAM / 2GB storage", setupK: 50, monthlyK: 100 },
      { id: "javascript-website-3", resource: "2GB RAM / 4GB storage", setupK: 50, monthlyK: 150 },
    ],
  },
  "laravel-website": {
    label: "Laravel Website",
    descId: "Aplikasi web Laravel full-stack dengan Nginx, PHP-FPM, dan database.",
    descEn: "Full-stack Laravel web apps with Nginx, PHP-FPM, and database.",
    plans: [
      { id: "laravel-website-1", resource: "512MB RAM / 1GB storage", setupK: 65, monthlyK: 50 },
      { id: "laravel-website-2", resource: "1GB RAM / 2GB storage", setupK: 65, monthlyK: 100 },
      { id: "laravel-website-3", resource: "2GB RAM / 4GB storage", setupK: 65, monthlyK: 150 },
    ],
  },
};

const deploymentDemos = {
  nextjs: {
    tab: "Next.js + Postgres",
    packageId: "javascript-website-1",
    domain: "siakad-demo.sendiko.dev",
    runtime: "Node 22 Alpine",
    database: "PostgreSQL 16",
    proxy: "TLS + Reverse Proxy",
    ram: "214MB / 512MB",
    ramPct: "42%",
    disk: "340MB / 1GB",
    diskPct: "34%",
    monthly: "Rp 50K / bln",
    monthlyEn: "Rp 50K / mo",
    logs: [
      { step: "Build", text: "docker build -t siakad-demo ." },
      { step: "Database", text: "postgres:16 terhubung di jaringan internal" },
      { step: "SSL", text: "Sertifikat Let's Encrypt aktif untuk siakad-demo.sendiko.dev" },
      { step: "Check", text: "GET /api/health -> 200 OK (18ms)" },
    ],
    logsEn: [
      { step: "Build", text: "docker build -t siakad-demo ." },
      { step: "Database", text: "postgres:16 connected on private container network" },
      { step: "SSL", text: "Let's Encrypt certificate issued for siakad-demo.sendiko.dev" },
      { step: "Check", text: "GET /api/health -> 200 OK (18ms)" },
    ],
  },
  laravel: {
    tab: "Laravel + MySQL",
    packageId: "laravel-website-1",
    domain: "perpustakaan-ta.sendiko.dev",
    runtime: "PHP 8.3 FPM + Nginx",
    database: "MySQL 8.0",
    proxy: "TLS + Reverse Proxy",
    ram: "286MB / 512MB",
    ramPct: "56%",
    disk: "410MB / 1GB",
    diskPct: "41%",
    monthly: "Rp 50K / bln",
    monthlyEn: "Rp 50K / mo",
    logs: [
      { step: "Build", text: "composer install --no-dev && artisan config:cache" },
      { step: "Database", text: "mysql:8.0 migrasi selesai (14 tabel)" },
      { step: "SSL", text: "Sertifikat Let's Encrypt aktif untuk perpustakaan-ta.sendiko.dev" },
      { step: "Check", text: "GET /up -> 200 OK (24ms)" },
    ],
    logsEn: [
      { step: "Build", text: "composer install --no-dev && artisan config:cache" },
      { step: "Database", text: "mysql:8.0 migrations complete (14 tables)" },
      { step: "SSL", text: "Let's Encrypt certificate issued for perpustakaan-ta.sendiko.dev" },
      { step: "Check", text: "GET /up -> 200 OK (24ms)" },
    ],
  },
  express: {
    tab: "Express API",
    packageId: "javascript-api-1",
    domain: "api-kasir.sendiko.dev",
    runtime: "Node 22 + Docker Compose",
    database: "PostgreSQL 16",
    proxy: "TLS + Reverse Proxy",
    ram: "164MB / 512MB",
    ramPct: "32%",
    disk: "260MB / 1GB",
    diskPct: "26%",
    monthly: "Rp 50K / bln",
    monthlyEn: "Rp 50K / mo",
    logs: [
      { step: "Build", text: "npm ci --omit=dev && node dist/server.js" },
      { step: "Database", text: "prisma migrate deploy berhasil dijalankan" },
      { step: "SSL", text: "Sertifikat Let's Encrypt aktif untuk api-kasir.sendiko.dev" },
      { step: "Check", text: "GET /v1/health -> 200 OK (12ms)" },
    ],
    logsEn: [
      { step: "Build", text: "npm ci --omit=dev && node dist/server.js" },
      { step: "Database", text: "prisma migrate deploy completed cleanly" },
      { step: "SSL", text: "Let's Encrypt certificate issued for api-kasir.sendiko.dev" },
      { step: "Check", text: "GET /v1/health -> 200 OK (12ms)" },
    ],
  },
} as const;

type DemoKey = keyof typeof deploymentDemos;

function getWhatsAppUrl(language: "id" | "en") {
  const message =
    language === "id"
      ? "Halo Kak Sendiko, saya ingin bertanya tentang hosting project saya."
      : "Hi Sendiko, I would like to ask about hosting my project.";
  return `https://wa.me/6285171119432?text=${encodeURIComponent(message)}`;
}

function formatK(valueK: number) {
  return `Rp ${new Intl.NumberFormat("id-ID").format(valueK * 1000)}`;
}

export default function Home() {
  const { language, isId, setLanguage: switchLanguage } = useLanguage();
  const [demoStack, setDemoStack] = useState<DemoKey>("nextjs");
  const [selectedCategory, setSelectedCategory] = useState<StackCategoryKey>("javascript-api");
  const [months, setMonths] = useState<number>(1);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeDemo = deploymentDemos[demoStack];
  const activeCatalog = catalog[selectedCategory];

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 24);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div>
      <header className="site-header" data-scrolled={scrolled || mobileMenuOpen}>
        <nav className="shell site-nav" aria-label={isId ? "Navigasi utama" : "Main navigation"}>
          <a className="brand brand-on-cobalt" href="#top" aria-label="Sendiko Service Hosting">
            <span className="brand-mark" aria-hidden="true">
              <span className="brand-mark-dot" />
            </span>
            <span>
              Sendiko<span className="brand-middle"> Service</span> Hosting
            </span>
          </a>

          <div className="site-nav-links">
            <a href="#how-it-works">{isId ? "Cara kerja" : "How it works"}</a>
            <a href="#pricing">{isId ? "Harga" : "Pricing"}</a>
            <a href="#boundaries">{isId ? "Batasan" : "Boundaries"}</a>
            <Link href="/order">{isId ? "Pesan" : "Order"}</Link>
            <Link href="/account">{isId ? "Akun" : "Account"}</Link>
          </div>

          <div className="site-nav-actions">
            <div
              className="segmented segmented-on-cobalt segmented-compact"
              role="group"
              aria-label={isId ? "Pilih bahasa" : "Choose language"}
            >
              <button
                type="button"
                aria-pressed={isId}
                onClick={() => switchLanguage("id")}
              >
                ID
              </button>
              <button
                type="button"
                aria-pressed={!isId}
                onClick={() => switchLanguage("en")}
              >
                EN
              </button>
            </div>
            <Link className="site-nav-signin" href="/account/login">
              {isId ? "Masuk" : "Sign in"}
            </Link>
            <button
              type="button"
              className="mobile-menu-toggle"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? (isId ? "Tutup" : "Close") : "Menu"}
            </button>
          </div>
        </nav>

        {mobileMenuOpen && (
          <div id="mobile-nav-drawer" className="mobile-drawer">
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>
              {isId ? "Cara kerja" : "How it works"}
            </a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)}>
              {isId ? "Harga" : "Pricing"}
            </a>
            <a href="#boundaries" onClick={() => setMobileMenuOpen(false)}>
              {isId ? "Batasan" : "Boundaries"}
            </a>
            <Link href="/order" onClick={() => setMobileMenuOpen(false)}>
              {isId ? "Pesan hosting" : "Order hosting"}
            </Link>
            <Link href="/account" onClick={() => setMobileMenuOpen(false)}>
              {isId ? "Akun saya" : "My account"}
            </Link>
            <Link href="/account/login" onClick={() => setMobileMenuOpen(false)}>
              {isId ? "Masuk" : "Sign in"}
            </Link>
          </div>
        )}
      </header>

      <main>
        {/* Monumental Blueprint Hero + Wide Interactive Deployment Workbench */}
        <section className="hero-stage blueprint-grid" id="top">
          <div className="shell">
            <div className="hero-header">
              <h1 className="hero-title">
                {isId
                  ? "Deploy tugas kuliah tanpa urus server."
                  : "Ship your student project without touching a server."}
              </h1>
              <p className="hero-lede">
                {isId
                  ? "Bawa repo GitHub-mu. Kami siapkan Docker, database, SSL, dan subdomain siap presentasi dari Bandung."
                  : "Bring your GitHub repo. We configure Docker, databases, SSL, and a custom subdomain from Bandung."}
              </p>
              <div className="hero-cta-wrap">
                <Link className="btn-primary" href="/order">
                  {isId ? "Pesan hosting" : "Order hosting"} <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>

            <div
              className="workbench"
              aria-label={isId ? "Pratinjau arsitektur deployment" : "Deployment architecture preview"}
            >
              <div className="workbench-topbar">
                <div
                  className="segmented"
                  role="tablist"
                  aria-label={isId ? "Pilih contoh stack" : "Choose stack preview"}
                >
                  {(Object.keys(deploymentDemos) as DemoKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={demoStack === key}
                      onClick={() => setDemoStack(key)}
                    >
                      {deploymentDemos[key].tab}
                    </button>
                  ))}
                </div>
                <span className="workbench-domain tabular">{activeDemo.domain}</span>
              </div>

              <div className="workbench-grid">
                <div className="workbench-visual-pane">
                  <Image
                    src="/images/blueprint-topology.jpg"
                    alt={
                      isId
                        ? "Skema blueprint server homelab, container Docker, dan database"
                        : "Cyanotype blueprint of homelab server, Docker containers, and database"
                    }
                    width={1280}
                    height={720}
                    priority
                    className="workbench-blueprint-img"
                  />
                  <div className="workbench-route-strip">
                    <div className="workbench-route-step">
                      <span>{isId ? "Container" : "Container"}</span>
                      <strong>{activeDemo.runtime}</strong>
                    </div>
                    <div className="workbench-route-step">
                      <span>{isId ? "Database" : "Database"}</span>
                      <strong>{activeDemo.database}</strong>
                    </div>
                    <div className="workbench-route-step">
                      <span>{isId ? "Akses" : "Routing"}</span>
                      <strong>{activeDemo.proxy}</strong>
                    </div>
                  </div>
                </div>

                <div className="workbench-spec-pane">
                  <div>
                    <div className="workbench-metrics tabular">
                      <div>
                        <div className="metric-head">
                          <span>RAM</span>
                          <strong>{activeDemo.ram}</strong>
                        </div>
                        <span className="metric-track">
                          <span className="metric-fill" style={{ width: activeDemo.ramPct }} />
                        </span>
                      </div>
                      <div>
                        <div className="metric-head">
                          <span>Storage</span>
                          <strong>{activeDemo.disk}</strong>
                        </div>
                        <span className="metric-track">
                          <span
                            className="metric-fill metric-fill-accent"
                            style={{ width: activeDemo.diskPct }}
                          />
                        </span>
                      </div>
                    </div>

                    <ol className="workbench-log-list tabular">
                      {(isId ? activeDemo.logs : activeDemo.logsEn).map((entry) => (
                        <li key={entry.step}>
                          <span className="log-step-label">{entry.step}</span>
                          <span className="log-step-text">{entry.text}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="workbench-foot tabular">
                    <span className="workbench-foot-meta">
                      {isId ? "Mulai dari " : "Starting at "}
                      <strong>{isId ? activeDemo.monthly : activeDemo.monthlyEn}</strong>
                      {isId ? " dari homelab Bandung" : " on Bandung homelab"}
                    </span>
                    <Link
                      className="workbench-order-link"
                      href={`/order?package=${activeDemo.packageId}`}
                    >
                      {isId ? "Pesan konfigurasi ini ↗" : "Order this setup ↗"}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works — Asymmetric Studio Photograph + Hairline Steps */}
        <section className="band paper-grid" id="how-it-works">
          <div className="shell">
            <h2 className="section-title">
              {isId
                ? "Dari repositori lokal ke tautan siap nilai."
                : "From local code to a grading-ready link."}
            </h2>
            <p className="section-lead">
              {isId
                ? "Hosting tidak seharusnya menghabiskan waktu begadang sebelum sidang. Kirim repo dan tanggal presentasi, lalu fokus pada fitur yang dinilai dosen."
                : "Hosting should not consume the night before your demo. Send your repository and deadline, then focus on the features your lecturer grades."}
            </p>

            <div className="handoff-grid">
              <figure className="studio-figure">
                <div className="studio-photo-frame">
                  <Image
                    src="/images/bandung-homelab.jpg"
                    alt={
                      isId
                        ? "Node server homelab mini-PC di meja kerja di Bandung"
                        : "Compact mini-PC homelab server nodes on a sunlit studio desk in Bandung"
                    }
                    width={1200}
                    height={800}
                    className="studio-photo"
                  />
                </div>
                <figcaption className="studio-caption">
                  {isId
                    ? "Dijalankan secara lokal dari homelab di Bandung untuk tugas kuliah, demo aplikasi, dan proyek akhir."
                    : "Run locally from a small homelab in Bandung for coursework, class demos, and final projects."}
                </figcaption>
              </figure>

              <ol className="step-list">
                <li className="step-row">
                  <span className="step-index tabular">1.</span>
                  <div>
                    <h3>{isId ? "Kirim tautan repositori" : "Share your repository"}</h3>
                    <p>
                      {isId
                        ? "Kirim repo GitHub beserta catatan singkat stack dan variabel lingkungan yang dipakai. Sudah memakai Dockerfile lebih baik, belum pun bisa dibantu."
                        : "Send your GitHub link with a short note on your stack and environment variables. Containerized code is ideal, and minor cleanup is fine."}
                    </p>
                  </div>
                </li>
                <li className="step-row">
                  <span className="step-index tabular">2.</span>
                  <div>
                    <h3>{isId ? "Kami bangun dan hubungkan" : "We containerize and wire it up"}</h3>
                    <p>
                      {isId
                        ? "Kami urus konfigurasi Docker, satu container MySQL atau PostgreSQL, sertifikat SSL otomatis, serta routing ke subdomain custom."
                        : "We configure Docker, provision one MySQL or PostgreSQL container, issue SSL certificates, and connect your custom subdomain."}
                    </p>
                  </div>
                </li>
                <li className="step-row">
                  <span className="step-index tabular">3.</span>
                  <div>
                    <h3>{isId ? "Bagikan tautan saat presentasi" : "Share the live link"}</h3>
                    <p>
                      {isId
                        ? "Kamu menerima URL HTTPS yang siap dibuka dosen penguji atau dicantumkan di portofolio, lengkap dengan pemantauan dasar selama masa aktif."
                        : "You receive an HTTPS link ready for grading or your portfolio, backed by basic health checks throughout your active period."}
                    </p>
                  </div>
                </li>
              </ol>
            </div>

            <div className="stack-line">
              <strong>
                {isId ? "Stack yang didukung di kelas:" : "Stacks supported in class:"}
              </strong>
              <span>Docker, Next.js, React, Node.js, Express, NestJS, Laravel, MySQL, PostgreSQL</span>
            </div>
          </div>
        </section>

        {/* Interactive Pricing Catalog */}
        <section className="band band-tinted" id="pricing">
          <div className="shell">
            <div className="pricing-header-row">
              <div>
                <h2 className="section-title">
                  {isId
                    ? "Harga jelas sesuai kapasitas project."
                    : "Clear pricing for the capacity you need."}
                </h2>
                <p className="section-lead">
                  {isId
                    ? "Pilih stack dan durasi hosting untuk melihat total bulan pertama secara langsung, tanpa biaya tersembunyi."
                    : "Pick your stack and hosting duration to preview your exact first-period total with zero hidden fees."}
                </p>
              </div>
            </div>

            <div className="pricing-controls">
              <div
                className="segmented"
                role="tablist"
                aria-label={isId ? "Pilih kategori stack" : "Choose stack category"}
              >
                {(Object.keys(catalog) as StackCategoryKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === key}
                    onClick={() => setSelectedCategory(key)}
                  >
                    {catalog[key].label}
                  </button>
                ))}
              </div>

              <div
                className="segmented tabular"
                role="group"
                aria-label={isId ? "Pilih durasi hosting" : "Choose hosting duration"}
              >
                {[1, 3, 6, 12].map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={months === m}
                    onClick={() => setMonths(m)}
                  >
                    {m} {isId ? "bln" : m === 1 ? "mo" : "mos"}
                  </button>
                ))}
              </div>
            </div>

            <div className="pricing-sheet">
              <div className="pricing-sheet-head">
                <h3>{activeCatalog.label}</h3>
                <p>{isId ? activeCatalog.descId : activeCatalog.descEn}</p>
              </div>

              <div className="spec-table-wrap">
                <table className="spec-table tabular">
                  <thead>
                    <tr>
                      <th>{isId ? "Kapasitas" : "Capacity"}</th>
                      <th className="num">{isId ? "Setup Docker" : "Docker setup"}</th>
                      <th className="num">{isId ? "Bulanan" : "Monthly"}</th>
                      <th className="num">
                        {isId
                          ? `Total (${months} bln)*`
                          : `Total (${months} ${months === 1 ? "mo" : "mos"})*`}
                      </th>
                      <th className="num">{isId ? "Tindakan" : "Action"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeCatalog.plans.map((plan) => {
                      const totalK = plan.setupK + plan.monthlyK * months + 25;
                      return (
                        <tr key={plan.id}>
                          <td>{plan.resource}</td>
                          <td className="num">{formatK(plan.setupK)}</td>
                          <td className="num">{formatK(plan.monthlyK)}</td>
                          <td className="num price-total">{formatK(totalK)}</td>
                          <td className="num">
                            <Link
                              className="table-action-link"
                              href={`/order?package=${plan.id}&months=${months}`}
                            >
                              {isId ? "Pesan paket ↗" : "Order plan ↗"}
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                    <tr>
                      <td>{isId ? "2GB+ RAM / kebutuhan khusus" : "2GB+ RAM / custom specs"}</td>
                      <td className="num" colSpan={3}>
                        {isId
                          ? "Diskusikan kapasitas database atau storage tambahan"
                          : "Discuss extra database instances or larger storage"}
                      </td>
                      <td className="num">
                        <a
                          className="table-action-link"
                          href={getWhatsAppUrl(language)}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {isId ? "Chat WhatsApp ↗" : "Chat on WhatsApp ↗"}
                        </a>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <p className="pricing-footnote tabular">
              {isId
                ? "*Total sudah termasuk biaya setup Docker satu kali, langganan bulanan sesuai durasi pilihan, dan dukungan DevOps awal Rp 25.000."
                : "*Total includes one-time Docker setup, monthly hosting for the selected duration, and Rp 25,000 initial DevOps support."}
            </p>

            <div className="included-grid">
              <div className="included-item">
                <h3>{isId ? "Deployment Docker rapi" : "Clean Docker setup"}</h3>
                <p>
                  {isId
                    ? "Build container dan konfigurasi variabel lingkungan terisolasi."
                    : "Isolated container build and environment variable configuration."}
                </p>
              </div>
              <div className="included-item">
                <h3>{isId ? "Subdomain dan HTTPS" : "Subdomain and HTTPS"}</h3>
                <p>
                  {isId
                    ? "Alamat custom dengan sertifikat SSL aktif otomatis."
                    : "Custom project address with automatic SSL certificates."}
                </p>
              </div>
              <div className="included-item">
                <h3>{isId ? "Satu container database" : "One database container"}</h3>
                <p>
                  {isId
                    ? "MySQL atau PostgreSQL terhubung langsung ke aplikasi."
                    : "Dedicated MySQL or PostgreSQL instance wired to your app."}
                </p>
              </div>
              <div className="included-item">
                <h3>{isId ? "Pemantauan dasar" : "Basic health checks"}</h3>
                <p>
                  {isId
                    ? "Pengecekan berkala agar aplikasi tetap siap saat presentasi."
                    : "Routine checks so your app stays reachable for grading."}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Honest Boundaries — Deep Cobalt Chromatic Band */}
        <section className="band band-cobalt blueprint-grid" id="boundaries">
          <div className="shell">
            <div className="boundaries-grid">
              <div>
                <h2 className="section-title">
                  {isId
                    ? "Jujur soal kapasitas dan jam dukungan."
                    : "Honest about capacity and support hours."}
                </h2>
              </div>

              <div className="boundaries-prose">
                <p>
                  {isId
                    ? "Layanan ini berjalan di homelab untuk tugas kuliah, demo, dan proyek akhir, bukan infrastruktur komersial atau perbankan. Uptime bersifat best-effort dan dirancang untuk periode penilaianmu."
                    : "This service runs on a homelab built for coursework, demos, and final projects, not commercial banking infrastructure. Uptime is best-effort and designed around your grading window."}
                </p>
                <p>
                  {isId
                    ? "Biaya setup mengasumsikan kode sudah bisa di-build. Perbaikan logika aplikasi, pembenahan struktur repo yang rusak, atau perbaikan darurat malam sebelum deadline dibahas terpisah."
                    : "The setup fee assumes your codebase can build. Debugging application logic, rewriting broken repository structures, or last-minute fixes the night before a deadline are separate conversations."}
                </p>
                <p className="support-window tabular">
                  <strong>
                    {isId
                      ? "Jam dukungan personal: 06.00 hingga 18.00 WIB."
                      : "Personal support hours: 06:00 to 18:00 WIB."}
                  </strong>{" "}
                  {isId
                    ? "Pesan yang masuk di luar jam tersebut akan dibalas pada jam operasional berikutnya."
                    : "Messages received outside these hours are answered during the next support window."}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Closing CTA + Footer */}
        <section className="band" id="contact">
          <div className="shell">
            <div className="closing-grid">
              <div>
                <h2 className="section-title">
                  {isId
                    ? "Siap menayangkan project semester ini?"
                    : "Ready to put your project online?"}
                </h2>
              </div>
              <div className="closing-action">
                <p>
                  {isId
                    ? "Pilih paket dan durasi lewat formulir pemesanan, atau langsung tanyakan detail repo kamu lewat "
                    : "Pick a package and duration through the order form, or ask about your repository directly on "}
                  <a
                    className="inline-link"
                    href={getWhatsAppUrl(language)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    WhatsApp
                  </a>
                  .
                </p>
                <Link className="btn-primary" href="/order">
                  {isId ? "Pesan hosting sekarang" : "Order hosting now"}{" "}
                  <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>

            <footer className="site-footer">
              <a className="brand" href="#top" aria-label="Sendiko Service Hosting">
                <span className="brand-mark" aria-hidden="true">
                  <span className="brand-mark-dot" />
                </span>
                <span>Sendiko Service Hosting</span>
              </a>
              <span>
                {isId
                  ? "Hosting project mahasiswa dari Bandung, Indonesia."
                  : "Student project hosting from Bandung, Indonesia."}
              </span>
              <div className="footer-links">
                <Link href="/order">{isId ? "Pesan" : "Order"}</Link>
                <Link href="/account">{isId ? "Akun" : "Account"}</Link>
                <a
                  href={getWhatsAppUrl(language)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </a>
              </div>
            </footer>
          </div>
        </section>
      </main>
    </div>
  );
}
