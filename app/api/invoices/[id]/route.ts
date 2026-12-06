import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "../../../../lib/auth";
import { getCustomerSessionId } from "../../../../lib/customer-auth";
import { findCustomerById } from "../../../../lib/customer-service";
import { getInvoiceById } from "../../../../lib/invoice-service";
import { prisma } from "../../../../lib/prisma";
import { paymentMethodSeed } from "../../../../lib/seed-data";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");

  const invoice = await getInvoiceById(id);
  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  }

  // Authorize via shareToken, admin session, or owning customer session
  let authorized = Boolean(token && token === invoice.shareToken);

  if (!authorized) {
    try {
      if (await isAdminAuthenticated()) {
        authorized = true;
      }
    } catch {
      // Admin auth not configured
    }
  }

  if (!authorized) {
    const customerId = await getCustomerSessionId();
    if (customerId) {
      if (invoice.customerId === customerId) {
        authorized = true;
      } else {
        const customer = await findCustomerById(customerId);
        if (customer && customer.email.toLowerCase() === invoice.customerEmail.toLowerCase()) {
          authorized = true;
        }
      }
    }
  }

  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized to view this invoice." }, { status: 401 });
  }

  // Fetch active payment methods for transfer instructions
  let paymentMethods = paymentMethodSeed;
  try {
    const dbMethods = await prisma.paymentMethod.findMany({ where: { active: true } });
    if (dbMethods.length > 0) {
      paymentMethods = dbMethods.map((m) => ({
        ...m,
        icon: m.icon ?? undefined,
        accountInfo: m.accountInfo ?? undefined,
        createdAt: m.createdAt.toISOString(),
        updatedAt: m.updatedAt.toISOString(),
      }));
    }
  } catch {
    // Fallback to seed
  }

  const matchedMethod = paymentMethods.find(
    (m) => m.name.toLowerCase() === invoice.paymentMethod.toLowerCase(),
  ) ?? paymentMethods[0] ?? null;

  return NextResponse.json({
    invoice,
    paymentMethodDetails: matchedMethod,
  });
}
