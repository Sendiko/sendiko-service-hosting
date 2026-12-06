"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { adminSeed, clientSeed, packageSeed, paymentMethodSeed, type BillingRecord, type ClientRecord, type InvoiceRecord, type PackageRecord, type OrderRecord, type PaymentMethodRecord } from "../../lib/seed-data";

type Section = "overview" | "packages" | "clients" | "billing" | "invoices" | "orders" | "payment-methods";
type OrderRow = OrderRecord & { package?: { name: string; resource: string } };
type PackageForm = Omit<PackageRecord, "id">;
type ClientForm = Omit<ClientRecord, "id">;
type BillingForm = Omit<BillingRecord, "id">;
type BillingRow = BillingRecord & { client?: { name: string } };
type PaymentMethodForm = Omit<PaymentMethodRecord, "id">;
type InvoiceItemForm = { description: string; quantity: number; unitPrice: number };
type InvoiceForm = {
  clientId: string;
  customerName: string;
  customerEmail: string;
  projectName: string;
  paymentMethod: string;
  dueDate: string;
  discount: number;
  notes: string;
  items: InvoiceItemForm[];
};

const emptyPackage: PackageForm = { name: "", category: "API", stack: "", resource: "", setupPrice: 0, monthlyPrice: 0, active: true };
const emptyClient: ClientForm = { name: "", project: "", packageId: "", status: "Lead", contact: "" };
const emptyBilling: BillingForm = { clientId: "", date: new Date().toISOString().slice(0, 10), amount: 0, paymentMethod: "Bank transfer" };
const emptyPaymentMethod: PaymentMethodForm = { name: "", description: "", icon: "", accountInfo: "", active: true };
const emptyInvoice: InvoiceForm = {
  clientId: "",
  customerName: "",
  customerEmail: "",
  projectName: "",
  paymentMethod: "Bank Transfer - Bank Jago",
  dueDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
  discount: 0,
  notes: "",
  items: [{ description: "Monthly Hosting Renewal", quantity: 1, unitPrice: 50000 }],
};
const sections: { id: Section; label: string; icon: string }[] = [
  { id: "overview", label: "overview", icon: "▦" },
  { id: "packages", label: "packages", icon: "◈" },
  { id: "clients", label: "clients", icon: "◎" },
  { id: "billing", label: "billing", icon: "$" },
  { id: "invoices", label: "invoices", icon: "🧾" },
  { id: "orders", label: "orders", icon: "▤" },
  { id: "payment-methods", label: "payment methods", icon: "¤" },
];

function formatPrice(value: number) { return `Rp ${value}K`; }
function formatAmount(value: number) { return `Rp ${new Intl.NumberFormat("id-ID").format(value)}`; }
function makeId(prefix: string) { return `${prefix}-${Date.now()}`; }

export default function AdminPage({ section }: { section: Section }) {
  const [packages, setPackages] = useState<PackageRecord[]>(packageSeed);
  const [clients, setClients] = useState<ClientRecord[]>(clientSeed);
  const [billings, setBillings] = useState<BillingRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodRecord[]>(paymentMethodSeed);
  const [packageForm, setPackageForm] = useState<PackageForm>(emptyPackage);
  const [clientForm, setClientForm] = useState<ClientForm>(emptyClient);
  const [billingForm, setBillingForm] = useState<BillingForm>(emptyBilling);
  const [invoiceForm, setInvoiceForm] = useState<InvoiceForm>(emptyInvoice);
  const [paymentMethodForm, setPaymentMethodForm] = useState<PaymentMethodForm>(emptyPaymentMethod);
  const [editingPackageId, setEditingPackageId] = useState<string | null>(null);
  const [editingClientId, setEditingClientId] = useState<string | null>(null);
  const [editingBillingId, setEditingBillingId] = useState<string | null>(null);
  const [editingPaymentMethodId, setEditingPaymentMethodId] = useState<string | null>(null);
  const [packageSearch, setPackageSearch] = useState("");
  const [clientSearch, setClientSearch] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [invoiceSearch, setInvoiceSearch] = useState("");
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState<string>("All");
  const [paymentMethodSearch, setPaymentMethodSearch] = useState("");
  const [notice, setNotice] = useState("");
  const router = useRouter();

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3000);
  }

  const loadData = useCallback(async () => {
    const [packageResponse, clientResponse, billingResponse, orderResponse, invoiceResponse, paymentMethodResponse] = await Promise.all([
      fetch("/api/admin/packages"),
      fetch("/api/admin/clients"),
      fetch("/api/admin/billing"),
      fetch("/api/admin/orders"),
      fetch("/api/admin/invoices"),
      fetch("/api/admin/payment-methods"),
    ]);
    if ([packageResponse, clientResponse, billingResponse, orderResponse, invoiceResponse, paymentMethodResponse].some((response) => response.status === 401)) {
      router.push("/admin/login");
      return;
    }
    if (!packageResponse.ok || !clientResponse.ok || !billingResponse.ok || !orderResponse.ok || !invoiceResponse.ok || !paymentMethodResponse.ok) throw new Error("Unable to load admin data.");
    setPackages(await packageResponse.json() as PackageRecord[]);
    setClients(await clientResponse.json() as ClientRecord[]);
    const billingData = await billingResponse.json() as BillingRow[];
    setBillings(billingData.map((item) => ({ ...item, date: item.date.slice(0, 10) })));
    setOrders(await orderResponse.json() as OrderRow[]);
    setInvoices(await invoiceResponse.json() as InvoiceRecord[]);
    setPaymentMethods(await paymentMethodResponse.json() as PaymentMethodRecord[]);
  }, [router]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadData().catch((error: unknown) => {
        console.error(error);
        showNotice("Database unavailable — showing seed data");
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  const visiblePackages = useMemo(() => packages.filter((item) =>
    `${item.name} ${item.resource} ${item.stack}`.toLowerCase().includes(packageSearch.toLowerCase()),
  ), [packages, packageSearch]);

  const visibleClients = useMemo(() => clients.filter((item) =>
    `${item.name} ${item.project} ${item.contact}`.toLowerCase().includes(clientSearch.toLowerCase()),
  ), [clients, clientSearch]);

  const visibleBillings = useMemo(() => billings.filter((item) =>
    `${item.client?.name ?? ""} ${item.paymentMethod} ${item.date}`.toLowerCase().includes(clientSearch.toLowerCase()),
  ), [billings, clientSearch]);

  const visibleOrders = useMemo(() => orders.filter((item) =>
    `${item.name} ${item.email} ${item.project} ${item.status}`.toLowerCase().includes(orderSearch.toLowerCase()),
  ), [orders, orderSearch]);

  const visibleInvoices = useMemo(() => invoices.filter((item) => {
    const matchesSearch = `${item.invoiceNumber} ${item.customerName} ${item.customerEmail} ${item.projectName}`.toLowerCase().includes(invoiceSearch.toLowerCase());
    const matchesStatus = invoiceStatusFilter === "All" || item.status === invoiceStatusFilter;
    return matchesSearch && matchesStatus;
  }), [invoices, invoiceSearch, invoiceStatusFilter]);

  const visiblePaymentMethods = useMemo(() => paymentMethods.filter((item) =>
    `${item.name} ${item.description}`.toLowerCase().includes(paymentMethodSearch.toLowerCase()),
  ), [paymentMethods, paymentMethodSearch]);

  async function savePackage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!packageForm.name || !packageForm.resource || !packageForm.stack) return;
    try {
      const id = editingPackageId ?? makeId("package");
      const response = await fetch(editingPackageId ? `/api/admin/packages/${id}` : "/api/admin/packages", {
        method: editingPackageId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...packageForm, id }),
      });
      if (!response.ok) throw new Error("Unable to save package.");
      const saved = await response.json() as PackageRecord;
      setPackages((current) => editingPackageId ? current.map((item) => item.id === id ? saved : item) : [...current, saved]);
      showNotice(editingPackageId ? "Package updated" : "Package added");
    } catch (error) {
      console.error(error);
      showNotice("Unable to save package");
    }
    setPackageForm(emptyPackage);
    setEditingPackageId(null);
  }

  async function saveClient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!clientForm.name || !clientForm.project || !clientForm.contact) return;
    try {
      const id = editingClientId ?? makeId("client");
      const response = await fetch(editingClientId ? `/api/admin/clients/${id}` : "/api/admin/clients", {
        method: editingClientId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...clientForm, id }),
      });
      if (!response.ok) throw new Error("Unable to save client.");
      const saved = await response.json() as ClientRecord;
      setClients((current) => editingClientId ? current.map((item) => item.id === id ? saved : item) : [...current, saved]);
      showNotice(editingClientId ? "Client updated" : "Client added");
    } catch (error) {
      console.error(error);
      showNotice("Unable to save client");
    }
    setClientForm(emptyClient);
    setEditingClientId(null);
  }

  function editPackage(item: PackageRecord) {
    setEditingPackageId(item.id);
    setPackageForm(item);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function editClient(item: ClientRecord) {
    setEditingClientId(item.id);
    setClientForm(item);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function removePackage(id: string) {
    if (!window.confirm("Remove this package?")) return;
    const response = await fetch(`/api/admin/packages/${id}`, { method: "DELETE" });
    if (!response.ok) {
      showNotice("Unable to remove package");
      return;
    }
    setPackages((current) => current.filter((item) => item.id !== id));
    showNotice("Package removed");
  }

  async function removeClient(id: string) {
    if (!window.confirm("Remove this client?")) return;
    const response = await fetch(`/api/admin/clients/${id}`, { method: "DELETE" });
    if (!response.ok) {
      showNotice("Unable to remove client");
      return;
    }
    setClients((current) => current.filter((item) => item.id !== id));
    showNotice("Client removed");
  }

  async function saveBilling(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!billingForm.clientId || !billingForm.date || billingForm.amount < 0) return;
    try {
      const id = editingBillingId ?? makeId("billing");
      const response = await fetch(editingBillingId ? `/api/admin/billing/${id}` : "/api/admin/billing", {
        method: editingBillingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...billingForm, id }),
      });
      if (!response.ok) throw new Error("Unable to save billing record.");
      const saved = await response.json() as BillingRecord;
      const row = { ...saved, date: saved.date.slice(0, 10), client: { name: clients.find((item) => item.id === saved.clientId)?.name ?? "Unknown client" } };
      setBillings((current) => editingBillingId ? current.map((item) => item.id === id ? row : item) : [row, ...current]);
      showNotice(editingBillingId ? "Billing record updated" : "Billing record added");
    } catch (error) {
      console.error(error);
      showNotice("Unable to save billing record");
    }
    setBillingForm(emptyBilling);
    setEditingBillingId(null);
  }

  function editBilling(item: BillingRow) {
    setEditingBillingId(item.id);
    setBillingForm({ clientId: item.clientId, date: item.date, amount: item.amount, paymentMethod: item.paymentMethod });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function removeBilling(id: string) {
    if (!window.confirm("Remove this billing record?")) return;
    const response = await fetch(`/api/admin/billing/${id}`, { method: "DELETE" });
    if (!response.ok) {
      showNotice("Unable to remove billing record");
      return;
    }
    setBillings((current) => current.filter((item) => item.id !== id));
    showNotice("Billing record removed");
  }

  async function updateOrderStatus(id: string, status: OrderRecord["status"]) {
    try {
      const response = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error("Unable to update order status.");
      setOrders((current) => current.map((item) => item.id === id ? { ...item, status } : item));
      showNotice(`Order marked as ${status}`);
    } catch (error) {
      console.error(error);
      showNotice("Unable to update order status");
    }
  }

  async function removeOrder(id: string) {
    if (!window.confirm("Remove this order?")) return;
    const response = await fetch(`/api/admin/orders/${id}`, { method: "DELETE" });
    if (!response.ok) {
      showNotice("Unable to remove order");
      return;
    }
    setOrders((current) => current.filter((item) => item.id !== id));
    showNotice("Order removed");
  }

  function handleSelectInvoiceClient(clientId: string) {
    const found = clients.find((c) => c.id === clientId);
    if (!found) {
      setInvoiceForm((prev) => ({ ...prev, clientId }));
      return;
    }
    const pkg = packages.find((p) => p.id === found.packageId);
    setInvoiceForm((prev) => ({
      ...prev,
      clientId,
      customerName: found.name,
      customerEmail: found.contact.includes("@") ? found.contact : prev.customerEmail,
      projectName: found.project,
      items: pkg
        ? [{ description: `Monthly Hosting — ${pkg.name} (${pkg.resource})`, quantity: 1, unitPrice: pkg.monthlyPrice * 1000 }]
        : prev.items,
    }));
  }

  async function saveInvoice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!invoiceForm.customerName || !invoiceForm.customerEmail || !invoiceForm.projectName) return;
    try {
      const response = await fetch("/api/admin/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(invoiceForm),
      });
      if (!response.ok) throw new Error("Unable to create invoice.");
      const created = await response.json() as InvoiceRecord;
      setInvoices((current) => [created, ...current]);
      setInvoiceForm(emptyInvoice);
      showNotice(`Invoice ${created.invoiceNumber} created`);
    } catch (error) {
      console.error(error);
      showNotice("Unable to create invoice");
    }
  }

  async function updateInvoiceStatus(id: string, status: InvoiceRecord["status"]) {
    try {
      const response = await fetch(`/api/admin/invoices/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error("Unable to update invoice.");
      const updated = await response.json() as InvoiceRecord;
      setInvoices((current) => current.map((item) => item.id === id ? updated : item));
      if (status === "Paid") void loadData();
      showNotice(`Invoice marked as ${status}`);
    } catch (error) {
      console.error(error);
      showNotice("Unable to update invoice");
    }
  }

  async function removeInvoice(id: string) {
    if (!window.confirm("Remove this invoice?")) return;
    const response = await fetch(`/api/admin/invoices/${id}`, { method: "DELETE" });
    if (!response.ok) {
      showNotice("Unable to remove invoice");
      return;
    }
    setInvoices((current) => current.filter((item) => item.id !== id));
    showNotice("Invoice removed");
  }

  function copyInvoiceLink(inv: InvoiceRecord) {
    const url = `${window.location.origin}/invoice/${inv.id}?token=${inv.shareToken}`;
    void navigator.clipboard.writeText(url);
    showNotice(`Copied link for ${inv.invoiceNumber}`);
  }

  async function savePaymentMethod(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!paymentMethodForm.name.trim() || !paymentMethodForm.description.trim()) return;
    try {
      const id = editingPaymentMethodId ?? makeId("pm");
      const response = await fetch(editingPaymentMethodId ? `/api/admin/payment-methods/${id}` : "/api/admin/payment-methods", {
        method: editingPaymentMethodId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...paymentMethodForm, id }),
      });
      if (!response.ok) throw new Error("Unable to save payment method.");
      const saved = await response.json() as PaymentMethodRecord;
      setPaymentMethods((current) => editingPaymentMethodId ? current.map((item) => item.id === id ? saved : item) : [...current, saved]);
      showNotice(editingPaymentMethodId ? "Payment method updated" : "Payment method added");
    } catch (error) {
      console.error(error);
      showNotice("Unable to save payment method");
    }
    setPaymentMethodForm(emptyPaymentMethod);
    setEditingPaymentMethodId(null);
  }

  function editPaymentMethod(item: PaymentMethodRecord) {
    setEditingPaymentMethodId(item.id);
    setPaymentMethodForm({
      name: item.name,
      description: item.description,
      icon: item.icon ?? "",
      accountInfo: item.accountInfo ?? "",
      active: item.active,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function togglePaymentMethod(item: PaymentMethodRecord) {
    try {
      const response = await fetch(`/api/admin/payment-methods/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...item, active: !item.active }),
      });
      if (!response.ok) throw new Error("Unable to update payment method.");
      setPaymentMethods((current) => current.map((entry) => entry.id === item.id ? { ...entry, active: !entry.active } : entry));
      showNotice(`${item.name} ${item.active ? "deactivated" : "activated"}`);
    } catch (error) {
      console.error(error);
      showNotice("Unable to update payment method");
    }
  }

  async function removePaymentMethod(id: string) {
    if (!window.confirm("Remove this payment method?")) return;
    const response = await fetch(`/api/admin/payment-methods/${id}`, { method: "DELETE" });
    if (!response.ok) {
      showNotice("Unable to remove payment method");
      return;
    }
    setPaymentMethods((current) => current.filter((item) => item.id !== id));
    showNotice("Payment method removed");
  }

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="brand admin-brand" href="/" aria-label="Back to Sendiko home">
          <span className="brand-mark">SSH</span>
          <span className="brand-name">Sendiko Service Hosting</span>
        </Link>
        <div className="admin-user">
          <span className="admin-avatar">S</span>
          <span><strong>{adminSeed.name}</strong><small>{adminSeed.email}</small></span>
        </div>
        <nav className="admin-nav" aria-label="Admin navigation">
          {sections.map((item) => (
            <Link key={item.id} className={section === item.id ? "active" : ""} href={`/admin/${item.id}`}>
              <span>{item.icon}</span>{item.label}
            </Link>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <span className="live-dot" /> local workspace
          <button onClick={() => void loadData()}>refresh database</button>
          <button onClick={() => { void fetch("/api/admin/logout", { method: "POST" }).then(() => router.push("/admin/login")); }}>sign out</button>
        </div>
      </aside>

      <section className="admin-content">
        <header className="admin-header">
          <div><p className="eyebrow">workspace / {section}</p><h1>{section === "overview" ? "Good morning, Sendiko." : section === "payment-methods" ? "Manage payment methods." : `Manage ${section}.`}</h1></div>
          <Link className="admin-preview-link" href="/">view public site ↗</Link>
        </header>
        {notice && <div className="admin-notice" role="status">{notice}</div>}

        {section === "overview" && (
          <div className="admin-overview">
            <div className="admin-stat-grid">
              <div className="admin-stat"><span>active packages</span><strong>{packages.filter((item) => item.active).length}</strong><small>across {new Set(packages.map((item) => item.name)).size} services</small></div>
              <div className="admin-stat"><span>monthly from</span><strong>Rp 50K</strong><small>current entry price</small></div>
              <div className="admin-stat"><span>clients</span><strong>{clients.length}</strong><small>{clients.length ? "managed records" : "ready for your first client"}</small></div>
              <div className="admin-stat"><span>pending orders</span><strong>{orders.filter((item) => item.status === "Pending").length}</strong><small>{orders.length ? `${orders.length} total orders` : "no orders yet"}</small></div>
              <div className="admin-stat"><span>unpaid invoices</span><strong>{invoices.filter((item) => item.status === "Unpaid" || item.status === "Overdue").length}</strong><small>{formatAmount(invoices.filter((item) => item.status === "Unpaid" || item.status === "Overdue").reduce((sum, i) => sum + i.totalAmount, 0))} due</small></div>
            </div>
            <div className="admin-panel admin-quick-panel">
              <div className="admin-panel-heading"><div><p className="eyebrow">quick actions</p><h2>Keep the catalog current.</h2></div><span className="admin-panel-icon">↗</span></div>
              <p>Packages here power your pricing catalog. Add the client after a project is confirmed so you can track deployments and payments in one place.</p>
              <div className="admin-quick-actions"><Link className="admin-primary-button" href="/admin/packages">manage packages <span>↗</span></Link><Link className="admin-secondary-button" href="/admin/clients">add a client <span>+</span></Link></div>
            </div>
            <div className="admin-panel">
              <div className="admin-panel-heading"><div><p className="eyebrow">catalog snapshot</p><h2>Current service mix</h2></div><Link className="admin-text-button" href="/admin/packages">see all ↗</Link></div>
              <div className="snapshot-list">{["JavaScript API", "Laravel API", "JavaScript Website", "Laravel Website"].map((name) => <div key={name}><span>{name}</span><b>{packages.filter((item) => item.name === name && item.active).length} tiers</b><i /></div>)}</div>
            </div>
          </div>
        )}

        {section === "packages" && <div className="admin-management">
          <div className="admin-panel admin-form-panel"><div className="admin-panel-heading"><div><p className="eyebrow">{editingPackageId ? "edit package" : "new package"}</p><h2>{editingPackageId ? "Update a tier." : "Add a pricing tier."}</h2></div></div>
            <form className="admin-form" onSubmit={savePackage}>
              <label>service name<input value={packageForm.name} onChange={(event) => setPackageForm({ ...packageForm, name: event.target.value })} placeholder="JavaScript API" /></label>
              <label>category<select value={packageForm.category} onChange={(event) => setPackageForm({ ...packageForm, category: event.target.value as PackageForm["category"] })}><option>API</option><option>Website</option></select></label>
              <label>stack<input value={packageForm.stack} onChange={(event) => setPackageForm({ ...packageForm, stack: event.target.value })} placeholder="Node.js / Next.js" /></label>
              <label>resource tier<input value={packageForm.resource} onChange={(event) => setPackageForm({ ...packageForm, resource: event.target.value })} placeholder="512MB RAM / 1GB storage" /></label>
              <label>setup price (K)<input type="number" min="0" value={packageForm.setupPrice} onChange={(event) => setPackageForm({ ...packageForm, setupPrice: Number(event.target.value) })} /></label>
              <label>monthly price (K)<input type="number" min="0" value={packageForm.monthlyPrice} onChange={(event) => setPackageForm({ ...packageForm, monthlyPrice: Number(event.target.value) })} /></label>
              <label className="admin-checkbox"><input type="checkbox" checked={packageForm.active} onChange={(event) => setPackageForm({ ...packageForm, active: event.target.checked })} /> visible on public site</label>
              <div className="admin-form-actions"><button className="admin-primary-button" type="submit">{editingPackageId ? "save changes" : "add package"} <span>↗</span></button>{editingPackageId && <button className="admin-secondary-button" type="button" onClick={() => { setEditingPackageId(null); setPackageForm(emptyPackage); }}>cancel</button>}</div>
            </form>
          </div>
          <div className="admin-panel admin-table-panel"><div className="admin-panel-heading"><div><p className="eyebrow">package catalog / {packages.length}</p><h2>All packages</h2></div><input className="admin-search" value={packageSearch} onChange={(event) => setPackageSearch(event.target.value)} placeholder="search packages..." /></div>
            <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>service</th><th>resource</th><th>setup</th><th>monthly</th><th>status</th><th /></tr></thead><tbody>{visiblePackages.map((item) => <tr key={item.id}><td><strong>{item.name}</strong><small>{item.stack}</small></td><td>{item.resource}</td><td>{formatPrice(item.setupPrice)}</td><td className="admin-price">{formatPrice(item.monthlyPrice)}</td><td><span className={`admin-status ${item.active ? "active" : "paused"}`}>{item.active ? "active" : "hidden"}</span></td><td className="admin-row-actions"><button onClick={() => editPackage(item)}>edit</button><button onClick={() => removePackage(item.id)}>remove</button></td></tr>)}</tbody></table></div>
          </div>
        </div>}

        {section === "clients" && <div className="admin-management">
          <div className="admin-panel admin-form-panel"><div className="admin-panel-heading"><div><p className="eyebrow">{editingClientId ? "edit client" : "new client"}</p><h2>{editingClientId ? "Update a client." : "Add a client."}</h2></div></div>
            <form className="admin-form" onSubmit={saveClient}>
              <label>client name<input value={clientForm.name} onChange={(event) => setClientForm({ ...clientForm, name: event.target.value })} placeholder="Client or team name" /></label>
              <label>project<input value={clientForm.project} onChange={(event) => setClientForm({ ...clientForm, project: event.target.value })} placeholder="Project name" /></label>
              <label>package<select value={clientForm.packageId} onChange={(event) => setClientForm({ ...clientForm, packageId: event.target.value })}><option value="">Select a package</option>{packages.map((item) => <option key={item.id} value={item.id}>{item.name} / {item.resource}</option>)}</select></label>
              <label>contact<input value={clientForm.contact} onChange={(event) => setClientForm({ ...clientForm, contact: event.target.value })} placeholder="WhatsApp or email" /></label>
              <label>status<select value={clientForm.status} onChange={(event) => setClientForm({ ...clientForm, status: event.target.value as ClientForm["status"] })}><option>Lead</option><option>Active</option><option>Paused</option></select></label>
              <div className="admin-form-actions"><button className="admin-primary-button" type="submit">{editingClientId ? "save changes" : "add client"} <span>↗</span></button>{editingClientId && <button className="admin-secondary-button" type="button" onClick={() => { setEditingClientId(null); setClientForm(emptyClient); }}>cancel</button>}</div>
            </form>
          </div>
          <div className="admin-panel admin-table-panel"><div className="admin-panel-heading"><div><p className="eyebrow">client list / {clients.length}</p><h2>Project clients</h2></div><input className="admin-search" value={clientSearch} onChange={(event) => setClientSearch(event.target.value)} placeholder="search clients..." /></div>
            {visibleClients.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>client</th><th>project</th><th>package</th><th>contact</th><th>status</th><th /></tr></thead><tbody>{visibleClients.map((item) => <tr key={item.id}><td><strong>{item.name}</strong></td><td>{item.project}</td><td>{packages.find((packageItem) => packageItem.id === item.packageId)?.name ?? "Unassigned"}</td><td>{item.contact}</td><td><span className={`admin-status ${item.status.toLowerCase()}`}>{item.status}</span></td><td className="admin-row-actions"><button onClick={() => editClient(item)}>edit</button><button onClick={() => removeClient(item.id)}>remove</button></td></tr>)}</tbody></table></div> : <div className="admin-empty"><span>◎</span><h3>No client records yet.</h3><p>Add a client when a project is confirmed. Your seeded catalog is ready above.</p></div>}
          </div>
        </div>}

        {section === "billing" && <div className="admin-management">
          <div className="admin-panel admin-form-panel"><div className="admin-panel-heading"><div><p className="eyebrow">{editingBillingId ? "edit billing" : "new billing"}</p><h2>{editingBillingId ? "Update a payment." : "Record a payment."}</h2></div></div>
            <form className="admin-form" onSubmit={saveBilling}>
              <label>client<select value={billingForm.clientId} onChange={(event) => setBillingForm({ ...billingForm, clientId: event.target.value })}><option value="">Select a client</option>{clients.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
              <label>date<input type="date" value={billingForm.date} onChange={(event) => setBillingForm({ ...billingForm, date: event.target.value })} /></label>
              <label>amount (Rp)<input type="number" min="0" step="1" value={billingForm.amount} onChange={(event) => setBillingForm({ ...billingForm, amount: Number(event.target.value) })} /></label>
              <label>payment method<select value={billingForm.paymentMethod} onChange={(event) => setBillingForm({ ...billingForm, paymentMethod: event.target.value })}>{paymentMethods.filter((method) => method.active).map((method) => <option key={method.id} value={method.name}>{method.name}</option>)}{!paymentMethods.some((method) => method.active && method.name === billingForm.paymentMethod) && <option value={billingForm.paymentMethod}>{billingForm.paymentMethod}</option>}</select></label>
              <div className="admin-form-actions"><button className="admin-primary-button" type="submit">{editingBillingId ? "save changes" : "add payment"} <span>↗</span></button>{editingBillingId && <button className="admin-secondary-button" type="button" onClick={() => { setEditingBillingId(null); setBillingForm(emptyBilling); }}>cancel</button>}</div>
            </form>
          </div>
          <div className="admin-panel admin-table-panel"><div className="admin-panel-heading"><div><p className="eyebrow">billing records / {billings.length}</p><h2>Payment history</h2></div><input className="admin-search" value={clientSearch} onChange={(event) => setClientSearch(event.target.value)} placeholder="search billing..." /></div>
            {visibleBillings.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>client</th><th>date</th><th>amount</th><th>payment method</th><th /></tr></thead><tbody>{visibleBillings.map((item) => <tr key={item.id}><td><strong>{item.client?.name ?? "Unknown client"}</strong></td><td>{item.date}</td><td className="admin-price">{formatAmount(item.amount)}</td><td>{item.paymentMethod}</td><td className="admin-row-actions"><button onClick={() => editBilling(item)}>edit</button><button onClick={() => removeBilling(item.id)}>remove</button></td></tr>)}</tbody></table></div> : <div className="admin-empty"><span>$</span><h3>No billing records yet.</h3><p>Record a payment after adding a client.</p></div>}
          </div>
        </div>}

        {section === "invoices" && <div className="admin-management">
          <div className="admin-panel admin-form-panel"><div className="admin-panel-heading"><div><p className="eyebrow">new invoice</p><h2>Create an invoice.</h2></div></div>
            <form className="admin-form" onSubmit={saveInvoice}>
              <label>client (optional auto-fill)<select value={invoiceForm.clientId} onChange={(event) => handleSelectInvoiceClient(event.target.value)}><option value="">Custom recipient</option>{clients.map((item) => <option key={item.id} value={item.id}>{item.name} — {item.project}</option>)}</select></label>
              <label>customer name<input required value={invoiceForm.customerName} onChange={(event) => setInvoiceForm({ ...invoiceForm, customerName: event.target.value })} placeholder="Ahmad Fauzi" /></label>
              <label>customer email<input required type="email" value={invoiceForm.customerEmail} onChange={(event) => setInvoiceForm({ ...invoiceForm, customerEmail: event.target.value })} placeholder="ahmad@student.ac.id" /></label>
              <label>project name<input required value={invoiceForm.projectName} onChange={(event) => setInvoiceForm({ ...invoiceForm, projectName: event.target.value })} placeholder="Library System" /></label>
              <label>due date<input required type="date" value={invoiceForm.dueDate} onChange={(event) => setInvoiceForm({ ...invoiceForm, dueDate: event.target.value })} /></label>
              <label>payment method<select value={invoiceForm.paymentMethod} onChange={(event) => setInvoiceForm({ ...invoiceForm, paymentMethod: event.target.value })}>{paymentMethods.filter((method) => method.active).map((method) => <option key={method.id} value={method.name}>{method.name}</option>)}</select></label>
              <div style={{ display: "grid", gap: "8px" }}>
                <span style={{ fontSize: "12px", color: "var(--muted)", fontFamily: "var(--font-geist-mono), monospace" }}>line items</span>
                {invoiceForm.items.map((item, idx) => (
                  <div key={idx} style={{ display: "grid", gridTemplateColumns: "1fr 64px 100px auto", gap: "6px", alignItems: "center" }}>
                    <input required placeholder="Description" value={item.description} onChange={(e) => setInvoiceForm((prev) => ({ ...prev, items: prev.items.map((entry, i) => i === idx ? { ...entry, description: e.target.value } : entry) }))} />
                    <input required type="number" min="1" value={item.quantity} onChange={(e) => setInvoiceForm((prev) => ({ ...prev, items: prev.items.map((entry, i) => i === idx ? { ...entry, quantity: Number(e.target.value) } : entry) }))} />
                    <input required type="number" min="0" value={item.unitPrice} onChange={(e) => setInvoiceForm((prev) => ({ ...prev, items: prev.items.map((entry, i) => i === idx ? { ...entry, unitPrice: Number(e.target.value) } : entry) }))} />
                    {invoiceForm.items.length > 1 && <button type="button" className="admin-secondary-button" onClick={() => setInvoiceForm((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== idx) }))}>×</button>}
                  </div>
                ))}
                <button type="button" className="admin-secondary-button" onClick={() => setInvoiceForm((prev) => ({ ...prev, items: [...prev.items, { description: "", quantity: 1, unitPrice: 0 }] }))}>+ add item</button>
              </div>
              <label>discount (Rp)<input type="number" min="0" value={invoiceForm.discount} onChange={(event) => setInvoiceForm({ ...invoiceForm, discount: Number(event.target.value) })} /></label>
              <label>notes<input value={invoiceForm.notes} onChange={(event) => setInvoiceForm({ ...invoiceForm, notes: event.target.value })} placeholder="Optional notes" /></label>
              <div className="admin-form-actions"><button className="admin-primary-button" type="submit">create invoice <span>↗</span></button></div>
            </form>
          </div>
          <div className="admin-panel admin-table-panel">
            <div className="admin-panel-heading">
              <div><p className="eyebrow">invoices / {invoices.length}</p><h2>Invoice queue</h2></div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <select className="admin-search" style={{ maxWidth: "130px" }} value={invoiceStatusFilter} onChange={(e) => setInvoiceStatusFilter(e.target.value)}>
                  <option value="All">All statuses</option>
                  <option value="Unpaid">Unpaid</option>
                  <option value="Paid">Paid</option>
                  <option value="Overdue">Overdue</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
                <input className="admin-search" value={invoiceSearch} onChange={(event) => setInvoiceSearch(event.target.value)} placeholder="search invoices..." />
              </div>
            </div>
            {visibleInvoices.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>invoice</th><th>customer</th><th>due</th><th>total</th><th>status</th><th /></tr></thead><tbody>{visibleInvoices.map((item) => <tr key={item.id}><td><strong>{item.invoiceNumber}</strong><small>{item.projectName}</small></td><td><strong>{item.customerName}</strong><small>{item.customerEmail}</small></td><td>{item.dueDate.slice(0, 10)}</td><td className="admin-price">{formatAmount(item.totalAmount)}</td><td><select className="admin-search" style={{ maxWidth: "115px", minHeight: "32px" }} value={item.status} onChange={(event) => void updateInvoiceStatus(item.id, event.target.value as InvoiceRecord["status"])}><option>Unpaid</option><option>Paid</option><option>Overdue</option><option>Cancelled</option></select></td><td className="admin-row-actions"><Link href={`/invoice/${item.id}?token=${item.shareToken}`} target="_blank">open</Link><button onClick={() => copyInvoiceLink(item)}>copy link</button><button onClick={() => removeInvoice(item.id)}>remove</button></td></tr>)}</tbody></table></div> : <div className="admin-empty"><span>🧾</span><h3>No invoices yet.</h3><p>Create a manual invoice or place an order to auto-generate one.</p></div>}
          </div>
        </div>}

        {section === "orders" && <div className="admin-management">
          <div className="admin-panel admin-form-panel"><div className="admin-panel-heading"><div><p className="eyebrow">order workflow</p><h2>How orders move.</h2></div></div>
            <p style={{ color: "var(--muted)", fontSize: "13px", lineHeight: 1.7, margin: "24px 0 0" }}>Orders arrive from the public checkout as <strong>Pending</strong>. Confirm a transfer, mark it <strong>Completed</strong> once the server is deployed, or cancel it. Removing an order is permanent.</p>
            <div className="admin-form" style={{ marginTop: "24px" }}>
              <div style={{ color: "var(--muted)", font: "12px var(--font-geist-mono), monospace" }}>Status breakdown</div>
              <div className="snapshot-list">{[["Pending", orders.filter((item) => item.status === "Pending").length], ["Confirmed", orders.filter((item) => item.status === "Confirmed").length], ["Completed", orders.filter((item) => item.status === "Completed").length], ["Cancelled", orders.filter((item) => item.status === "Cancelled").length]].map(([label, count]) => <div key={String(label)}><span>{label}</span><b>{count} orders</b><i /></div>)}</div>
            </div>
          </div>
          <div className="admin-panel admin-table-panel"><div className="admin-panel-heading"><div><p className="eyebrow">incoming orders / {orders.length}</p><h2>Order queue</h2></div><input className="admin-search" value={orderSearch} onChange={(event) => setOrderSearch(event.target.value)} placeholder="search orders..." /></div>
            {visibleOrders.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>customer</th><th>package</th><th>duration</th><th>total</th><th>payment</th><th>status</th><th /></tr></thead><tbody>{visibleOrders.map((item) => <tr key={item.id}><td><strong>{item.name}</strong><small>{item.email}</small></td><td>{item.package ? `${item.package.name}` : item.packageId}<small>{item.project}</small></td><td>{item.durationMonths} mo</td><td className="admin-price">{formatAmount(item.totalAmount)}</td><td>{item.paymentMethod}</td><td><select className="admin-search" style={{ maxWidth: "120px", minHeight: "32px" }} value={item.status} onChange={(event) => void updateOrderStatus(item.id, event.target.value as OrderRecord["status"])}><option>Pending</option><option>Confirmed</option><option>Completed</option><option>Cancelled</option></select></td><td className="admin-row-actions"><button onClick={() => removeOrder(item.id)}>remove</button></td></tr>)}</tbody></table></div> : <div className="admin-empty"><span>▤</span><h3>No orders yet.</h3><p>Orders placed on the public checkout page will appear here.</p></div>}
          </div>
        </div>}

        {section === "payment-methods" && <div className="admin-management">
          <div className="admin-panel admin-form-panel"><div className="admin-panel-heading"><div><p className="eyebrow">{editingPaymentMethodId ? "edit payment method" : "new payment method"}</p><h2>{editingPaymentMethodId ? "Update a payment method." : "Add a payment method."}</h2></div></div>
            <form className="admin-form" onSubmit={savePaymentMethod}>
              <label>name<input value={paymentMethodForm.name} onChange={(event) => setPaymentMethodForm({ ...paymentMethodForm, name: event.target.value })} placeholder="Bank Transfer - Bank Jago" /></label>
              <label>description<input value={paymentMethodForm.description} onChange={(event) => setPaymentMethodForm({ ...paymentMethodForm, description: event.target.value })} placeholder="Direct bank transfer" /></label>
              <label>icon<input value={paymentMethodForm.icon ?? ""} onChange={(event) => setPaymentMethodForm({ ...paymentMethodForm, icon: event.target.value })} placeholder="Optional symbol (e.g. ¤)" /></label>
              <label>account info<input value={paymentMethodForm.accountInfo ?? ""} onChange={(event) => setPaymentMethodForm({ ...paymentMethodForm, accountInfo: event.target.value })} placeholder="1234567890 a.n. Sendiko" /></label>
              <label className="admin-checkbox"><input type="checkbox" checked={paymentMethodForm.active} onChange={(event) => setPaymentMethodForm({ ...paymentMethodForm, active: event.target.checked })} /> available at checkout</label>
              <div className="admin-form-actions"><button className="admin-primary-button" type="submit">{editingPaymentMethodId ? "save changes" : "add method"} <span>↗</span></button>{editingPaymentMethodId && <button className="admin-secondary-button" type="button" onClick={() => { setEditingPaymentMethodId(null); setPaymentMethodForm(emptyPaymentMethod); }}>cancel</button>}</div>
            </form>
          </div>
          <div className="admin-panel admin-table-panel"><div className="admin-panel-heading"><div><p className="eyebrow">payment methods / {paymentMethods.length}</p><h2>Payment channels</h2></div><input className="admin-search" value={paymentMethodSearch} onChange={(event) => setPaymentMethodSearch(event.target.value)} placeholder="search methods..." /></div>
            {visiblePaymentMethods.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>method</th><th>account info</th><th>status</th><th /></tr></thead><tbody>{visiblePaymentMethods.map((item) => <tr key={item.id}><td><strong>{item.icon ? `${item.icon} ` : ""}{item.name}</strong><small>{item.description}</small></td><td>{item.accountInfo ?? "—"}</td><td><span className={`admin-status ${item.active ? "active" : "paused"}`}>{item.active ? "active" : "disabled"}</span></td><td className="admin-row-actions"><button onClick={() => editPaymentMethod(item)}>edit</button><button onClick={() => togglePaymentMethod(item)}>{item.active ? "disable" : "enable"}</button><button onClick={() => removePaymentMethod(item.id)}>remove</button></td></tr>)}</tbody></table></div> : <div className="admin-empty"><span>¤</span><h3>No payment methods yet.</h3><p>Add a channel customers can pay through.</p></div>}
          </div>
        </div>}
      </section>
    </main>
  );
}
