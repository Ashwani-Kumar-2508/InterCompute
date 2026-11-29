# InterCompute UI/UX Design System

## 1. Design Read & Creative Dials

> **Design Read:** Two-sided distributed computing marketplace landing and customer/provider operational console for researchers, developers, and hardware contributors, in a restrained technical-editorial and precision infrastructure style, dial **ENERGY 2 / RHYTHM 2 / MOTION 1**.

- **ENERGY 2 (Balanced):** Confident technical product tone with structured hierarchy, avoiding both generic template flatness and flashy agency visuals.
- **RHYTHM 2 (Consistent with deliberate variation):** Public pages alternate asymmetric hero composition, horizontal process flows, split two-sided comparisons, and structured specification lists. Dashboard views prioritize the user's primary operational decision over uniform card grids.
- **MOTION 1 (Restrained hover & transition states):** 150ms-200ms border, surface, and drawer transitions only. Zero continuous pulse loops, zero scroll-jacking, and full support for `prefers-reduced-motion: reduce`.

### Purpose-Gate Decisions (R-31)

- **Color Palette:** Derived directly from the InterCompute dark-navy/blue brand tokens (`#365DCC` primary, `#172033` ink, `#F7F8FA` canvas) to sustain visual comfort during long compute-monitoring sessions without neon eye strain.
- **Typography:** `Manrope` for headings (geometric technical clarity without default-template uniformity), `Inter` for dense forms and operational tables, and `JetBrains Mono` strictly for Job IDs, Node IDs, SHA-256 checksums, and agent CLI commands.
- **Elevation & Borders:** Hairline `1px` borders (`#E5E9F0` light / `#23304A` dark) define spatial structure; subtle box shadows are reserved exclusively for elevated popovers, modals, and dropdowns so cards remain grounded.
- **Border Radius:** `8px` (`--radius-md`) for inputs and buttons, `12px` (`--radius-lg`) for cards and panels, and `4px`/`6px` (`--radius-sm`) for inline badges, avoiding uniform pill shapes across unrelated controls.
- **Iconography:** Custom crisp `1.5px`-stroke geometric SVG icons tailored to DAG stages, compute hardware, attestation shields, and telemetry graphs, avoiding decorative AI clichés and emojis.

---

## 2. Color Tokens & WCAG AA Verification

All text and UI border pairings are verified against WCAG 2.1 AA (`4.5:1` minimum for normal text, `3.0:1` minimum for large text and non-text interactive borders).

### Light Theme (Default)

| Token | Hex | Usage | Verified Contrast |
|---|---|---|---|
| `--bg-canvas` | `#F7F8FA` | Primary page background | Base canvas |
| `--bg-surface` | `#FFFFFF` | Cards, panels, modals, sidebar | Base surface |
| `--bg-subtle` | `#EEF2FF` | Active nav tint, highlighted callouts | Soft accent surface |
| `--text-primary` | `#172033` | Headings, primary data values, body | `15.31:1` on `#F7F8FA` |
| `--text-secondary` | `#4E5D73` | Supporting copy, table labels (AA-adjusted from `#64748B` which measured `4.48:1` on `#F7F8FA`) | `6.30:1` on `#F7F8FA`, `6.69:1` on `#FFFFFF` |
| `--text-muted` | `#64748B` | Large headings / icons on white (`#FFFFFF` only) | `4.76:1` on `#FFFFFF` |
| `--brand-primary` | `#365DCC` | Primary buttons, focus rings, active indicators | `5.84:1` with `#FFFFFF` text; `5.22:1` on `#EEF2FF` |
| `--brand-hover` | `#2B4CB0` | Hover state for primary actions | `7.34:1` with `#FFFFFF` text |
| `--brand-secondary` | `#6C79C9` | Secondary chart series & non-text accents | Graphical accent |
| `--border-subtle` | `#E5E9F0` | Card dividers, structural hairlines | Subtle structural separator |
| `--border-control` | `#7C8EA6` | Form inputs, checkboxes, interactive boundaries | `> 3.3:1` non-text contrast |
| `--status-success-text` | `#116953` | Verified / Online / Completed badge text on `#ECFDF5` | `6.29:1` on `#ECFDF5` |
| `--status-warning-text` | `#8D5910` | Pending / Paused badge text on `#FEF7E8` | `5.52:1` on `#FEF7E8` |
| `--status-error-text` | `#B43A42` | Failed / Offline / Destructive text on `#FDF1F2` | `5.79:1` on `#FDF1F2` |

### Dark Theme (Deliberate Low-Glare Navy Alternative)

Designed as an independent low-glare slate-navy workspace rather than a naive color inversion.

| Token | Hex | Usage | Verified Contrast |
|---|---|---|---|
| `--bg-canvas` | `#0B111E` | Deep navy page canvas | Base canvas |
| `--bg-surface` | `#121A2B` | Elevated panels & cards | Base surface |
| `--bg-subtle` | `#1B2742` | Active nav tint & subtle callouts | Soft accent surface |
| `--text-primary` | `#E8EDF7` | Primary headings & body copy | `16.07:1` on `#0B111E`, `14.80:1` on `#121A2B` |
| `--text-secondary` | `#94A3B8` | Supporting labels & descriptions | `6.78:1` on `#121A2B`, `7.36:1` on `#0B111E` |
| `--brand-primary` | `#3B66DF` | Primary action fill with `#FFFFFF` text | `5.06:1` with `#FFFFFF` text |
| `--brand-link` | `#7CA0FF` | Text links & active accents on dark surfaces | `6.89:1` on `#121A2B` |
| `--border-subtle` | `#23304A` | Structural dividers & card borders | Hairline separator |
| `--status-success-text` | `#52D1AC` | Verified / Online text on `#112822` | `8.20:1` on `#112822` |
| `--status-warning-text` | `#EBB259` | Pending / Paused text on `#291E0E` | `8.59:1` on `#291E0E` |
| `--status-error-text` | `#F0868C` | Failed / Error text on `#2A1418` | `7.01:1` on `#2A1418` |

---

## 3. Typography Scale

| Role | Font Family | Size (Desktop -> Mobile) | Weight | Line Height |
|---|---|---|---|---|
| Hero Display (`h1`) | `Manrope` | `clamp(2rem, 4vw, 3rem)` | `700` | `1.12` |
| Page Title (`h1` app) | `Manrope` | `1.5rem` (`24px`) | `700` | `1.25` |
| Section Heading (`h2`) | `Manrope` | `clamp(1.375rem, 2.5vw, 1.875rem)` | `600` | `1.25` |
| Card / Group Title (`h3`) | `Manrope` | `1.0625rem` (`17px`) | `600` | `1.35` |
| Body Primary | `Inter` | `0.9375rem` (`15px`) | `400` | `1.6` |
| Dense UI / Table Cell | `Inter` | `0.875rem` (`14px`) | `400` / `500` | `1.45` |
| Technical ID / Hash | `JetBrains Mono` | `0.8125rem` (`13px`) | `500` | `1.4` |

---

## 4. Spacing, Layout & Responsive Breakpoints

- **Spacing Scale:** `4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`, `64px`, `88px`.
- **Container Max Width:** `1200px` for public pages, fluid `100%` (capped at `1440px`) for dashboard workspaces.
- **Responsive Reflow States:**
  - **Mobile (`< 640px`):** Single-column flow, compact top header with labelled `Menu` drawer trigger, `44x44px` minimum interactive targets, stacked card/table rows with zero horizontal overflow.
  - **Tablet / Compact Laptop (`640px - 1024px`):** 2-column grids for resource cards and forms; collapsible sidebar drawer on dashboard views.
  - **Desktop (`> 1024px`):** Full multi-column asymmetric grids and persistent collapsible `248px` dashboard sidebar.

---

## 5. Verification & Honesty Visual Standards

1. **Four-Tier Hardware Verification Badges:**
   - `User Declared`: Neutral outline badge with text label (never presented as trusted).
   - `Detected by Worker Agent`: Info-blue outline badge indicating OS/runtime inspection by the authenticated agent.
   - `Server Validated`: Brand-blue solid-border badge confirming server schema and range validation.
   - `Hardware/Sensor Verified`: Emerald badge reserved strictly for hardware-rooted attestation or actual sensor drivers (labeled `Unavailable` when hardware TPM/sensors are absent).
2. **Simulated vs. Live Data Labeling:**
   - Every view displaying simulated telemetry or illustrative benchmark figures (such as GhostInTheMachine discrete-event reference curves) carries an explicit inline notice (`Illustrative Simulation` or `Simulated Telemetry`) and never impersonates live cluster traffic.
3. **Interactive States & Accessibility:**
   - All interactive controls (`button`, `a[href]`, `select`, custom switches) apply `cursor: pointer`, visible `:focus-visible` `2px` ring (`#365DCC` / `#7CA0FF`), and distinct hover/active/disabled states.
   - Every data view implements explicit **Loading**, **Empty** (with next action), and **Error** (with retry/diagnostic guidance) states.
