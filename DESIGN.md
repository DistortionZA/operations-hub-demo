---
version: 1.1
name: Operations Hub
description: Compact dark operations console for experienced internal users.
colors:
  canvas: "#0a0909"
  surface: "#131111"
  raised: "#1b1818"
  ink: "#f2ede7"
  muted: "#aba29a"
  line: "#302a2a"
  primary: "#b72e28"
  signal: "#df453c"
  signal-solid: "#b72e28"
  signal-soft: "#321817"
  info: "#7596bb"
  success: "#58b88b"
  warning: "#d6a04e"
  negative: "#eb625b"
typography:
  ui:
    fontFamily: "Aptos, Segoe UI Variable, Segoe UI, system-ui, sans-serif"
  mono:
    fontFamily: "SFMono-Regular, Cascadia Code, Roboto Mono, ui-monospace, monospace"
rounded:
  control: "0.5rem"
  panel: "0.75rem"
spacing:
  unit: "0.25rem"
  contentMax: "80rem"
---

# Operations Hub design system

## Overview

Operations Hub is a compact, dark operations console for experienced internal users. It should feel like dependable workshop equipment: precise, slightly industrial, quietly branded, and designed to disappear into the task. The interface is an operational product, not a marketing surface.

Runtime tokens are owned by `src/app/globals.css` and adapted into Tailwind through `tailwind.config.ts`. This document is the durable source of visual intent; token changes must be reflected in both runtime owners in the same changeset.

## Colors

Use near-black `canvas`, charcoal `surface`, and restrained `raised` surfaces to establish hierarchy with thin `line` borders. Warm off-white `ink` is the default foreground; `muted` remains readable for secondary information.

The signal red is reserved for active navigation, selection, focus, and critical emphasis. `signal-solid` provides a darker accessible fill for primary actions with light text. Do not wash inactive surfaces in red. Muted blue `info` supports secondary data visualisation only. `success`, `warning`, and `negative` communicate real state and must be paired with text or icons.

## Typography

Use one highly legible UI sans throughout headings, labels, controls, tables, and body text. Headings are concise and moderately sized. Use weight and alignment for hierarchy rather than display scale. Numeric data uses tabular figures. Mono is limited to codes, compact system metadata, and short data labels—not decorative section eyebrows.

## Layout

Desktop uses a persistent compact sidebar and a content region capped at 80rem. Mobile uses a focused modal navigation drawer. Default spacing is modest and regular; wide data tables may exceed the content cap and own their horizontal overflow.

Prefer panels, tables, grouped fields, tabs, and aligned rows. Cards only provide meaningful grouping or interaction. Never nest cards or default to repeated promotional tiles. Row actions belong first in data-heavy tables.

## Components

Panels use 12px radii. Buttons and controls use 8px radii and are generally 36–40px high on desktop, retaining larger touch targets where needed on mobile. Every control defines hover, focus, active, disabled, pending, validation, and destructive states. Focus uses a clear red ring with sufficient offset.

Primary buttons are solid red with warm off-white text. Secondary buttons are neutral outline or ghost treatments. High-emphasis danger is reserved for irreversible confirmation. Shadows are rare; separation comes from border, tone, and alignment.

Global scrollbars remain visible and inherit the application theme. Tables provide sorting semantics where applicable, stable loading geometry, useful empty and error states, and responsive overflow.

## Motion

Motion is functional and fast, normally 150–250ms. Use it for drawers, disclosure, state changes, and feedback. No decorative page entrances, bounce, glow, or exaggerated hover movement. Always honour `prefers-reduced-motion`.

## Content

Copy is short, direct, and operational. Avoid promotional language, redundant subtitles, decorative badges, and helper text that repeats labels. Empty and error states state what happened and the next available action.

## Signature

The restrained red pin marker in the brand mark and active navigation is the single recurring signature. Everything else stays neutral so the accent retains operational meaning.
