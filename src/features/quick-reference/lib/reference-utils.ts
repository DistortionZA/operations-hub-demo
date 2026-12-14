import type { QuickReferenceRecord, ReferenceCategory } from "../data/reference-fixtures.ts";

export type ReferenceCategoryFilter = "All" | ReferenceCategory;

function searchableText(record: QuickReferenceRecord) {
  return [
    record.code,
    record.title,
    record.category,
    record.description,
    ...record.details.flatMap((detail) => [detail.label, detail.value]),
    ...record.instructions,
    record.example ?? "",
    record.note ?? "",
  ].join(" ").toLocaleLowerCase("en-US");
}

export function filterReferenceRecords(
  records: readonly QuickReferenceRecord[],
  query: string,
  category: ReferenceCategoryFilter,
) {
  const normalizedQuery = query.trim().toLocaleLowerCase("en-US");
  return records.filter((record) => {
    const categoryMatches = category === "All" || record.category === category;
    const queryMatches = !normalizedQuery || searchableText(record).includes(normalizedQuery);
    return categoryMatches && queryMatches;
  });
}

export function formatReferenceCopy(record: QuickReferenceRecord) {
  const sections = [
    `${record.title} (${record.code})`,
    `Category: ${record.category}`,
    "",
    record.description,
    "",
    "Reference details:",
    ...record.details.map((detail) => `- ${detail.label}: ${detail.value}`),
    "",
    "Instructions:",
    ...record.instructions.map((instruction, index) => `${index + 1}. ${instruction}`),
  ];
  if (record.example) sections.push("", `Example: ${record.example}`);
  if (record.note) sections.push("", `Note: ${record.note}`);
  sections.push("", "Operations Hub - Synthetic Data");
  return sections.join("\n");
}
