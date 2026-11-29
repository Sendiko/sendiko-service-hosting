"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const apiPlans = [
  { id: "javascript-api-1", range: "512MB RAM / 1GB storage", setup: "50K", monthly: "50K", total: "125K" },
  { id: "javascript-api-2", range: "1GB RAM / 2GB storage", setup: "50K", monthly: "100K", total: "175K" },
  { id: "javascript-api-3", range: "2GB RAM / 4GB storage", setup: "50K", monthly: "150K", total: "225K" },
];

const laravelPlans = [
  { id: "laravel-api-1", range: "512MB RAM / 1GB storage", setup: "65K", monthly: "50K", total: "135K" },
  { id: "laravel-api-2", range: "1GB RAM / 2GB storage", setup: "65K", monthly: "100K", total: "185K" },
  { id: "laravel-api-3", range: "2GB RAM / 4GB storage", setup: "65K", monthly: "150K", total: "235K" },
];

const javascriptWebsitePlans = [
  { id: "javascript-website-1", range: "512MB RAM / 1GB storage", setup: "50K", monthly: "50K", total: "125K" },
  { id: "javascript-website-2", range: "1GB RAM / 2GB storage", setup: "50K", monthly: "100K", total: "175K" },
  { id: "javascript-website-3", range: "2GB RAM / 4GB storage", setup: "50K", monthly: "150K", total: "225K" },
];

const laravelWebsitePlans = [
  { id: "laravel-website-1", range: "512MB RAM / 1GB storage", setup: "65K", monthly: "50K", total: "135K" },
  { id: "laravel-website-2", range: "1GB RAM / 2GB storage", setup: "65K", monthly: "100K", total: "185K" },
  { id: "laravel-website-3", range: "2GB RAM / 4GB storage", setup: "65K", monthly: "150K", total: "235K" },
];

const deploymentDemos = {
  nextjs: {
    tab: "Next.js + Postgres",
    domain: "siakad-demo.sendiko.dev",
    runtime: "node:22-alpine · docker compose",
    ram: "214MB / 512MB",
    ramPct: "42%",
    disk: "340MB / 1GB",
    diskPct: "34%",
    logs: [
      { time: "09:14:02", tag: "build", text: "docker build -t siakad-demo ." },
      { time: "09:14:19", tag: "db", text: "postgres:16 ready on internal network" },
      { time: "09:14:22", tag: "tls", text: "Let's Encrypt cert issued for siakad-demo.sendiko.dev" },
      { time: "09:14:24", tag: "live", text: "GET /api/health → 200 OK (18ms)" },
    ],
    tier: "Rp 50K/mo",
    region: "Bandung homelab",
  },
  laravel: {
    tab: "Laravel + MySQL",
    domain: "perpustakaan-ta.sendiko.dev",
    runtime: "php:8.3-fpm · nginx · docker compose",
    ram: "286MB / 512MB",
    ramPct: "56%",
    disk: "410MB / 1GB",
    diskPct: "41%",
    logs: [
      { time: "10:02:11", tag: "build", text: "composer install --no-dev && artisan config:cache" },
      { time: "10:02:25", tag: "db", text: "mysql:8.0 migrated (14 tables)" },
      { time: "10:02:28", tag: "tls", text: "Let's Encrypt cert issued for perpustakaan-ta.sendiko.dev" },
      { time: "10:02:29", tag: "live", text: "GET /up → 200 OK (24ms)" },
    ],
    tier: "Rp 50K/mo",
    region: "Bandung homelab",
  },
} as const;

function ArrowUpRight() {
  return <span aria-hidden="true">↗</span>;
}

function Check() {
  return <span className="check" aria-hidden="true">+</span>;
}

function getWhatsAppUrl(language: "id" | "en") {
  const message = language === "id"
    ? "Halo Kak Sendiko, saya ingin bertanya tentang hosting project saya."
    : "Hi Sendiko, I'd like to ask about hosting my project.";

  return `https://wa.me/6285171119432?text=${encodeURIComponent(message)}`;
}

function PricingTable({
  title,
  description,
  plans,
  language,
}: {
  title: string;
  description: string;
  plans: typeof apiPlans;
  language: "id" | "en";
}) {
  return (
    <article className="pricing-card">
      <div className="pricing-card-header">
        <div>
          <p className="eyebrow">{title}</p>
          <h3>{title}</h3>
        </div>
      </div>
      <p className="pricing-description">{description}</p>
      <div className="price-table-wrap">
        <table className="price-table">
          <thead>
            <tr>
              <th>{language === "id" ? "Resource" : "Resource"}</th>
              <th>{language === "id" ? "Setup" : "Setup"}</th>
              <th>{language === "id" ? "Bulanan" : "Monthly"}</th>
              <th>Total*</th>
            </tr>
          </thead>
          <tbody>
            {plans.map((plan) => (
              <tr key={plan.range}>
                <td>{plan.range}</td>
                <td>Rp {plan.setup}</td>
                <td>Rp {plan.monthly}</td>
                <td className="total-price">
                  <Link href={`/order?package=${plan.id}`} title={language === "id" ? "Pesan paket ini" : "Order this package"} style={{ color: "var(--green)", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    Rp {plan.total} <ArrowUpRight />
                  </Link>
                </td>
              </tr>
            ))}
            <tr className="discuss-row">
              <td>2GB+ / custom</td>
              <td colSpan={3}>
                <a href={getWhatsAppUrl(language)} target="_blank" rel="noopener noreferrer">
                  {language === "id" ? "Diskusikan" : "Chat to discuss"} <ArrowUpRight />
                </a>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="table-note">{language === "id" ? "*Bulan pertama: setup + bulanan + dukungan DevOps (Rp 25K)" : "*First month: setup + monthly + DevOps support (Rp 25K)"}</p>
    </article>
  );
}

export default function Home() {
  const [language, setLanguage] = useState<"id" | "en">("id");
  const [demoStack, setDemoStack] = useState<"nextjs" | "laravel">("nextjs");
  const isId = language === "id";
  const activeDemo = deploymentDemos[demoStack];

  useEffect(() => {
    const saved = localStorage.getItem("sendiko_lang") as "id" | "en" | null;
    if (saved && (saved === "id" || saved === "en")) {
      setLanguage(saved);
    }
  }, []);

  function switchLanguage(lang: "id" | "en") {
    setLanguage(lang);
    try {
      localStorage.setItem("sendiko_lang", lang);
    } catch {}
  }

  return (
    <main>
      <nav className="nav shell" aria-label="Main navigation">
        <a className="brand" href="#top" aria-label="Sendiko Service Hosting home">
          <span className="brand-mark">SSH</span>
          <span className="brand-name">Sendiko Service Hosting</span>
        </a>
        <div className="nav-links">
          <a href="#how-it-works">{isId ? "Cara kerja" : "How it works"}</a>
          <a href="#pricing">{isId ? "Harga" : "Pricing"}</a>
          <a href="#boundaries">{isId ? "Catatan penting" : "Fine print"}</a>
          <Link href="/order">{isId ? "Pesan" : "Order"}</Link>
          <Link href="/account">{isId ? "Akun" : "Account"}</Link>
        </div>
        <div className="nav-actions">
          <div className="language-switcher" aria-label="Pilih bahasa / Choose language">
            <button className={isId ? "active" : ""} onClick={() => switchLanguage("id")} type="button">ID</button>
            <button className={!isId ? "active" : ""} onClick={() => switchLanguage("en")} type="button">EN</button>
          </div>
          <Link className="button button-small button-secondary" href="/account/login">{isId ? "Masuk" : "Sign in"}</Link>
        </div>
      </nav>

      <section className="hero shell" id="top">
        <div className="hero-copy">
          <h1>{isId ? <>Deploy <br /><span>tugas kuliah.</span><br />Tanpa pusing server.</> : <>Ship your<br /><span>assignment.</span><br />Skip the server.</>}</h1>
          <p className="hero-lede">{isId ? "Layanan hosting lokal untuk project mahasiswa. Kamu bawa kodenya. Saya urus Docker, domain, database, dan kepanikan deployment sebelum presentasi." : "A small, local hosting service for student projects. You bring the code. I handle Docker, domains, databases, and the pre-presentation deployment panic."}</p>
          <div className="hero-actions">
            <Link className="button" href="/order">{isId ? "Pesan hosting" : "Order hosting"} <ArrowUpRight /></Link>
            <a className="text-link" href="#pricing">{isId ? "Lihat harga" : "See pricing"} <span>↓</span></a>
          </div>
        </div>

        <aside className="terminal-card" aria-label={isId ? "Contoh deployment container" : "Sample container deployment"}>
          <div className="terminal-topbar">
            <div className="terminal-tabs" role="tablist" aria-label="Stack preview">
              <button
                type="button"
                role="tab"
                aria-selected={demoStack === "nextjs"}
                className={demoStack === "nextjs" ? "active" : ""}
                onClick={() => setDemoStack("nextjs")}
              >
                {deploymentDemos.nextjs.tab}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={demoStack === "laravel"}
                className={demoStack === "laravel" ? "active" : ""}
                onClick={() => setDemoStack("laravel")}
              >
                {deploymentDemos.laravel.tab}
              </button>
            </div>
            <span className="terminal-live"><span className="live-dot" /> online</span>
          </div>
          <div className="terminal-body">
            <div className="terminal-intro">
              <span className="prompt">$</span>
              <div>
                <strong>{activeDemo.domain}</strong>
                <span className="muted">{activeDemo.runtime}</span>
              </div>
              <span className="healthy">200 OK</span>
            </div>

            <div className="metric-grid">
              <div>
                <span>RAM</span>
                <strong>{activeDemo.ram}</strong>
                <span className="metric-line"><b style={{ width: activeDemo.ramPct }} /></span>
              </div>
              <div>
                <span>Storage</span>
                <strong>{activeDemo.disk}</strong>
                <span className="metric-line"><b style={{ width: activeDemo.diskPct }} /></span>
              </div>
            </div>

            <div className="terminal-log">
              {activeDemo.logs.map((entry) => (
                <p key={entry.time}>
                  <span>{entry.time}</span>
                  <b>{entry.tag}</b>
                  {entry.text}
                </p>
              ))}
            </div>

            <div className="terminal-footer">
              <span>{isId ? "Paket" : "Plan"}<b>{activeDemo.tier}</b></span>
              <span>{isId ? "Server" : "Host"}<b>{activeDemo.region}</b></span>
            </div>
          </div>
        </aside>
      </section>

      <section className="trust-strip">
        <div className="shell trust-inner">
          <span className="eyebrow">{isId ? "Mendukung stack yang biasa dipakai kuliah" : "Supports the stacks used in class"}</span>
          <div className="stack-list"><span>Docker</span><span>Next.js</span><span>Laravel</span><span>Node.js</span><span>MySQL</span><span>PostgreSQL</span></div>
        </div>
      </section>

      <section className="section shell" id="how-it-works">
        <div className="section-heading">
          <div><p className="eyebrow">01 / {isId ? "Serah-terima" : "The handoff"}</p><h2>{isId ? <>Dari <em>“jalan di komputer saya”</em></> : <>From <em>“works on my machine”</em></>}<br />{isId ? <>menjadi <span>URL yang bisa dibuka.</span></> : <>to <span>works on a URL.</span></>}</h2></div>
          <p>{isId ? "Hosting seharusnya menjadi bagian termudah dari project. Kirim repo, beri tahu deadline, lalu kembali mengerjakan hal yang benar-benar dinilai dosen." : "Hosting should be the easy part of your project. Send the repo, tell me the deadline, and get back to building what your lecturer actually grades."}</p>
        </div>
        <div className="steps">
          {isId ? <>
            <div className="step"><span className="step-number">01</span><h3>Kirim repo</h3><p>Bagikan repo GitHub dan catatan singkat tentang stack-mu. Sudah pakai container lebih baik; sedikit berantakan masih oke.</p></div>
            <div className="step"><span className="step-number">02</span><h3>Saya buat bisa diakses</h3><p>Setup Docker, environment variables, koneksi database, SSL, dan subdomain custom. Semua ditangani.</p></div>
            <div className="step"><span className="step-number">03</span><h3>Bagikan link-nya</h3><p>Dapatkan URL live untuk presentasi, penilaian, atau portfolio. Health check dasar membantu menjaganya tetap online.</p></div>
          </> : <>
            <div className="step"><span className="step-number">01</span><h3>Send the repo</h3><p>Share your GitHub repo and a short note about your stack. Containerized is ideal; a little messy is okay.</p></div>
            <div className="step"><span className="step-number">02</span><h3>I make it reachable</h3><p>Docker setup, environment variables, database connection, SSL, and a custom subdomain. Handled.</p></div>
            <div className="step"><span className="step-number">03</span><h3>You share the link</h3><p>Get a live URL for your presentation, grading, or portfolio. Basic health checks keep it there.</p></div>
          </>}
        </div>
      </section>

      <section className="section pricing-section" id="pricing">
        <div className="shell">
          <div className="section-heading pricing-heading">
            <div><p className="eyebrow">02 / {isId ? "Harga transparan" : "Transparent pricing"}</p><h2>{isId ? "Bayar berdasarkan" : "Pay for the"}<br /><span>{isId ? "resource, bukan gimik." : "resources, not extras."}</span></h2></div>
            <p>{isId ? "Semua harga dalam ribuan Rupiah. Pilih kapasitas RAM dan storage yang sesuai dengan project-mu, lalu kita konfirmasi detailnya." : "All prices in thousands of Indonesian Rupiah. Pick the RAM and storage capacity that fits your project and we'll confirm the details."}</p>
          </div>
          <div className="pricing-grid">
            <PricingTable title="JavaScript API" description={isId ? "Express, NestJS, Fastify, dan lainnya." : "Express, NestJS, Fastify, and friends."} plans={apiPlans} language={language} />
            <PricingTable title="Laravel API" description={isId ? "Hosting API PHP dengan setup Docker yang rapi." : "PHP API hosting with a clean Docker setup."} plans={laravelPlans} language={language} />
            <PricingTable title="JavaScript Website" description={isId ? "Next.js, React, dan website JavaScript lainnya." : "Next.js, React, and other JavaScript sites."} plans={javascriptWebsitePlans} language={language} />
            <PricingTable title="Laravel Website" description={isId ? "Website Laravel dengan setup Docker yang rapi." : "Laravel websites with a clean Docker setup."} plans={laravelWebsitePlans} language={language} />
          </div>
          <div className="included-bar"><span className="eyebrow">{isId ? "Termasuk di setiap project" : "Included in every project"}</span><span><Check /> {isId ? "Deployment Docker" : "Docker deployment"}</span><span><Check /> {isId ? "Subdomain custom" : "Custom subdomain"}</span><span><Check /> {isId ? "1 container database" : "1 database container"}</span><span><Check /> {isId ? "Health check dasar" : "Basic health checks"}</span></div>
        </div>
      </section>

      <section className="section shell" id="boundaries">
        <div className="boundary-card">
          <div><p className="eyebrow">03 / {isId ? "Catatan penting" : "The fine print"}</p><h2>{isId ? "Hosting yang baik punya" : "Good hosting has"}<br /><span>{isId ? "batasan." : "boundaries."}</span></h2></div>
          <div className="boundary-copy"><p>{isId ? "Ini homelab untuk tugas, demo, dan final project—bukan infrastruktur perbankan. Uptime bersifat best-effort dan layanan ini dirancang untuk periode penilaianmu." : "This is a homelab built for assignments, demos, and final projects—not banking infrastructure. Uptime is best-effort, and the service is designed around your grading window."}</p><p>{isId ? "Biaya setup mengasumsikan kode bisa di-build. Debugging logika aplikasi, membenahi repo yang rusak, atau perbaikan darurat malam sebelum deadline adalah pembicaraan terpisah." : "The setup fee assumes your code can build. Debugging application logic, rewriting broken repositories, or emergency fixes the night before a deadline are separate conversations."}</p><p className="support-boundary"><strong>{isId ? "Dukungan personal: 06.00–18.00 WIB." : "Personal support: 06:00–18:00 WIB."}</strong> {isId ? "Pesan di luar jam tersebut akan dibalas pada jam operasional berikutnya." : "Messages outside these hours will be answered during the next support window."}</p></div>
        </div>
      </section>

      <section className="cta-section shell" id="contact">
        <div className="cta-grid">
          <div><p className="eyebrow">{isId ? "Siap kapan saja" : "Ready when you are"}</p><h2>{isId ? "Project-mu layak punya" : "Your project deserves"}<br /><span>{isId ? "URL live." : "a live URL."}</span></h2></div>
          <div className="cta-action">
            <p>{isId ? "Ceritakan apa yang sedang kamu buat, kapan deadline-nya, dan di mana repo-nya." : "Tell me what you're building, when it's due, and where the repo lives."}</p>
            <div style={{ display: "flex", alignItems: "center", gap: "24px", flexWrap: "wrap" }}>
              <Link className="button" href="/order">{isId ? "Pesan online" : "Order online"} <ArrowUpRight /></Link>
              <a className="text-link" href={getWhatsAppUrl(language)} target="_blank" rel="noopener noreferrer">{isId ? "Chat via WhatsApp" : "Chat on WhatsApp"} <span>↗</span></a>
            </div>
          </div>
        </div>
      </section>

      <footer className="footer shell"><a className="brand" href="#top" aria-label="Sendiko Service Hosting home"><span className="brand-mark">SSH</span><span className="brand-name">Sendiko Service Hosting</span></a><span>{isId ? "Hosting mahasiswa, dari sebuah kamar kecil di Bandung." : "Student hosting, from a small room in Bandung."}</span><span className="footer-code">Bandung, ID · 2025</span></footer>
    </main>
  );
}
