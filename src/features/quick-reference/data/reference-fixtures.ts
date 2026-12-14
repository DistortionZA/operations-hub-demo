export type ReferenceCategory =
  | "General Operations"
  | "Customer Service"
  | "Order Processing"
  | "Shipping & Logistics"
  | "Internal Procedures";

export type ReferenceDetail = {
  label: string;
  value: string;
};

export type QuickReferenceRecord = {
  id: string;
  code: string;
  category: ReferenceCategory;
  title: string;
  description: string;
  details: readonly ReferenceDetail[];
  instructions: readonly string[];
  example?: string;
  note?: string;
};

export const referenceCategories: readonly ReferenceCategory[] = [
  "General Operations",
  "Customer Service",
  "Order Processing",
  "Shipping & Logistics",
  "Internal Procedures",
] as const;

export const syntheticReferenceRecords: readonly QuickReferenceRecord[] = [
  {
    id: "daily-handoff",
    code: "OPS-101",
    category: "General Operations",
    title: "Daily workspace handoff",
    description: "A concise handoff format for transferring unfinished work between operating periods.",
    details: [
      { label: "Required fields", value: "Current status, next action, owner role, and review time" },
      { label: "Preferred length", value: "Four to six short lines" },
      { label: "Storage", value: "Workspace notes only" },
    ],
    instructions: [
      "State what changed during the current operating period.",
      "List unresolved items in priority order.",
      "Name the role responsible for the next action, never a real person.",
      "Add a review time so the next person knows when to check back.",
    ],
    example: "Status: Order reviewed · Next: confirm delivery window · Owner role: Dispatch coordinator · Review: 09:30",
  },
  {
    id: "priority-labels",
    code: "OPS-114",
    category: "General Operations",
    title: "Priority label guide",
    description: "Shared labels for making queue urgency visible without relying on colour alone.",
    details: [
      { label: "Routine", value: "May be handled in the normal queue" },
      { label: "Time-sensitive", value: "Review during the next operating period" },
      { label: "Immediate", value: "Review before continuing related work" },
    ],
    instructions: [
      "Choose the lowest priority label that still communicates the required response.",
      "Add a short reason whenever Time-sensitive or Immediate is selected.",
      "Reassess the label when the situation changes.",
    ],
  },
  {
    id: "service-response-shape",
    code: "CSR-203",
    category: "Customer Service",
    title: "Customer response structure",
    description: "A neutral three-part structure for clear customer-service replies.",
    details: [
      { label: "Part 1", value: "Acknowledge the question in plain language" },
      { label: "Part 2", value: "State the known information" },
      { label: "Part 3", value: "Give one specific next step and timing" },
    ],
    instructions: [
      "Use the customer name only when it helps clarity.",
      "Avoid promises that the order record does not support.",
      "End with the next action instead of a generic closing sentence.",
    ],
    example: "We have reviewed case CS-482. The parcel is shown as awaiting dispatch. We will update this case after the next logistics review.",
  },
  {
    id: "service-escalation",
    code: "CSR-218",
    category: "Customer Service",
    title: "Issue escalation checklist",
    description: "The minimum context to capture before moving a service issue into a specialist review queue.",
    details: [
      { label: "Case reference", value: "Use a case code such as CS-482" },
      { label: "Evidence", value: "Record the observed result and the expected result" },
      { label: "Destination", value: "Operations review queue" },
    ],
    instructions: [
      "Reproduce the issue before writing it up.",
      "Record the last successful step and the first unsuccessful step.",
      "Describe customer impact without including personal information.",
      "Assign a priority label and a next-review time.",
    ],
  },
  {
    id: "order-readiness",
    code: "ORD-305",
    category: "Order Processing",
    title: "Order readiness check",
    description: "A pre-processing check for confirming that an order contains enough information to proceed.",
    details: [
      { label: "Identity", value: "Order reference and recipient" },
      { label: "Contents", value: "Product, description, quantity, and unit value" },
      { label: "Timing", value: "Requested date and next internal checkpoint" },
    ],
    instructions: [
      "Confirm every line has a product and a positive whole-number quantity.",
      "Compare the displayed line totals with quantity multiplied by unit value.",
      "Check that delivery instructions are present when the order requires them.",
      "Mark incomplete orders as Awaiting details rather than guessing values.",
    ],
    example: "ORD-7306 · 3 lines · 48 total units · Status: Ready for processing",
  },
  {
    id: "revision-log",
    code: "ORD-327",
    category: "Order Processing",
    title: "Revision request log",
    description: "A simple version convention for keeping order changes traceable.",
    details: [
      { label: "Version format", value: "v01, v02, v03" },
      { label: "Change summary", value: "One sentence describing what changed" },
      { label: "Approval state", value: "Draft, Under review, or Accepted" },
    ],
    instructions: [
      "Create a new version instead of overwriting the previous one.",
      "Record the affected line or field.",
      "State whether the change affects quantity, timing, or displayed value.",
    ],
    example: "ORD-7306_v03 · Updated item 02 quantity from 12 to 18 · Under review",
  },
  {
    id: "dispatch-label-check",
    code: "LOG-402",
    category: "Shipping & Logistics",
    title: "Dispatch label check",
    description: "A final label review before a shipment is marked ready for dispatch.",
    details: [
      { label: "Recipient", value: "Name and address match the order" },
      { label: "Package count", value: "Label count matches the recorded package count" },
      { label: "Tracking", value: "A tracking reference is present and readable" },
    ],
    instructions: [
      "Read the recipient and address back against the order.",
      "Confirm each package has a unique label.",
      "Check that the visible tracking reference matches the dispatch record.",
      "Record the review result before changing dispatch status.",
    ],
    example: "TRK-804-221 · 2 packages · Label review complete",
  },
  {
    id: "delivery-exception",
    code: "LOG-419",
    category: "Shipping & Logistics",
    title: "Delivery exception note",
    description: "A consistent note format for a delay, failed delivery, or routing exception.",
    details: [
      { label: "Event", value: "What happened and when it was observed" },
      { label: "Current state", value: "Held, Re-routing, or Awaiting instructions" },
      { label: "Next check", value: "The time to review the case again" },
    ],
    instructions: [
      "Record the carrier event without naming a provider.",
      "State whether the parcel location is known or unknown.",
      "Add the chosen next action and review time.",
    ],
  },
  {
    id: "file-naming",
    code: "INT-506",
    category: "Internal Procedures",
    title: "Working file naming",
    description: "A naming convention that keeps related working files grouped and sortable.",
    details: [
      { label: "Pattern", value: "REFERENCE_topic_vNN" },
      { label: "Characters", value: "Letters, numbers, hyphens, and underscores" },
      { label: "Version", value: "Two digits beginning with v01" },
    ],
    instructions: [
      "Begin with the order, case, or project reference.",
      "Use a short lowercase topic with underscores between words.",
      "Increase the version number for meaningful revisions.",
    ],
    example: "2026-1042_dispatch_brief_v03",
  },
  {
    id: "decision-notes",
    code: "INT-524",
    category: "Internal Procedures",
    title: "Decision note format",
    description: "A compact record for operational decisions that need a visible owner role and follow-up.",
    details: [
      { label: "Decision", value: "The agreed outcome" },
      { label: "Reason", value: "The constraint or evidence that informed it" },
      { label: "Follow-up", value: "Owner role, due date, and status" },
    ],
    instructions: [
      "Write the decision as a complete sentence.",
      "Separate confirmed facts from assumptions.",
      "Use a role rather than a staff name.",
      "Close the note when the follow-up is complete.",
    ],
    example: "Decision: Hold dispatch until the address check is complete · Owner role: Dispatch coordinator · Status: Open",
  },
] as const;
