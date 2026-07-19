# Blue Ocean Design System

This document outlines the core design tokens and primitives for the Blue Ocean frontend.

## Colors
We use a strictly semantic, dark-first color palette. No gradients or shadows are permitted unless specifically authorized for depth-line motifs.

### Surfaces (Grayscale)
- **Background**: `--ink-950` (`#0A0A0B`) - Used for the main app background.
- **Card Background**: `--ink-900` (`#111113`) - Used for panels, cards, and modal backgrounds.
- **Borders/Dividers**: `--ink-800` (`#1F1F22`) - Used for hairline borders.
- **Subtle Backgrounds**: `--ink-800/50` - Used for hover states and subtle grouping.

### Brand Accent
- **Primary**: `--periwinkle` (`#6C72D6`) - The sole brand accent color, used for primary actions, active states, and key highlights.

### Semantic Colors
- **Success / Positive**: `--ocean-teal` (`#0D9488`)
- **Warning / Medium Risk**: `--amber` (`#D97706`)
- **Danger / High Risk / Negative**: `--coral` (`#E11D48`)

## Typography
- **Editorial Headlines**: `Fraunces` - Used for marketing headlines, empty states, and major section titles.
- **UI & Body**: `General Sans` (or `Inter` as fallback) - Standard sans-serif for all UI elements.
- **Data & Metrics**: `IBM Plex Mono` - Used exclusively for numeric data, statistics, timestamps, and metric labels to ensure tabular alignment.

## Shape & Border
- **Border Radius**: `6px` globally (`rounded-card` utility).
- **Borders**: Hairline `1px` solid borders using `--ink-800` (`border-ink-800`).
- **Shadows**: None.

## Animation
- **Load Stagger**: `60ms` staggered fade-in for lists and grids.
- **Hover Effects**: Instant or extremely fast (`100ms`). No slow hover-fades on informational elements to maintain a snappy, tool-like feel.
- **Accessibility**: Respect `prefers-reduced-motion` for all transitions.

## Loading & Empty States
- **Loading**: Use layout-matched skeletons (`components/ui/skeleton.tsx`). No traditional spinners unless absolutely necessary for inline button actions.
- **Empty States**: Utilize the "depth-line motif" background with a clear Fraunces headline and a prominent primary action.

## Core Primitives
- **Button**: Supports `default` (periwinkle), `outline`, `ghost`, and `destructive`.
- **Card**: Standard `--ink-900` background with `6px` radius and hairline border.
- **Badge**: Monospace font, compact padding, semantic colors for status/risk.
