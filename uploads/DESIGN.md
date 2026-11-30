---
name: Artisan Corrugated & Box Configurator
colors:
  surface: '#fef9f2'
  surface-dim: '#ded9d3'
  surface-bright: '#fef9f2'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f8f3ed'
  surface-container: '#f2ede7'
  surface-container-high: '#ece7e1'
  surface-container-highest: '#e6e2dc'
  on-surface: '#1d1b18'
  on-surface-variant: '#44474c'
  inverse-surface: '#32302c'
  inverse-on-surface: '#f5f0ea'
  outline: '#75777d'
  outline-variant: '#c4c6cc'
  surface-tint: '#525f71'
  primary: '#061322'
  on-primary: '#ffffff'
  primary-container: '#1b2838'
  on-primary-container: '#828fa3'
  inverse-primary: '#bac7dd'
  secondary: '#974724'
  on-secondary: '#ffffff'
  secondary-container: '#ff996f'
  on-secondary-container: '#772f0e'
  tertiary: '#1d0f00'
  on-tertiary: '#ffffff'
  tertiary-container: '#392200'
  on-tertiary-container: '#bc822c'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d6e3f9'
  primary-fixed-dim: '#bac7dd'
  on-primary-fixed: '#0f1c2c'
  on-primary-fixed-variant: '#3b4859'
  secondary-fixed: '#ffdbce'
  secondary-fixed-dim: '#ffb599'
  on-secondary-fixed: '#370e00'
  on-secondary-fixed-variant: '#79310f'
  tertiary-fixed: '#ffddb5'
  tertiary-fixed-dim: '#fcba5f'
  on-tertiary-fixed: '#2a1800'
  on-tertiary-fixed-variant: '#643f00'
  background: '#fef9f2'
  on-background: '#1d1b18'
  surface-variant: '#e6e2dc'
typography:
  display-hero:
    fontFamily: Space Grotesk
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Space Grotesk
    fontSize: 36px
    fontWeight: '600'
    lineHeight: 44px
    letterSpacing: -0.015em
  headline-lg-mobile:
    fontFamily: Space Grotesk
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Space Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Space Grotesk
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  title-md:
    fontFamily: Hanken Grotesk
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Hanken Grotesk
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
  body-md:
    fontFamily: Hanken Grotesk
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  body-sm:
    fontFamily: Hanken Grotesk
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 10px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.04em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 0.75rem
  margin: 2.5rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system establishes an architectural, tactile, yet crisp digital workbench for custom packaging, corrugated shipping boxes, and folding cartons. The personality balances manufacturing precision with tactile, artisanal craft. The UI serves brand managers, e-commerce founders, industrial designers, and procurement teams who need structural certainty alongside visual creativity.

The visual language blends **Minimalist Modernism** with **Tactile Realism**:
- Interfaces present clean, generous negative space to focus attention on dynamic 3D package previews and technical specifications.
- Material physics inform color usage: uncoated kraft fiber, corrugated flute structures, and precise cutlines are honored through warm, organic neutrals and deliberate earthen accents.
- Interaction surfaces avoid decorative skeuomorphism while retaining material honesty—relying on subtle dimensional borders, structured modular cards, and deliberate contrast to convey tactile quality and structural integrity.

## Colors

The color palette reflects corrugated raw materials, die-cut accuracy, and premium industrial finishes:

- **Primary (`#1b2838` - Deep Industrial Slate)**: Delivers structural framing, uncompromising text contrast, primary CTA states, and key navigational headers.
- **Secondary (`#c86d47` - Terracotta Kraft)**: Symbolizes natural clay, custom ink, and structural callouts. Used for secondary active toggles, highlighted dimension markers, and finishing touches.
- **Tertiary (`#d99b43` - Warm Amber)**: Represents untreated natural kraft fibers, alert indicators, sample order tags, and premium substrate badges.
- **Neutral (`#f5f0ea` - Warm Kraft Parchment)**: Replaces stark clinical white on backgrounds with a soft, warm paper tone that eliminates eye fatigue during lengthy packaging configuration workflows.

### Application Rules
- **Canvases & Viewports**: Default stage background relies on `#f5f0ea`. Elevated control panels use pure `#ffffff` to establish distinct visual elevation over the raw substrate plane.
- **Material Swatches**: Represent substrate options accurately:
  - *Natural Kraft*: `#cfa77d` with warm tactile undertones.
  - *Bleached Clean White*: `#ffffff` framed by subtle `#e2ded7` border boundaries.
  - *Deep Slate / Premium Black*: `#1b2838` paired with high-contrast text.
- **Price Architecture**: Running quotes and unit matrices use `#1b2838` with high-contrast surface fills to ensure instantaneous comprehension.

## Typography

The typography system pairs structural geometry with technical engineering clarity:

- **Display & Headlines (`Space Grotesk`)**: Provides geometric balance, structural weight, and modern industrial character for box models, section headers, and primary configuration steps.
- **Body & Flow Copy (`Hanken Grotesk`)**: Delivers legible, neutral, and ergonomic reading across dimensions, fluting descriptions, turnaround estimates, and instructional guidance.
- **Labels, Specs & Pricing (`JetBrains Mono`)**: Imparts blueprint precision to numerical measurements (Length × Width × Depth in mm/in), volume tallies, SKU breakdowns, and pricing schedules.

### Hierarchy Guidelines
- Numeric dimensional callouts on 3D stages must always use `label-md` or `label-lg` in `JetBrains Mono` for rapid scanning and tabular precision.
- Unit rates and dynamic order sub-totals utilize `Space Grotesk` at `headline-md` weight paired with `label-sm` tax and volume annotations.

## Layout & Spacing

The layout is built around a split-screen configurator workspace utilizing a 12-column responsive fluid grid:

- **Desktop (>= 1200px)**: 
  - Dynamic 7-column 3D interactive stage on the left (fixed viewport with 360-degree rotation, dieline unfold mode, and lighting adjustments).
  - 5-column scrolling configurator drawer on the right containing substrate selection, dimension sliders, print placement options, and the dynamic cost calculator.
- **Tablet (768px – 1199px)**:
  - Responsive stacked arrangement: 45vh sticky 3D preview dock top, 8-column center-aligned configuration flow beneath.
- **Mobile (< 768px)**:
  - Full-width layout (`margin-mobile: 1rem`) with a collapsible 35vh sticky top model viewer and bottom floating action drawer displaying current unit tier cost and "Add to Quote / Order Sample" triggers.

Vertical rhythm adheres to an 8px baseline (`space-xs: 4px`, `space-sm: 8px`, `space-md: 16px`, `space-lg: 24px`, `space-xl: 40px`). Form control groups must preserve `space-md` separation to prevent accidental taps during dimensional data entry.

## Elevation & Depth

To reflect the clean engineering of modern box manufacturing, depth is conveyed through **crisp architectural borders, subtle ambient paper tints, and deliberate soft drop shadows**:

- **Level 0 (Stage/Canvas)**: Uncoated warm craft wash (`#f5f0ea`).
- **Level 1 (Surface Cards & Steppers)**: Pure white (`#ffffff`) bounded by a subtle tactile stroke (`1px solid rgba(27, 40, 56, 0.08)`).
- **Level 2 (Hovered Cards & Active Selectors)**: Shifted white panel accompanied by a diffused, warm-tinted ambient shadow (`box-shadow: 0 8px 24px -4px rgba(27, 40, 56, 0.06), 0 2px 6px -1px rgba(200, 109, 71, 0.04)`).
- **Level 3 (Sticky Price Bars & Dropdown Flyouts)**: Elevated white cards framed by a solid `1px solid rgba(27, 40, 56, 0.12)` border and an ambient grounding shadow (`box-shadow: 0 16px 36px -8px rgba(27, 40, 56, 0.12)`).
- **Interactive Focus & Active Tokens**: Active states ditch heavy fuzzy glows in favor of a clean, sharp `2px solid #1b2838` outer offset ring.

## Shapes

The geometric vocabulary balances the sharp precision of die-cutting machinery with human-friendly touch interfaces:

- **Corner Radii (`roundedness: 2`)**: Base components (inputs, unit cards, dropdowns) carry a crisp `0.5rem` (8px) radius. Larger summary containers, material trays, and pricing pods use `rounded-lg` (`1rem` / 16px).
- **Pill Geometry**: Form factor chips, flute grade badges (e.g., `E-Flute`, `B-Flute`, `Double-Wall`), and turnaround pills use full rounded caps (`9999px`) to distinguish categorical metadata from interactive rectangular controls.
- **Die-Cut Cutout Motif**: Auxiliary callouts (e.g., custom inserts, perforation markers) feature neat 45-degree chamfered accents on preview tabs to reinforce structural packaging packaging cues.

## Components

### Buttons
- **Primary Action (e.g., "Add to Cart", "Download Dieline PDF")**: Background in `#1b2838`, text in `#ffffff`, height of 48px, font `Hanken Grotesk` 14px weight 600, corner radius `0.5rem`. Hover transitions to `#2c3f56`.
- **Secondary Action (e.g., "Order Custom Sample")**: Border `1.5px solid #1b2838`, transparent background, text in `#1b2838`. Hover state fills with warm tint `rgba(27, 40, 56, 0.05)`.
- **Accent Highlight (e.g., "Instant Proof")**: Background `#c86d47`, text in `#ffffff`, hovering shifts to `#b45d37`.

### Substrate & Material Selection Chips
- Rectangular card tiles containing a 40px circular material swatch preview, substrate title (`title-md`), and lead-time tag.
- Unselected: White background, `1px solid rgba(27, 40, 56, 0.1)`.
- Selected: White background, `2px solid #1b2838`, top-right terracotta indicator badge checkmark.

### Dimension & Measurement Inputs
- Numeric inputs grouped as a unified dimension triplet: `[ Length ] × [ Width ] × [ Depth ]`.
- Accompanied by segmented unit selector pills (`IN` vs `MM`) set in `JetBrains Mono`.
- Field padding: `0.75rem 1rem`. Focus state: `1.5px solid #1b2838` outline with no blur smear.

### Checkboxes & Radio Selectors
- Custom-built round controls for singular finishes (e.g., "Matte Soft-Touch", "Gloss Spot UV").
- Standard size 20×20px with a 2px offset on active inner ring.
- Checkboxes use a solid `#1b2838` fill with a clean white tick mark.

### Price Break Matrix Cards
- High-contrast visual cards showing quantity tiers: `100`, `250`, `500`, `1,000`, `5,000+`.
- Structure:
  - Quantity tier in `Space Grotesk` (`title-md`).
  - Unit price highlighted in `Space Grotesk` (`headline-sm`).
  - Total batch cost and discount percentage badge in `JetBrains Mono` (`label-sm`).
- Active tier features a distinct `#1b2838` dark card face with crisp white and amber text, making the selected commitment level unmistakable.

### Informational Spec Badges & Fluting Tags
- Compact tags: height 24px, padding `0 10px`, font `JetBrains Mono` 11px.
- Tinted surfaces: `rgba(217, 155, 67, 0.12)` fill with `#936217` text for paper weights; `rgba(200, 109, 71, 0.12)` fill with `#9c4b2a` text for production warnings.