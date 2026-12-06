import { NextResponse } from "next/server";
import { requireAdmin } from "../../../../lib/auth";
import { createManualInvoice } from "../../../../lib/invoice-service";
import { prisma } from "../../../../lib/prisma";

export async function GET() {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  try {
    const invoices = await prisma.invoice.findMany({
      include: { items: true },
      orderBy: { issueDate: "desc" },
    });
    return NextResponse.json(invoices);
  } catch (error) {
    console.error("Failed to load invoices:", error);
    return NextResponse.json({ error: "Unable to load invoices." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  let body: {
    clientId?: string;
    customerId?: string;
    customerName?: string;
    customerEmail?: string;
    projectName?: string;
    paymentMethod?: string;
    dueDate?: string;
    discount?: number;
    notes?: string;
    items?: Array<{ description?: string; quantity?: number; unitPrice?: number }>;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
  }

  const customerName = body.customerName?.trim();
  const customerEmail = body.customerEmail?.trim().toLowerCase();
  const projectName = body.projectName?.trim();
  const paymentMethod = body.paymentMethod?.trim() || "Bank Transfer - Bank Jago";

  if (!customerName || !customerEmail || !projectName) {
    return NextResponse.json(
      { error: "Customer name, email, and project name are required." },
      { status: 400 },
    );
  }

  const dueDate = body.dueDate ? new Date(`${body.dueDate}T23:59:59.000Z`) : new Date(Date.now() + 3 * 86400000);
  if (Number.isNaN(dueDate.getTime())) {
    return NextResponse.json({ error: "Invalid due date." }, { status: 400 });
  }

  const validItems = (body.items ?? []).filter(
    (item) => item.description && item.description.trim().length > 0 && Number(item.unitPrice) >= 0,
  );
  if (validItems.length === 0) {
    return NextResponse.json({ error: "At least one valid line item is required." }, { status: 400 });
  }

  try {
    const created = await createManualInvoice({
      clientId: body.clientId || null,
      customerId: body.customerId || null,
      customerName,
      customerEmail,
      projectName,
      paymentMethod,
      dueDate,
      discount: Number(body.discount) || 0,
      notes: body.notes,
      items: validItems.map((item) => ({
        description: item.description!.trim(),
        quantity: Number(item.quantity) || 1,
        unitPrice: Number(item.unitPrice) || 0,
      })),
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("Failed to create invoice:", error);
    return NextResponse.json({ error: "Unable to create invoice." }, { status: 500 });
  }
}
