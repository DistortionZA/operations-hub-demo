import { formatInvoiceDate, formatUsd, type CalculatedInvoice, type CalculatedInvoiceLine } from "@/features/commercial-invoice/lib/invoice-calculations";
import { createPdfBlob, pdfLine as line, pdfRectangle as rectangle, pdfText as text, wrapPdfText } from "@/lib/pdf";

type PreparedLine = {
  item: CalculatedInvoiceLine;
  descriptionLines: string[];
  height: number;
};

function prepareLines(invoice: CalculatedInvoice): PreparedLine[] {
  return invoice.lines.map((item) => {
    const descriptionLines = wrapPdfText(item.description || "Description not set", 54);
    return {
      item,
      descriptionLines,
      height: 30 + descriptionLines.length * 10,
    };
  });
}

function paginateLines(lines: readonly PreparedLine[]) {
  const pages: PreparedLine[][] = [];
  let page: PreparedLine[] = [];
  let available = 332;

  lines.forEach((lineItem) => {
    if (page.length && lineItem.height > available) {
      pages.push(page);
      page = [];
      available = 480;
    }
    page.push(lineItem);
    available -= lineItem.height;
  });

  if (page.length) pages.push(page);
  return pages.length ? pages : [[]];
}

function addFooter(commands: string[], pageNumber: number, pageCount: number) {
  commands.push(line(46, 74, 566, 74));
  commands.push(text("Portfolio demonstration only. All commercial information in this document is fictional.", 46, 55, 8, "F2", "0.35 0.48 0.65"));
  commands.push(text("Not a real invoice and not connected to a production system.", 46, 41, 8, "F1", "0.35 0.48 0.65"));
  commands.push(text(`USD | Client-side export | Page ${pageNumber} of ${pageCount}`, 410, 21, 7, "F1", "0.35 0.48 0.65"));
}

function addTableHeader(commands: string[], tableTop: number) {
  commands.push(rectangle(46, tableTop, 520, 24, "0.07 0.13 0.22"));
  commands.push(text("ITEM / DESCRIPTION", 56, tableTop + 8, 7, "F2", "1 1 1"));
  commands.push(text("QTY", 394, tableTop + 8, 7, "F2", "1 1 1"));
  commands.push(text("UNIT PRICE", 444, tableTop + 8, 7, "F2", "1 1 1"));
  commands.push(text("TOTAL", 528, tableTop + 8, 7, "F2", "1 1 1"));
}

function addRows(commands: string[], lines: readonly PreparedLine[], tableTop: number) {
  let cursor = tableTop;
  lines.forEach(({ item, descriptionLines, height }) => {
    commands.push(text(item.productName, 56, cursor - 15, 8, "F2"));
    descriptionLines.forEach((description, index) => {
      commands.push(text(description, 56, cursor - 28 - index * 10, 7, "F1", "0.35 0.48 0.65"));
    });
    commands.push(text(String(item.quantityValue), 394, cursor - 19, 8));
    commands.push(text(formatUsd(item.unitPriceValue), 444, cursor - 19, 8));
    commands.push(text(formatUsd(item.lineTotal), 492, cursor - 19, 8, "F2"));
    cursor -= height;
    commands.push(line(46, cursor, 566, cursor, "0.89 0.91 0.94", 0.6));
  });
  return cursor;
}

function buildFirstPageHeader(invoice: CalculatedInvoice, commands: string[]) {
  commands.push(rectangle(0, 0, 612, 792, "1 1 1"));
  commands.push(rectangle(0, 692, 612, 100, "0.03 0.07 0.12"));
  commands.push(rectangle(46, 708, 42, 3, "0.35 0.65 1"));
  commands.push(text("OPERATIONS HUB | PORTFOLIO DEMO", 46, 760, 8, "F2", "0.35 0.65 1"));
  commands.push(text("Commercial Invoice", 46, 727, 23, "F2", "1 1 1"));
  commands.push(text("SYNTHETIC COMMERCIAL INFORMATION", 400, 758, 7, "F2", "1 1 1"));
  commands.push(text(`Reference: ${invoice.draft.reference}`, 400, 737, 8, "F1", "0.82 0.87 0.94"));
  commands.push(text(`Date: ${formatInvoiceDate(invoice.draft.date)}`, 400, 722, 8, "F1", "0.82 0.87 0.94"));

  commands.push(text("FROM", 46, 658, 8, "F2", "0.35 0.48 0.65"));
  commands.push(text(invoice.sender?.name ?? "Not selected", 46, 638, 11, "F2"));
  commands.push(text(invoice.sender?.contact ?? "", 46, 623, 8));
  invoice.sender?.addressLines.forEach((row, index) => commands.push(text(row, 46, 608 - index * 13, 8)));
  commands.push(text(invoice.sender?.email ?? "", 46, 566, 8, "F1", "0.35 0.48 0.65"));

  commands.push(text("BILL TO", 328, 658, 8, "F2", "0.35 0.48 0.65"));
  commands.push(text(invoice.recipient?.name ?? "Not selected", 328, 638, 11, "F2"));
  commands.push(text(invoice.recipient?.contact ?? "", 328, 623, 8));
  invoice.recipient?.addressLines.forEach((row, index) => commands.push(text(row, 328, 608 - index * 13, 8)));
  commands.push(text(invoice.recipient?.email ?? "", 328, 566, 8, "F1", "0.35 0.48 0.65"));
}

function buildContinuationHeader(invoice: CalculatedInvoice, commands: string[], pageNumber: number) {
  commands.push(rectangle(0, 0, 612, 792, "1 1 1"));
  commands.push(rectangle(0, 722, 612, 70, "0.03 0.07 0.12"));
  commands.push(text("COMMERCIAL INVOICE - CONTINUED", 46, 758, 12, "F2", "1 1 1"));
  commands.push(text(invoice.draft.reference, 46, 739, 8, "F1", "0.82 0.87 0.94"));
  commands.push(text(`Page ${pageNumber}`, 526, 748, 8, "F2", "0.82 0.87 0.94"));
}

function buildInvoicePages(invoice: CalculatedInvoice) {
  const pages = paginateLines(prepareLines(invoice));
  return pages.map((pageLines, pageIndex) => {
    const commands: string[] = [];
    const firstPage = pageIndex === 0;
    if (firstPage) buildFirstPageHeader(invoice, commands);
    else buildContinuationHeader(invoice, commands, pageIndex + 1);

    const tableTop = firstPage ? 522 : 670;
    addTableHeader(commands, tableTop);
    const rowBottom = addRows(commands, pageLines, tableTop);

    if (pageIndex === pages.length - 1) {
      const totalsY = rowBottom - 24;
      commands.push(text("Subtotal", 416, totalsY, 9));
      commands.push(text(formatUsd(invoice.subtotal), 492, totalsY, 9, "F2"));
      commands.push(text("Shipping", 416, totalsY - 20, 9));
      commands.push(text(formatUsd(invoice.shipping), 492, totalsY - 20, 9, "F2"));
      commands.push(line(416, totalsY - 31, 566, totalsY - 31, "0.55 0.62 0.71", 1));
      commands.push(text("INVOICE TOTAL", 416, totalsY - 52, 9, "F2"));
      commands.push(text(formatUsd(invoice.total), 476, totalsY - 52, 12, "F2", "0.03 0.30 0.58"));
    }

    addFooter(commands, pageIndex + 1, pages.length);
    return commands.join("\n");
  });
}

export function createCommercialInvoicePdf(invoice: CalculatedInvoice) {
  return createPdfBlob(buildInvoicePages(invoice));
}
