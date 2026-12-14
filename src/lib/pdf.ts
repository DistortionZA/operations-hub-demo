export type PdfFont = "F1" | "F2";

const encoder = new TextEncoder();

export function escapePdfText(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/[^\x20-\x7E]/g, "?")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

export function pdfText(
  value: string,
  x: number,
  y: number,
  size = 10,
  font: PdfFont = "F1",
  colour = "0.18 0.23 0.31",
) {
  return `BT /${font} ${size} Tf ${colour} rg 1 0 0 1 ${x} ${y} Tm (${escapePdfText(value)}) Tj ET`;
}

export function pdfLine(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  colour = "0.83 0.87 0.92",
  width = 1,
) {
  return `${colour} RG ${width} w ${x1} ${y1} m ${x2} ${y2} l S`;
}

export function pdfRectangle(
  x: number,
  y: number,
  width: number,
  height: number,
  fill: string,
  stroke?: string,
) {
  return `${fill} rg ${stroke ? `${stroke} RG 1 w ` : ""}${x} ${y} ${width} ${height} re ${stroke ? "B" : "f"}`;
}

export function wrapPdfText(value: string, maximumCharacters: number) {
  const words = value.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const chunks = word.length > maximumCharacters
      ? word.match(new RegExp(`.{1,${maximumCharacters}}`, "g")) ?? [word]
      : [word];

    for (const chunk of chunks) {
      const candidate = current ? `${current} ${chunk}` : chunk;
      if (candidate.length <= maximumCharacters) current = candidate;
      else {
        if (current) lines.push(current);
        current = chunk;
      }
    }
  }

  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

export function createPdfBytes(pageStreams: readonly string[]) {
  if (!pageStreams.length) throw new Error("A PDF requires at least one page.");

  const pageReferences = pageStreams.map((_, index) => `${5 + index * 2} 0 R`).join(" ");
  const objects: string[] = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${pageReferences}] /Count ${pageStreams.length} >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
  ];

  pageStreams.forEach((stream, index) => {
    const contentReference = 6 + index * 2;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentReference} 0 R >>`,
      `<< /Length ${encoder.encode(stream).length} >>\nstream\n${stream}\nendstream`,
    );
  });

  let output = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((object, index) => {
    offsets.push(encoder.encode(output).length);
    output += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = encoder.encode(output).length;
  output += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  output += offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  output += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return encoder.encode(output);
}

export function createPdfBlob(pageStreams: readonly string[]) {
  const bytes = createPdfBytes(pageStreams);
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  return new Blob([buffer], { type: "application/pdf" });
}
