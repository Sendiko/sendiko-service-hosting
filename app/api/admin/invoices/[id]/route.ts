import { NextResponse } from "next/server";
import { requireAdmin } from "../../../../../lib/auth";
import { updateInvoiceAndSync } from "../../../../../lib/invoice-service";
import { prisma } from "../../../../../lib/prisma";

const ALLOWED_STATUSES = new Set(["Unpaid", "Paid", "Overdue", "Cancelled"]);

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  let body: {
    status?: string;
    dueDate?: string;
    notes?: string | null;
    paymentMethod?: string;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
  }

  if (body.status !== undefined && !ALLOWED_STATUSES.has(body.status)) {
    return NextResponse.json({ error: "Invalid invoice status." }, { status: 400 });
  }

  let dueDate: Date | undefined;
  if (body.dueDate !== undefined) {
    dueDate = new Date(`${body.dueDate}T23:59:59.000Z`);
    if (Number.isNaN(dueDate.getTime())) {
      return NextResponse.json({ error: "Invalid due date." }, { status: 400 });
    }
  }

  try {
    const updated = await updateInvoiceAndSync(id, {
      status: body.status as "Unpaid" | "Paid" | "Overdue" | "Cancelled" | undefined,
      dueDate,
      notes: body.notes,
      paymentMethod: body.paymentMethod,
    });
    if (!updated) {
      return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (error) {
    console.error("Failed to update invoice:", error);
    return NextResponse.json({ error: "Unable to update invoice." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  try {
    await prisma.invoice.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  }
}
