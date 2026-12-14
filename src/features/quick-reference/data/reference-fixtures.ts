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
    description: "A concise handoff format for transferring unfinished demonstration work between operating periods.",
    details: [
      { label: "Required fields", value: "Current status, next action, owner role, and review time" },
      { label: "Preferred length", value: "Four to six short lines" },
      { label: "Storage", value: "Synthetic workspace notes only" },
    ],
    instructions: [
      "State what changed during the current operating period.",
      "List unresolved items in priority order.",
      "Name the role responsible for the next action, never a real person.",
      "Add a fictional review time and mark the note as demo content.",
    ],
    example: "Status: Sample order reviewed · Next: confirm fictional delivery window · Owner role: Demo coordinator · Review: 09:30",
  },
  {
    id: "priority-labels",
    code: "OPS-114",
    category: "General Operations",
    title: "Priority label guide",
    description: "Shared fictional labels for making queue urgency visible without relying on colour alone.",
    details: [
      { label: "Routine", value: "May be handled in the normal demonstration queue" },
      { label: "Time-sensitive", value: "Review during the next operating period" },
      { label: "Immediate", value: "Review before continuing related demo work" },
    ],
    instructions: [
      "Choose the lowest priority label that still communicates the required response.",
      "Add a short reason whenever Time-sensitive or Immediate is selected.",
      "Reassess the label when the fictional situation changes.",
    ],
    note: "These labels are demonstration conventions and do not represent a production service level.",
  },
  {
    id: "service-response-shape",
    code: "CSR-203",
    category: "Customer Service",
    title: "Customer response structure",
    description: "A neutral three-part structure for clear fictional customer-service replies.",
    details: [
      { label: "Part 1", value: "Acknowledge the question in plain language" },
      { label: "Part 2", value: "State the known synthetic information" },
      { label: "Part 3", value: "Give one specific next step and timing" },
    ],
    instructions: [
      "Use the fictional customer name only when it helps clarity.",
      "Avoid promises that are not supported by the demo record.",
      "End with the next action instead of a generic closing sentence.",
    ],
    example: "We have reviewed demo case CS-482. The sample parcel is shown as awaiting dispatch. We will update this fictional case after the next logistics review.",
  },
  {
    id: "service-escalation",
    code: "CSR-218",
    category: "Customer Service",
    title: "Issue escalation checklist",
    description: "The minimum context to capture before moving a fictional service issue into a specialist review queue.",
    details: [
      { label: "Case reference", value: "Use a synthetic code such as CS-482" },
      { label: "Evidence", value: "Record the observed result and the expected result" },
      { label: "Destination", value: "Demo Operations Review queue" },
    ],
    instructions: [
      "Reproduce the issue using synthetic records only.",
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
    description: "A pre-processing check for confirming that a fictional order contains enough information to proceed.",
    details: [
      { label: "Identity", value: "Demo order reference and fictional recipient" },
      { label: "Contents", value: "Product, description, quantity, and unit value" },
      { label: "Timing", value: "Requested date and next internal checkpoint" },
    ],
    instructions: [
      "Confirm every line has a product and a positive whole-number quantity.",
      "Compare the displayed line totals with quantity multiplied by unit value.",
      "Check that delivery instructions are present when the sample requires them.",
      "Mark incomplete orders as Awaiting details rather than guessing values.",
    ],
    example: "DEMO-ORD-7306 · 3 lines · 48 total units · Status: Ready for synthetic processing",
  },
  {
    id: "revision-log",
    code: "ORD-327",
    category: "Order Processing",
    title: "Revision request log",
    description: "A simple version convention for keeping fictional order changes traceable.",
    details: [
      { label: "Version format", value: "v01, v02, v03" },
      { label: "Change summary", value: "One sentence describing what changed" },
      { label: "Approval state", value: "Draft, Under review, or Accepted" },
    ],
    instructions: [
      "Create a new version instead of overwriting the previous sample.",
      "Record the affected line or field.",
      "State whether the change affects quantity, timing, or displayed value.",
    ],
    example: "DEMO-ORD-7306_v03 · Updated item 02 quantity from 12 to 18 · Under review",
  },
  {
    id: "dispatch-label-check",
    code: "LOG-402",
    category: "Shipping & Logistics",
    title: "Dispatch label check",
    description: "A final fictional label review before a sample shipment is marked ready for dispatch.",
    details: [
      { label: "Recipient", value: "Name and synthetic address match the demo order" },
      { label: "Package count", value: "Label count matches the recorded package count" },
      { label: "Tracking", value: "Use a clearly fictional tracking reference" },
    ],
    instructions: [
      "Read the recipient and address back against the sample order.",
      "Confirm each package has a unique demo label.",
      "Check that the visible tracking reference is marked synthetic.",
      "Record the review result before changing dispatch status.",
    ],
    example: "SYN-TRACK-804-221 · 2 sample packages · Label review complete",
  },
  {
    id: "delivery-exception",
    code: "LOG-419",
    category: "Shipping & Logistics",
    title: "Delivery exception note",
    description: "A consistent note format for a fictional delay, failed delivery, or routing exception.",
    details: [
      { label: "Event", value: "What happened and when it was observed" },
      { label: "Current state", value: "Held, Re-routing, or Awaiting instructions" },
      { label: "Next check", value: "A fictional time for reviewing the case again" },
    ],
    instructions: [
      "Record the carrier-style event without naming a real provider.",
      "State whether the sample parcel location is known or unknown.",
      "Add the chosen next action and review time.",
    ],
    note: "Never add real tracking numbers, addresses, or recipient information to this demonstration.",
  },
  {
    id: "file-naming",
    code: "INT-506",
    category: "Internal Procedures",
    title: "Working file naming",
    description: "A fictional naming convention that keeps related demonstration files grouped and sortable.",
    details: [
      { label: "Pattern", value: "REFERENCE_topic_vNN" },
      { label: "Characters", value: "Letters, numbers, hyphens, and underscores" },
      { label: "Version", value: "Two digits beginning with v01" },
    ],
    instructions: [
      "Begin with the synthetic order, case, or project reference.",
      "Use a short lowercase topic with underscores between words.",
      "Increase the version number for meaningful revisions.",
    ],
    example: "DEMO-2026-1042_dispatch_brief_v03",
  },
  {
    id: "decision-notes",
    code: "INT-524",
    category: "Internal Procedures",
    title: "Decision note format",
    description: "A compact record for fictional operational decisions that need a visible owner role and follow-up.",
    details: [
      { label: "Decision", value: "The agreed synthetic outcome" },
      { label: "Reason", value: "The constraint or evidence that informed it" },
      { label: "Follow-up", value: "Owner role, due date, and status" },
    ],
    instructions: [
      "Write the decision as a complete sentence.",
      "Separate confirmed facts from assumptions.",
      "Use a role rather than a staff name.",
      "Close the note when the follow-up is demonstrated.",
    ],
    example: "Decision: Hold sample dispatch until the address check is complete · Owner role: Demo coordinator · Status: Open",
  },
] as const;
