# Nanostuffs Web Design System (Colors, Type, Layout, Components)

This spec is extracted from the live styling used in this Next.js website (not generic palettes). Use it to keep slides, decks, docs, and other assets visually consistent.

## 1) Brand Colors (authoritative hex)

### Core Blues
- Primary / brand blue: `#0176D3`
- Accent cyan: `#00A1E0`
- Accent teal: `#06B6D4`
- Interactive light-mode accent text/icon: `#38BDF8`
- Interactive light borders (often used in dark mode): `#7DD3FC`

### Success / positive
- Success green: `#10B981`

### Hover / darker blue
- Hover primary (solid): `#0060AD`

### Neutrals (page)
- Light page background: `#F0F7FF`
- Dark page background: `#030712`

### Surfaces (dark-mode “slate stack”)
Use these as layered card/panel backgrounds in dark mode:
- `#0f172a`
- `#0c1222`
- `#0a1630`
- `#0b1220`
- `#111827`
- `#1e293b`

### Dividers / hairlines / muted neutrals
- Light divider tint (blue border at low opacity): `rgba(1, 118, 211, 0.15)` / `0.25` / `0.35`
- Dark divider tint: `rgba(255, 255, 255, 0.05)` / `0.1` / `0.2`

## 2) Semantic Tokens (what to use for what)

These are the “roles” the site uses.

### Background
- `Page background (light)`: `#F0F7FF`
- `Page background (dark)`: `#030712`

### Text
- `Primary text (light)`: `#0A2540`
- `Primary text (dark)`: `#f9fafb` (site also uses `text-gray-100` style in places)

### Cards / panels
- `Card background (light)`: `rgba(255, 255, 255, 0.6)` (plus glass/blur patterns)
- `Card background (dark)`: `rgba(17, 24, 39, 0.8)` (and/or slate stack above)

### Borders
- `Border light`: `rgba(1, 118, 211, 0.15)`
- `Border medium`: `rgba(1, 118, 211, 0.25)`
- `Border strong`: `rgba(1, 118, 211, 0.35)`
- Dark equivalents: use `rgba(255, 255, 255, 0.05)` / `0.1` / `0.2`

### Shadow / glow
- `Soft shadow tint`: `rgba(1, 118, 211, 0.12)` (light)
- `Glow tint (light)`: `rgba(1, 118, 211, 0.25)`
- `Glow tint (dark)`: `rgba(1, 118, 211, 0.3)` (used for “glow” effect)

## 3) Gradients (signature look)

### Gradient Text
Use this exact gradient for headings / labels where the site uses “Magic UI” style text:
`linear-gradient(135deg, #0176D3 0%, #00A1E0 50%, #06B6D4 100%)`

### Premium Blue Gradients (CTAs / pills)
- CTA gradient base: `#0176D3` -> `#00A1E0`
- CTA hover commonly flips toward `#0176D3` (solid-ish end)

### Section background band (light)
`linear-gradient(to bottom, #F0F7FF, #E1F0FF, #F0F7FF)`

### Section background band (dark)
`linear-gradient(to bottom, #030712, #0a1628, #030712)`

## 4) Glass / Effects

### Glass panel
- Light: `bg-white/80`
- Dark: `dark:bg-gray-900/80`
- Blur: `backdrop-filter: blur(12px)` (+ `-webkit-backdrop-filter: blur(12px)`)
- Border: `border-blue-200/40` in light, `dark:border-white/10` in dark

### Glow
- Light: `shadow-[0_0_40px_#0176D340]`
- Dark: `shadow-[0_0_40px_#0176D34D]`

### Glow text
- Light: text-shadow `0 0 40px #0176D366`
- Dark: text-shadow `0 0 40px #0176D380`

## 5) Typography (Bricolage Grotesque + scale)

### Font
- Font family: **Bricolage Grotesque**

### Headline utilities (from `globals.css`)
- Heading 1: `.text-heading-1`
  - `font-size: clamp(2rem, 5vw + 1rem, 4rem)`
  - `line-height: 1.15`
  - `letter-spacing: -0.02em`
  - `font-weight: 700`
- Heading 2: `.text-heading-2`
  - `font-size: clamp(1.75rem, 4vw + 0.5rem, 3rem)`
  - `line-height: 1.15`
  - `letter-spacing: -0.015em`
  - `font-weight: 600`
- Heading 3: `.text-heading-3`
  - `font-size: clamp(1.5rem, 2vw + 0.5rem, 2rem)`
  - `line-height: 1.25`
  - `letter-spacing: -0.01em`
  - `font-weight: 600`
- Heading 4: `.text-heading-4`
  - `font-size: 1.25rem`
  - `line-height: 1.3`
  - `letter-spacing: -0.005em`
  - `font-weight: 600`

### Body utilities (from `globals.css`)
- Body large: `.text-body-large`
  - `font-size: 1.125rem`
  - `line-height: 1.6`
  - `letter-spacing: 0`
  - `max-width: 65ch`
- Body: `.text-body`
  - `font-size: 1rem`
  - `line-height: 1.6`
  - `letter-spacing: 0`
  - `max-width: 65ch`
- Body small: `.text-body-sm`
  - `font-size: 0.875rem`
  - `line-height: 1.5`
  - `letter-spacing: 0`
  - `max-width: 65ch`

## 6) Layout & spacing primitives

### Global container
- `.container-global`
  - `max-width: 1400px`
  - centered with horizontal padding:
    - light: `px-4`, then `sm:px-6`, `md:px-8`, `lg:px-12`

### Scroll snapping & offsets
- Vertical `scroll-snap-type: y mandatory`
- `scroll-padding-top: 5rem` (fixed navigation accounting)

### Desktop edge hairlines (subtle)
- Uses a 1px vertical gradient with blue at low opacity:
  - `rgba(1, 118, 211, 0.15)` band between ~20% and ~80%
- Dark mode replaces with white at low opacity:
  - `rgba(255, 255, 255, 0.07)` band between ~20% and ~80%

## 7) Radius (corner language)

### Base radius token
- `--radius: 0.625rem` (10px)

### Common usage
- Cards/panels/inputs: `rounded-xl` or `rounded-2xl`
- Pills/badges/nav: `rounded-full`

## 8) UI Patterns (buttons, pills, lists, focus)

### Gradient pills / marquee highlights
- Often uses `bg-[linear-gradient(...)]` plus `animate-gradient`
- Gradient animation: 8s infinite linear (keyframes `gradient`)

### Focus + interactivity color
- Inputs/buttons: focus border + ring uses `#0176D3` (blue ring)
- Many interactive elements use `hover:border-[#0176D3]/50` style changes

### List markers
- Bullet markers frequently match brand blue: `marker:text-[#0176D3]`

### Success states
- Green accent uses `#10B981` with low-opacity backgrounds and borders

## 9) Motion (key utilities)

- Float: `animation: float 6s ease-in-out infinite` (translateY +/- 20px)
- Pulse glow: `animation: pulse-glow 2s ease-in-out infinite`
- Gradient shimmer/slide: `animate-gradient` uses an 8s linear infinite gradient position shift

## 10) “Email variant” palette (if you generate email graphics)

The email layout uses the same brand accent but slightly different neutrals:
- Email light background: `#eef5ff`
- Email text: `#0f172a`
- Email muted text: `#334155` / `#64748b`
- Email accent: `#0176d3`
- Email borders: `#dce8f8` and `#cfe3fb`-style tints
- Email info panel light: `#ecf5ff`

## 12) Browser chrome (selection + scrollbar)

### Scrollbar (webkit)
- Width: `8px`
- Track:
  - light: `#E1F0FF`
  - dark: `#030712`
- Thumb:
  - light: `#0176D3` at ~30% opacity (`bg-[#0176D3]/30`)
  - dark: `#1f2937`
- Thumb hover:
  - light: `#0176D3` at ~50% opacity (`bg-[#0176D3]/50`)
  - dark: `#6b7280`

### Text selection
- Light:
  - selection bg: `#0176D3` at ~25% opacity (`#0176D3/25`)
  - selection text: `#0A2540`
- Dark:
  - selection bg: `#0176D3`
  - selection text: `#ffffff`

## 13) One-paragraph AI instruction (drop-in)

Use **Bricolage Grotesque**. Light background is `#F0F7FF` and dark background is `#030712`. Brand/primary color is `#0176D3` with cyan/accent stops `#00A1E0` and `#06B6D4`; interactive dark-mode border/icon accents often use `#38BDF8` and `#7DD3FC`. Success/positive is `#10B981`. Prefer rounded corners (10px base) with `rounded-xl/rounded-2xl` for cards and `rounded-full` for pills. Use frosted glass panels (12px blur) with semi-transparent white/slate backgrounds and blue-tinted soft glow/shadows. Headlines use tight negative letter spacing and the exact gradient text: `linear-gradient(135deg, #0176D3 0%, #00A1E0 50%, #06B6D4 100%)`. Body text should follow a 65ch measure and line-height around 1.6.

