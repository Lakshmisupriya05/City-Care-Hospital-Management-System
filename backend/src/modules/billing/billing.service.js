import { prisma } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';
import { generateInvoiceNo } from '../../utils/generators.js';
import { generateInvoicePdf } from '../../utils/pdfGenerator.js';

export async function list({ patientId, status, page = 1, limit = 20 }) {
  const skip = (Number(page) - 1) * Number(limit);
  const where = { ...(patientId && { patientId }), ...(status && { status }) };
  const [invoices, total] = await Promise.all([
    prisma.invoice.findMany({ where, skip, take: Number(limit), orderBy: { createdAt: 'desc' },
      include: { patient: { select: { name:true, patientUid:true, phone:true } }, items:true, payments:true } }),
    prisma.invoice.count({ where }),
  ]);
  return { invoices, total };
}

export async function create({ patientId, items = [], discount = 0, notes }) {
  const subtotal = items.reduce((s, i) => s + (i.quantity || 1) * i.unitPrice, 0);
  return prisma.$transaction(async (tx) => {
    const invoiceNo = await generateInvoiceNo(tx);
    return tx.invoice.create({
      data: { patientId, invoiceNo, notes, discount, totalAmount: subtotal - discount, status: 'ISSUED',
        items: { create: items.map(i => ({ ...i, total: (i.quantity || 1) * i.unitPrice })) } },
      include: { items:true, patient: { select: { name:true, patientUid:true } } },
    });
  });
}

export async function get(id) {
  const inv = await prisma.invoice.findUnique({ where: { id }, include: { items:true, payments:true, patient:true } });
  if (!inv) throw new AppError('Invoice not found', 404);
  return inv;
}

export async function update(id, body) {
  return prisma.invoice.update({ where: { id }, data: body });
}

export async function addItems(invoiceId, items) {
  const created = await prisma.invoiceItem.createMany({ data: items.map(i => ({ ...i, invoiceId, total: (i.quantity||1) * i.unitPrice })) });
  const inv = await prisma.invoice.findUnique({ where: { id: invoiceId }, include: { items:true } });
  const newTotal = inv.items.reduce((s, i) => s + Number(i.total), 0);
  await prisma.invoice.update({ where: { id: invoiceId }, data: { totalAmount: newTotal } });
  return created;
}

export async function recordPayment(invoiceId, { amount, method, transactionId, receivedBy }) {
  const inv = await prisma.invoice.findUnique({ where: { id: invoiceId }, include: { payments:true } });
  if (!inv) throw new AppError('Invoice not found', 404);
  const totalPaid = inv.payments.reduce((s, p) => s + Number(p.amount), 0) + Number(amount);
  const status = totalPaid >= Number(inv.totalAmount) ? 'PAID' : 'PARTIALLY_PAID';
  await prisma.$transaction([
    prisma.payment.create({ data: { invoiceId, amount, method, transactionId, receivedBy } }),
    prisma.invoice.update({ where: { id: invoiceId }, data: { status } }),
  ]);
  return get(invoiceId);
}

export async function downloadPdf(invoiceId) {
  const inv = await get(invoiceId);
  return generateInvoicePdf(inv);
}

export async function createFromEhr(ehr, doctor) {
  await create({
    patientId: ehr.patientId,
    items: [{ description: `Consultation - Dr. ${doctor?.name || ''} (${ehr.appointmentType || 'OPD'})`,
      itemType: 'CONSULTATION', quantity: 1, unitPrice: doctor?.consultationFee || 500 }],
  }).catch(() => {});
}
