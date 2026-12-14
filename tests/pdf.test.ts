import assert from "node:assert/strict";
import test from "node:test";

import { createPdfBytes, escapePdfText, pdfText, wrapPdfText } from "../src/lib/pdf.ts";

const decoder = new TextDecoder();

test("PDF assembly emits pages, byte offsets, xref, trailer, and EOF", () => {
  const bytes = createPdfBytes([pdfText("First page", 40, 740), pdfText("Second page", 40, 740)]);
  const source = decoder.decode(bytes);
  const startXref = Number(source.match(/startxref\n(\d+)\n%%EOF$/)?.[1]);

  assert.ok(source.startsWith("%PDF-1.4\n"));
  assert.match(source, /\/Type \/Pages \/Kids \[5 0 R 7 0 R\] \/Count 2/);
  assert.match(source, /xref\n0 9\n/);
  assert.equal(source.slice(startXref, startXref + 4), "xref");
  assert.ok(source.endsWith("%%EOF"));
});

test("PDF text escapes delimiters, normalizes common punctuation, and wraps long content", () => {
  assert.equal(escapePdfText("Cost \\ (demo) — “quoted”"), "Cost \\\\ \\(demo\\) - \"quoted\"");
  assert.deepEqual(wrapPdfText("alpha extraordinarilylongword omega", 8), [
    "alpha",
    "extraord",
    "inarilyl",
    "ongword",
    "omega",
  ]);
});
