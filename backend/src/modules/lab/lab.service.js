import { prisma } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';
import { uploadFile } from '../../utils/fileUpload.js';
import { generateLabReportPdf } from '../../utils/pdfGenerator.js';
import { queueNotification } from '../../utils/notificationQueue.js';

export async function order({ ehrId, patientId, testName }) {
  return prisma.labTest.create({ data: { ehrId, patientId, testName } });
}

export async function list({ status, page = 1, limit = 20 }) {
  const skip = (Number(page) - 1) * Number(limit);
  const where = { ...(status && { status }) };
  const [tests, total] = await Promise.all([
    prisma.labTest.findMany({ where, skip, take: Number(limit), orderBy: { orderedAt: 'desc' },
      include: { patient: { select: { name:true, patientUid:true } } } }),
    prisma.labTest.count({ where }),
  ]);
  return { tests, total };
}

export async function get(id) {
  const t = await prisma.labTest.findUnique({ where: { id }, include: { patient:true, ehr:true } });
  if (!t) throw new AppError('Lab test not found', 404);
  return t;
}

export async function updateStatus(id, status) {
  return prisma.labTest.update({ where: { id }, data: { status } });
}

export async function uploadResult(testId, resultData, file) {
  const test = await prisma.labTest.findUnique({ where: { id: testId }, include: { patient: { include: { user: { select: { email:true } } } } } });
  if (!test) throw new AppError('Lab test not found', 404);
  let reportUrl = null;
  if (file) reportUrl = await uploadFile(file, `lab-reports/${testId}`);
  const updated = await prisma.labTest.update({
    where: { id: testId },
    data: { status: 'COMPLETED', resultData: resultData ? JSON.parse(resultData) : {}, reportUrl, resultedAt: new Date() },
  });
  await queueNotification({
    type: 'LAB_REPORT_READY',
    payload: { testName: test.testName, email: test.patient?.user?.email, phone: test.patient?.phone },
    delay: new Date(),
  });
  return updated;
}

export async function downloadPdf(testId) {
  const test = await prisma.labTest.findUnique({ where: { id: testId }, include: { patient: { select: { name:true, patientUid:true, dob:true } } } });
  if (!test) throw new AppError('Lab test not found', 404);
  return generateLabReportPdf(test);
}
