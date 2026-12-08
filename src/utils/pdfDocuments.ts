import { jsPDF } from 'jspdf';
import { Order } from '../types';
import {
  formatOrderDisplayId,
  getOrderInvoiceNumber,
  getOrderLabelNumber,
  isSafeHttpUrl,
  numberToIndianWords,
} from './format';

function formatPdfRs(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `Rs. ${new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(safe)}`;
}

function formatPdfDate(ts: unknown): string {
  let millis = 0;
  if (typeof ts === 'number') {
    millis = ts;
  } else if (ts && typeof ts === 'object') {
    const maybe = ts as { toMillis?: () => number; seconds?: number };
    if (typeof maybe.toMillis === 'function') millis = maybe.toMillis();
    else if (typeof maybe.seconds === 'number') millis = maybe.seconds * 1000;
  }
  const d = millis ? new Date(millis) : new Date();
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function drawVectorBarcode(
  doc: jsPDF,
  code: string,
  x: number,
  y: number,
  width: number,
  height: number
) {
  // Deterministic crisp vector bars for A4 shipping label
  const patternBits: number[] = [1, 0, 1, 1, 0, 1];
  for (let i = 0; i < code.length; i++) {
    const ch = code.charCodeAt(i);
    for (let b = 0; b < 7; b++) {
      patternBits.push((ch >> b) & 1);
      patternBits.push((b + i) % 2 === 0 ? 1 : 0);
    }
  }
  patternBits.push(1, 0, 1, 1, 0, 1);

  const barUnit = width / patternBits.length;
  doc.setFillColor(17, 24, 39);
  for (let i = 0; i < patternBits.length; i++) {
    if (patternBits[i] === 1) {
      doc.rect(x + i * barUnit, y, Math.max(barUnit * 0.9, 0.25), height, 'F');
    }
  }
}

export function downloadShippingLabelPdf(order: Order): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const displayOrderId = formatOrderDisplayId(order.id);
  const labelNumber = getOrderLabelNumber(order.id, order.labelNumber);
  const invoiceNumber = getOrderInvoiceNumber(order.id, order.invoiceNumber);
  const isCod = order.paymentMode === 'Cash on Delivery';

  const margin = 12;
  const pageWidth = 210;
  const contentW = pageWidth - margin * 2; // 186mm
  let y = 12;

  // Outer A4 Label Frame
  doc.setDrawColor(17, 24, 39);
  doc.setLineWidth(0.7);
  doc.rect(margin, y, contentW, 273);

  // Header Banner
  doc.setFillColor(159, 32, 137); // #9f2089
  doc.rect(margin, y, contentW, 22, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('KAJU COLLECTION', margin + 6, y + 10.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(
    'PRIORITY E-COMMERCE SHIPPING LABEL  |  A4 DISPATCH COPY',
    margin + 6,
    y + 17.5
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`LABEL: ${labelNumber}`, pageWidth - margin - 6, y + 10, {
    align: 'right',
  });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`ORDER: #${displayOrderId}`, pageWidth - margin - 6, y + 17, {
    align: 'right',
  });

  y += 22;

  // Payment & Routing Strip
  doc.setDrawColor(17, 24, 39);
  doc.setLineWidth(0.4);
  doc.line(margin, y + 20, margin + contentW, y + 20);
  doc.line(margin + contentW * 0.56, y, margin + contentW * 0.56, y + 20);

  // Left: COD vs PREPAID highlight
  if (isCod) {
    doc.setFillColor(254, 242, 242);
    doc.rect(margin + 0.5, y + 0.5, contentW * 0.56 - 1, 19, 'F');
    doc.setTextColor(185, 28, 28);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('CASH ON DELIVERY (COD)', margin + 6, y + 8.5);
    doc.setTextColor(17, 24, 39);
    doc.setFontSize(11);
    doc.text(
      `AMOUNT TO COLLECT: ${formatPdfRs(order.totalAmount)}`,
      margin + 6,
      y + 15.5
    );
  } else {
    doc.setFillColor(236, 253, 245);
    doc.rect(margin + 0.5, y + 0.5, contentW * 0.56 - 1, 19, 'F');
    doc.setTextColor(3, 141, 99);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('PREPAID ORDER - PAID ONLINE', margin + 6, y + 8.5);
    doc.setTextColor(17, 24, 39);
    doc.setFontSize(10.5);
    doc.text('DO NOT COLLECT CASH FROM CUSTOMER', margin + 6, y + 15.5);
  }

  // Right: PIN Code Routing Box
  doc.setTextColor(75, 85, 99);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('DESTINATION PIN CODE', margin + contentW * 0.56 + 6, y + 6.5);
  doc.setTextColor(17, 24, 39);
  doc.setFontSize(19);
  doc.text(order.pinCode || '------', margin + contentW * 0.56 + 6, y + 16);

  y += 20;

  // Vector Barcode Row
  doc.setDrawColor(17, 24, 39);
  doc.line(margin, y + 32, margin + contentW, y + 32);
  drawVectorBarcode(doc, `${labelNumber}-${displayOrderId}`, margin + 18, y + 4, contentW - 36, 18);
  doc.setFont('courier', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(17, 24, 39);
  doc.text(
    `* ${labelNumber}  |  #${displayOrderId} *`,
    pageWidth / 2,
    y + 28,
    { align: 'center' }
  );

  y += 32;

  // Ship To (Customer) Block
  doc.setFillColor(248, 248, 250);
  doc.rect(margin + 0.4, y + 0.4, contentW - 0.8, 52, 'F');
  doc.setDrawColor(17, 24, 39);
  doc.line(margin, y + 52, margin + contentW, y + 52);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(159, 32, 137);
  doc.text('DELIVER TO (CUSTOMER SHIPPING ADDRESS):', margin + 6, y + 7.5);

  doc.setTextColor(17, 24, 39);
  doc.setFontSize(15);
  doc.text(order.customerName.toUpperCase(), margin + 6, y + 15.5);

  const fullAddress = order.houseStreet
    ? `${order.houseStreet}, ${order.city || ''}, ${order.state || ''}`
    : order.address;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  const addrLines = doc.splitTextToSize(fullAddress, contentW - 14);
  doc.text(addrLines.slice(0, 3), margin + 6, y + 23);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.text(`PIN CODE: ${order.pinCode}`, margin + 6, y + 40.5);
  const contactText =
    order.phoneNumber &&
    order.whatsappNumber &&
    order.phoneNumber !== order.whatsappNumber
      ? `PHONE: +91 ${order.phoneNumber}  |  WHATSAPP: +91 ${order.whatsappNumber}`
      : `CONTACT / PHONE: +91 ${order.phoneNumber || order.whatsappNumber}`;
  doc.setFontSize(10.5);
  doc.text(contactText, margin + 6, y + 47.5);

  y += 52;

  // Two-column Dispatch Metadata & Seller Info
  doc.line(margin, y + 36, margin + contentW, y + 36);
  doc.line(margin + contentW * 0.5, y, margin + contentW * 0.5, y + 36);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(159, 32, 137);
  doc.text('SHIPPED BY / RETURN ADDRESS:', margin + 6, y + 7);
  doc.setTextColor(17, 24, 39);
  doc.setFontSize(11);
  doc.text('KAJU COLLECTION', margin + 6, y + 13.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text('Women\'s Ethnic & Western Apparel Store', margin + 6, y + 19.5);
  doc.text('Support Email: kajucollection0@gmail.com', margin + 6, y + 25.5);
  doc.text('If undelivered, please return to KAJU COLLECTION', margin + 6, y + 31.5);

  const rightX = margin + contentW * 0.5 + 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(159, 32, 137);
  doc.text('DISPATCH & INVOICE DETAILS:', rightX, y + 7);
  doc.setTextColor(17, 24, 39);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Order Date: ${formatPdfDate(order.createdAt)}`, rightX, y + 13.5);
  doc.text(`Invoice No: ${invoiceNumber}`, rightX, y + 19.5);
  doc.text(`Status: ${order.status.toUpperCase()}`, rightX, y + 25.5);
  const totalQty = order.items.reduce((sum, i) => sum + i.quantity, 0);
  doc.text(
    `Total Units: ${totalQty}  |  Surface / Standard Air`,
    rightX,
    y + 31.5
  );

  y += 36;

  // Courier Tracking Strip (if present)
  if (isSafeHttpUrl(order.trackingUrl)) {
    doc.setFillColor(253, 242, 250);
    doc.rect(margin + 0.4, y + 0.4, contentW - 0.8, 14, 'F');
    doc.line(margin, y + 14, margin + contentW, y + 14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(159, 32, 137);
    doc.text('COURIER TRACKING LINK:', margin + 6, y + 6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(17, 24, 39);
    doc.text(String(order.trackingUrl).slice(0, 95), margin + 6, y + 11.2);
    y += 14;
  }

  // Package Manifest Header
  doc.setFillColor(17, 24, 39);
  doc.rect(margin, y, contentW, 9, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('SL', margin + 4, y + 6);
  doc.text('ITEM DESCRIPTION', margin + 15, y + 6);
  doc.text('SIZE', margin + 122, y + 6);
  doc.text('QTY', margin + 140, y + 6);
  doc.text('AMOUNT', pageWidth - margin - 5, y + 6, { align: 'right' });

  y += 9;

  // Manifest Rows
  doc.setTextColor(17, 24, 39);
  const maxRows = Math.min(order.items.length, 10);
  for (let i = 0; i < maxRows; i++) {
    const item = order.items[i];
    const rowH = 10;
    doc.setDrawColor(229, 231, 235);
    doc.line(margin, y + rowH, margin + contentW, y + rowH);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(String(i + 1), margin + 4, y + 6.5);
    const titleLines = doc.splitTextToSize(item.title, 102);
    doc.text(titleLines[0] || '', margin + 15, y + 6.5);
    doc.setFont('helvetica', 'bold');
    doc.text(item.size, margin + 122, y + 6.5);
    doc.text(String(item.quantity), margin + 142, y + 6.5);
    doc.text(
      formatPdfRs(item.unitPrice * item.quantity),
      pageWidth - margin - 5,
      y + 6.5,
      { align: 'right' }
    );
    y += rowH;
  }

  if (order.items.length > maxRows) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    doc.text(
      `+ ${order.items.length - maxRows} additional item(s) — see Tax Invoice for complete item list.`,
      margin + 6,
      y + 6
    );
    y += 9;
  }

  // Footer Declarations
  const footerY = 258;
  doc.setDrawColor(17, 24, 39);
  doc.setLineWidth(0.4);
  doc.line(margin, footerY, margin + contentW, footerY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(17, 24, 39);
  doc.text(
    'HANDLING INSTRUCTIONS: KEEP DRY  |  CHECK TAMPER-EVIDENT SEAL BEFORE ACCEPTING',
    pageWidth / 2,
    footerY + 7,
    { align: 'center' }
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(75, 85, 99);
  doc.text(
    `Declared Order Total: ${formatPdfRs(order.totalAmount)} (${order.paymentMode})  |  Generated automatically by KAJU COLLECTION`,
    pageWidth / 2,
    footerY + 13.5,
    { align: 'center' }
  );
  doc.text(
    'Print on standard A4 Paper (210 x 297 mm) at 100% scale for crisp barcode & address clarity.',
    pageWidth / 2,
    footerY + 19.5,
    { align: 'center' }
  );

  doc.save(`KAJU-Label-${displayOrderId}.pdf`);
}

export function downloadTaxInvoicePdf(order: Order): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const displayOrderId = formatOrderDisplayId(order.id);
  const invoiceNumber = getOrderInvoiceNumber(order.id, order.invoiceNumber);
  const labelNumber = getOrderLabelNumber(order.id, order.labelNumber);

  const margin = 14;
  const pageWidth = 210;
  const contentW = pageWidth - margin * 2; // 182mm
  let y = 14;

  // Top Header Bar
  doc.setFillColor(159, 32, 137);
  doc.rect(margin, y, contentW, 2.5, 'F');
  y += 8;

  // Brand + Tax Invoice Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(159, 32, 137);
  doc.text('KAJU COLLECTION', margin, y + 4);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(75, 85, 99);
  doc.text("Women's Ethnic, Festive & Western Dresses", margin, y + 10);
  doc.text('Customer Care: kajucollection0@gmail.com  |  India', margin, y + 15);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(17, 24, 39);
  doc.text('TAX INVOICE', pageWidth - margin, y + 3, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(75, 85, 99);
  doc.text('Original for Recipient', pageWidth - margin, y + 9, {
    align: 'right',
  });
  doc.text(`Invoice No: ${invoiceNumber}`, pageWidth - margin, y + 14.5, {
    align: 'right',
  });

  y += 22;
  doc.setDrawColor(209, 213, 219);
  doc.setLineWidth(0.4);
  doc.line(margin, y, margin + contentW, y);
  y += 6;

  // Invoice Details + Billing/Shipping Two-Column Card
  doc.setFillColor(248, 248, 250);
  doc.setDrawColor(209, 213, 219);
  doc.rect(margin, y, contentW, 46, 'FD');
  doc.line(margin + contentW * 0.54, y, margin + contentW * 0.54, y + 46);

  // Left: Bill To / Ship To
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(159, 32, 137);
  doc.text('BILLED & SHIPPED TO:', margin + 5, y + 6.5);

  doc.setFontSize(11.5);
  doc.setTextColor(17, 24, 39);
  doc.text(order.customerName, margin + 5, y + 13);

  const fullAddress = order.houseStreet
    ? `${order.houseStreet}, ${order.city || ''}, ${order.state || ''}`
    : order.address;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(55, 65, 81);
  const addrLines = doc.splitTextToSize(fullAddress, contentW * 0.54 - 12);
  doc.text(addrLines.slice(0, 3), margin + 5, y + 19);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(17, 24, 39);
  doc.text(`PIN Code: ${order.pinCode}`, margin + 5, y + 36);
  const invContact =
    order.phoneNumber &&
    order.whatsappNumber &&
    order.phoneNumber !== order.whatsappNumber
      ? `Phone: +91 ${order.phoneNumber} | WA: +91 ${order.whatsappNumber}`
      : `Phone: +91 ${order.phoneNumber || order.whatsappNumber}`;
  doc.text(invContact, margin + 5, y + 42);

  // Right: Order & Invoice Metadata
  const metaX = margin + contentW * 0.54 + 5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(159, 32, 137);
  doc.text('INVOICE & ORDER METADATA:', metaX, y + 6.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(17, 24, 39);
  doc.text(`Order ID: #${displayOrderId}`, metaX, y + 13.5);
  doc.text(`Label Ref: ${labelNumber}`, metaX, y + 19.5);
  doc.text(`Order Date: ${formatPdfDate(order.createdAt)}`, metaX, y + 25.5);
  doc.text(`Payment: ${order.paymentMode}`, metaX, y + 31.5);
  doc.text(`Order Status: ${order.status}`, metaX, y + 37.5);
  doc.text('Place of Supply: India (Apparel HSN 6204)', metaX, y + 43.2);

  y += 54;

  // Itemized Invoice Table Header
  doc.setFillColor(17, 24, 39);
  doc.rect(margin, y, contentW, 9.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('#', margin + 3.5, y + 6.2);
  doc.text('DESCRIPTION OF GOODS', margin + 12, y + 6.2);
  doc.text('SIZE', margin + 96, y + 6.2);
  doc.text('QTY', margin + 112, y + 6.2);
  doc.text('RATE', margin + 128, y + 6.2);
  doc.text('TAXABLE', margin + 148, y + 6.2);
  doc.text('TOTAL', pageWidth - margin - 4, y + 6.2, { align: 'right' });

  y += 9.5;

  // Table Rows (support pagination cleanly if many items)
  doc.setTextColor(17, 24, 39);
  order.items.forEach((item, index) => {
    const lineTotal = item.unitPrice * item.quantity;
    // Standard 5% apparel GST inclusive display
    const taxableVal = Math.round((lineTotal / 1.05) * 100) / 100;

    if (y > 235) {
      doc.addPage('a4', 'portrait');
      y = 18;
    }

    const rowH = 12;
    if (index % 2 === 1) {
      doc.setFillColor(249, 250, 251);
      doc.rect(margin, y, contentW, rowH, 'F');
    }
    doc.setDrawColor(229, 231, 235);
    doc.line(margin, y + rowH, margin + contentW, y + rowH);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(String(index + 1), margin + 3.5, y + 7.2);

    const titleLines = doc.splitTextToSize(item.title, 80);
    doc.setFont('helvetica', 'bold');
    doc.text(titleLines[0] || '', margin + 12, y + 5.6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(107, 114, 128);
    doc.text(`${item.category} · HSN 6204 (5% GST incl.)`, margin + 12, y + 10);

    doc.setTextColor(17, 24, 39);
    doc.setFontSize(9);
    doc.text(item.size, margin + 96, y + 7.2);
    doc.text(String(item.quantity), margin + 113, y + 7.2);
    doc.text(formatPdfRs(item.unitPrice), margin + 128, y + 7.2);
    doc.text(`Rs. ${taxableVal.toFixed(0)}`, margin + 148, y + 7.2);
    doc.setFont('helvetica', 'bold');
    doc.text(formatPdfRs(lineTotal), pageWidth - margin - 4, y + 7.2, {
      align: 'right',
    });

    y += rowH;
  });

  y += 6;
  if (y > 225) {
    doc.addPage('a4', 'portrait');
    y = 20;
  }

  // Totals Summary Box (Right-aligned)
  const sumW = 82;
  const sumX = pageWidth - margin - sumW;
  const sumBoxH = order.discountAmount > 0 ? 38 : 31;

  doc.setFillColor(248, 248, 250);
  doc.setDrawColor(209, 213, 219);
  doc.rect(sumX, y, sumW, sumBoxH, 'FD');

  let sy = y + 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(55, 65, 81);
  doc.text('Items Subtotal:', sumX + 5, sy);
  doc.text(formatPdfRs(order.subtotal), pageWidth - margin - 5, sy, {
    align: 'right',
  });

  if (order.discountAmount > 0) {
    sy += 6.5;
    doc.setTextColor(3, 141, 99);
    doc.text(
      `Coupon (${order.couponCode || 'DISCOUNT'}):`,
      sumX + 5,
      sy
    );
    doc.text(`-${formatPdfRs(order.discountAmount)}`, pageWidth - margin - 5, sy, {
      align: 'right',
    });
  }

  sy += 6.5;
  doc.setTextColor(3, 141, 99);
  doc.text('Shipping & Packaging:', sumX + 5, sy);
  doc.text('FREE (Rs. 0)', pageWidth - margin - 5, sy, { align: 'right' });

  sy += 4.5;
  doc.setDrawColor(17, 24, 39);
  doc.line(sumX + 4, sy, pageWidth - margin - 4, sy);

  sy += 7;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(159, 32, 137);
  doc.text('GRAND TOTAL:', sumX + 5, sy);
  doc.text(formatPdfRs(order.totalAmount), pageWidth - margin - 5, sy, {
    align: 'right',
  });

  // Left side: Amount in Words + Tracking Link if present
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(75, 85, 99);
  doc.text('AMOUNT IN WORDS:', margin, y + 6);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(17, 24, 39);
  const wordsLines = doc.splitTextToSize(
    numberToIndianWords(order.totalAmount),
    contentW - sumW - 8
  );
  doc.text(wordsLines, margin, y + 12);

  if (isSafeHttpUrl(order.trackingUrl)) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(159, 32, 137);
    doc.text('COURIER TRACKING URL:', margin, y + 25);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(17, 24, 39);
    const trackLines = doc.splitTextToSize(
      String(order.trackingUrl),
      contentW - sumW - 8
    );
    doc.text(trackLines.slice(0, 2), margin, y + 30);
  }

  y += Math.max(sumBoxH, 38) + 14;

  // Declaration & Authorized Signatory Footer
  const bottomY = Math.max(y, 248);
  doc.setDrawColor(209, 213, 219);
  doc.line(margin, bottomY, margin + contentW, bottomY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(17, 24, 39);
  doc.text('Terms & Declaration:', margin, bottomY + 7);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(75, 85, 99);
  doc.text(
    '1. All prices are inclusive of applicable GST. 2. Returns/exchanges accepted within 7 days',
    margin,
    bottomY + 12.5
  );
  doc.text(
    'with original tags intact. 3. For order queries, write to kajucollection0@gmail.com.',
    margin,
    bottomY + 17.5
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(17, 24, 39);
  doc.text('For KAJU COLLECTION', pageWidth - margin, bottomY + 8, {
    align: 'right',
  });
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(159, 32, 137);
  doc.text('KAJU COLLECTION', pageWidth - margin, bottomY + 15, {
    align: 'right',
  });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(75, 85, 99);
  doc.text('Authorized Signatory', pageWidth - margin, bottomY + 20.5, {
    align: 'right',
  });

  doc.setFontSize(8);
  doc.setTextColor(107, 114, 128);
  doc.text(
    'This is a computer-generated A4 Tax Invoice and does not require a physical signature.',
    pageWidth / 2,
    286,
    { align: 'center' }
  );

  doc.save(`KAJU-Invoice-${displayOrderId}.pdf`);
}
