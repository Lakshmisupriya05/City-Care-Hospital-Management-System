import PDFDocument from 'pdfkit';
import { env } from '../config/env.js';

export function generateInvoicePdf(invoice) {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    const W = 595 - 100;

    // Header
    doc.fillColor('#0f4c81').fontSize(22).font('Helvetica-Bold').text(env.HOSPITAL_NAME, 50, 50);
    doc.fontSize(9).font('Helvetica').fillColor('#666')
      .text(env.HOSPITAL_ADDRESS, 50, 76)
      .text(`${env.HOSPITAL_PHONE} | ${env.HOSPITAL_EMAIL}`, 50, 88);
    doc.fillColor('#e63946').fontSize(16).font('Helvetica-Bold').text('INVOICE', 420, 50, { width: 125, align: 'right' });
    doc.fillColor('#333').fontSize(9).font('Helvetica')
      .text(`No: ${invoice.invoiceNo}`, 420, 72, { width: 125, align: 'right' })
      .text(`Date: ${new Date(invoice.createdAt).toLocaleDateString('en-IN')}`, 420, 84, { width: 125, align: 'right' });

    doc.moveTo(50, 105).lineTo(545, 105).strokeColor('#e0e0e0').stroke();

    // Patient info
    doc.fillColor('#333').fontSize(10).font('Helvetica-Bold').text('BILL TO:', 50, 118);
    doc.font('Helvetica').text(invoice.patient?.name || 'N/A', 50, 132)
      .text(`Patient ID: ${invoice.patient?.patientUid || 'N/A'}`, 50, 146)
      .text(invoice.patient?.phone || '', 50, 160);

    // Table header
    const tTop = 190;
    doc.fillColor('#0f4c81').rect(50, tTop, W, 24).fill();
    doc.fillColor('#fff').fontSize(9).font('Helvetica-Bold')
      .text('DESCRIPTION', 60, tTop + 7)
      .text('TYPE', 320, tTop + 7)
      .text('QTY', 385, tTop + 7)
      .text('RATE', 420, tTop + 7)
      .text('AMOUNT', 465, tTop + 7, { width: 80, align: 'right' });

    let y = tTop + 32;
    (invoice.items || []).forEach((item, i) => {
      if (i % 2 === 0) doc.fillColor('#f8f9fa').rect(50, y - 4, W, 22).fill();
      doc.fillColor('#333').font('Helvetica').fontSize(9)
        .text(item.description, 60, y, { width: 250 })
        .text(item.itemType, 320, y)
        .text(String(item.quantity), 385, y)
        .text(`Rs.${Number(item.unitPrice).toFixed(2)}`, 420, y)
        .text(`Rs.${Number(item.total).toFixed(2)}`, 465, y, { width: 80, align: 'right' });
      y += 22;
    });

    y += 12;
    doc.moveTo(50, y).lineTo(545, y).strokeColor('#e0e0e0').stroke();
    y += 10;
    const addRow = (label, val, bold) => {
      doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(10).fillColor(bold ? '#0f4c81' : '#555')
        .text(label, 380, y)
        .text(val, 465, y, { width: 80, align: 'right' });
      y += 18;
    };
    addRow('Subtotal:', `Rs.${Number(invoice.totalAmount + invoice.discount).toFixed(2)}`);
    addRow('Discount:', `- Rs.${Number(invoice.discount).toFixed(2)}`);
    addRow('TOTAL:', `Rs.${Number(invoice.totalAmount).toFixed(2)}`, true);

    const sc = { PAID: '#2a9d8f', PARTIALLY_PAID: '#e9c46a', ISSUED: '#0f4c81', OVERDUE: '#e63946' };
    doc.roundedRect(50, y + 8, 90, 22, 4).fillColor(sc[invoice.status] || '#888').fill();
    doc.fillColor('#fff').fontSize(10).font('Helvetica-Bold')
      .text((invoice.status || '').replace('_', ' '), 50, y + 14, { width: 90, align: 'center' });

    doc.moveTo(50, 780).lineTo(545, 780).strokeColor('#e0e0e0').stroke();
    doc.fillColor('#aaa').fontSize(8).font('Helvetica')
      .text(`Thank you for choosing ${env.HOSPITAL_NAME}. Get well soon!`, 50, 790, { align: 'center', width: W });
    doc.end();
  });
}

export function generateLabReportPdf(test) {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));

    doc.fillColor('#0f4c81').fontSize(20).font('Helvetica-Bold').text(env.HOSPITAL_NAME, 50, 50);
    doc.fontSize(9).font('Helvetica').fillColor('#666').text('Laboratory Report', 50, 74);
    doc.moveTo(50, 90).lineTo(545, 90).strokeColor('#e0e0e0').stroke();
    doc.fillColor('#333').fontSize(11).font('Helvetica-Bold').text('Test Report', 50, 108);
    doc.font('Helvetica').fontSize(10)
      .text(`Patient: ${test.patient?.name || 'N/A'}  |  ID: ${test.patient?.patientUid || 'N/A'}`, 50, 124)
      .text(`Test: ${test.testName}`, 50, 140)
      .text(`Date: ${new Date(test.resultedAt || test.orderedAt).toLocaleDateString('en-IN')}`, 50, 156)
      .text(`Status: ${test.status}`, 50, 172);

    if (test.resultData) {
      doc.moveDown().fillColor('#0f4c81').fontSize(11).font('Helvetica-Bold').text('Results', 50, 200);
      const results = typeof test.resultData === 'string' ? JSON.parse(test.resultData) : test.resultData;
      let y = 220;
      Object.entries(results).forEach(([k, v]) => {
        doc.fillColor('#333').font('Helvetica').fontSize(10).text(`${k}:`, 50, y)
          .fillColor('#0f4c81').font('Helvetica-Bold').text(String(v), 200, y);
        y += 18;
      });
    }
    doc.end();
  });
}
