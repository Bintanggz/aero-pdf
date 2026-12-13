# AeroPDF Design System — Soft System

AeroPDF is a client-side PDF utility built in the **Operate** mode: calm, scanable, and tactile. The visual language uses warm ivory surfaces, a single cobalt accent, and soft raised/inset elevation to distinguish interactive states without gradients, glassmorphism, or neon glow.

---

## 1. Color Tokens

Defined in [src/index.css](src/index.css) with light mode (`:root`) as the default and dark mode (`[data-theme='dark']`) preserving the same surface hierarchy in warm charcoal.

| Role | Token | Light | Dark | Usage |
|---|---|---|---|---|
| Ground | `--bg-app` | `#F3F1EC` | `#1B1A18` | Page background, inset well base |
| Surface | `--bg-surface` | `#F8F7F3` | `#23221F` | Tool index panel, options panel, file cards, modal, toasts |
| Inset track | `--bg-inset` | `#E9E6DF` | `#161513` | Progress track, slider unfilled track, thumbnail frame |
| Raised active | `--bg-raised-strong` | `#FDFCFA` | `#2A2925` | Active segmented control option |
| Primary ink | `--text-primary` | `#1E2126` | `#ECEAE4` | Headings, active labels, file names |
| Secondary ink | `--text-secondary` | `#5E636B` | `#A8A59F` | Descriptions, hints, unselected tabs |
| Muted ink | `--text-muted` | `#6F737A` | `#9A978F` | Placeholders, shortcuts, uppercase stat labels |
| Hairline | `--line` | `#DEDAD2` | `#34322E` | Header/footer dividers, tab rail, thumbnail border |
| Mist | `--mist` | `#C9CCD1` | `#45423C` | Scrollbar thumb, inactive arrows |
| Accent | `--accent` | `#1D4ED8` | `#7D9BFF` | Primary actions, active tabs/chips, slider fill, focus ring |
| Accent hover | `--accent-hover` | `#1A44BE` | `#93ACFF` | Primary button hover |
| Accent soft | `--accent-soft` | `#E3E9FB` | `#262D45` | Text selection, dropzone drag-active tint, notice banner |
| Sky | `--accent-sky` | `#5B8CF5` | `#9FB4FF` | Dropzone hover dashed outline |
| Text on accent | `--text-on-accent` | `#FFFFFF` | `#0E1630` | Labels on cobalt buttons and selected page chips |

### Semantic Status Tokens
Used strictly for status feedback (results, warnings, toasts) — never for decoration:

- **Success:** `--ok` (`#2F7D55` / `#7CC79E`) on `--ok-soft` (`#E1EFE6` / `#1F2E25`)
- **Warning:** `--warn` (`#9A6512` / `#E0B065`) on `--warn-soft` (`#F5EAD5` / `#33291A`)
- **Error:** `--danger` (`#B4372F` / `#F0938B`) on `--danger-soft` (`#F6E1DE` / `#3A2220`)

---

## 2. Typography

- **Font family:** `Hanken Grotesk` (`400`, `500`, `600`, `700`), loaded in [index.html](index.html) with system sans fallback (`system-ui, -apple-system, 'Segoe UI', sans-serif`).
- **Numeric alignment:** `font-variant-numeric: tabular-nums` is enabled globally on `body` so page counters, file sizes, and progress percentages never jitter.
- **Scale & hierarchy:**
  - **Brand mark:** `AERO / PDF` in uppercase `1.05rem`, `600`, `0.2em` tracking with a cobalt slash.
  - **Hero H1:** `clamp(2.2rem, 4.6vw, 3.6rem)`, `600`, `line-height: 1.06`, `letter-spacing: -0.03em`, `text-wrap: balance`.
  - **Workspace H1:** `clamp(1.6rem, 3vw, 2.1rem)`, `600`, `letter-spacing: -0.025em`.
  - **Section / Panel headings (`.options-title`, `.modal-title`):** `0.78rem`, `600`, uppercase, `0.18em` tracking — directly used as the heading without eyebrow labels above another title.
  - **Body & measure:** `1rem` (`1.55` line-height), prose constrained to `54ch–68ch`.

---

## 3. Material & Elevation Vocabulary

Controls communicate state physically through dual-source soft lighting (top-left highlight, bottom-right shadow) rather than borders or colored halos:

- **Raised (`--shadow-raised`, `--shadow-raised-sm`):** Resting containers (`.tool-index`, `.options-panel`, `.result-card`), raised icon circles, secondary buttons, and the active pill inside a segmented control.
- **Inset (`--shadow-inset`, `--shadow-inset-sm`):** Recessed input wells (`.search-input`, `.form-input`, `.dropzone`, `.page-grid`, `.result-stats`, `.progress-track`, `.viewer-stage`, `.modal-body`) and the active `:active` press state on raised buttons.
- **Solid cobalt (`--accent` + `--shadow-accent`):** Reserved for primary execution actions (`.btn-primary`, `.dropzone-btn`, `.btn-download`), checked checkboxes, and selected page chips.

---

## 4. Layout & Components

- **Container width:** `1120px` max-width on home (`app-container`), `820px` max-width inside tool workspaces (`workspace-container`), `28px` horizontal padding (`18px` below `640px`).
- **Home layout:**
  - Sticky header (`AERO / PDF`, inset search with `Ctrl+K`, local processing note, theme toggle).
  - Left-aligned editorial hero paired with a subtle right-aligned aside (`PROSES LOKAL / TANPA UNGGAH / TANPA AKUN`).
  - Underlined category tabs (`Semua Fitur`, `Operasi Halaman`, `Optimasi & Konversi`, `Pratinjau`).
  - Two-column `.tool-index` panel (`1` column below `900px`) listing tools as scannable rows with uniform cobalt icons.
- **Workspace layout:**
  - Plain back link (`← Semua alat`), clean tool header, inset dropzone well, raised file rows with thumbnail frames, segmented control option groups, custom cobalt range slider and checkboxes, cobalt progress bar, and notification-style `ResultCard` with `<dl>` stat grid.
- **Viewer & Modal:** Unified `.viewer-toolbar` and recessed `.viewer-stage` / `.modal-body` canvas container.

---

## 5. Browser Surfaces, Accessibility & Motion

- **Browser defaults themed:** Custom `::selection` (`--accent-soft`), `caret-color: var(--accent)`, custom thin scrollbars, and `2px` solid cobalt `:focus-visible` outlines (`3px` offset).
- **Motion:** Single press/settle grammar (`180ms cubic-bezier(0.22, 1, 0.36, 1)`) on interactive shadow/color transitions and a subtle `settle` entrance on result cards and toasts. No pulsing badges or scaling icons.
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` reduces animation and transition durations to `0.01ms`.
