export async function generatePatientUid(prismaClient) {
  const count = await prismaClient.patient.count();
  const year = new Date().getFullYear();
  return `HMS-${year}-${String(count + 1).padStart(5, '0')}`;
}

export async function generateInvoiceNo(prismaClient) {
  const count = await prismaClient.invoice.count();
  const year = new Date().getFullYear();
  return `INV-${year}-${String(count + 1).padStart(5, '0')}`;
}
