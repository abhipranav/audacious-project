# Answer Engine — Design System

## Brand Foundation

### Purpose
Answer Engine is a programmatic comparison platform that cuts through software decision paralysis. The design must convey authority, clarity, and speed.

### Voice & Tone
- **Direct**: No fluff, no marketing speak
- **Helpful**: We're on the user's side
- **Confident**: We know what we're talking about
- **Efficient**: Respect the user's time

---

## Visual Identity

### Color System

#### Primary Palette
| Name | Hex | Usage |
|------|-----|-------|
| Slate 900 | `#0f172a` | Primary backgrounds, headings |
| Slate 800 | `#1e293b` | Secondary backgrounds |
| Slate 700 | `#334155` | Tertiary elements |
| Slate 600 | `#475569` | Muted text, borders |
| Slate 500 | `#64748b` | Placeholder text |
| Slate 400 | `#94a3b8` | Disabled states |
| Slate 300 | `#cbd5e1` | Light borders |
| Slate 200 | `#e2e8f0` | Subtle backgrounds |
| Slate 100 | `#f1f5f9` | Page backgrounds |
| Slate 50 | `#f8fafc` | Card backgrounds |

#### Accent Palette
| Name | Hex | Usage |
|------|-----|-------|
| Emerald 500 | `#10b981` | Primary CTAs, success states |
| Emerald 400 | `#34d399` | Hover states, highlights |
| Emerald 600 | `#059669` | Active states |
| Emerald 50 | `#ecfdf5` | Success backgrounds |

#### Semantic Colors
| Purpose | Color |
|---------|-------|
| Success | `emerald-500` |
| Error | `red-500` |
| Warning | `amber-500` |
| Info | `blue-500` |

### Typography

#### Font Stack
```css
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
```

#### Type Scale
| Style | Size | Weight | Line Height | Usage |
|-------|------|--------|-------------|-------|
| H1 | 36px / 2.25rem | 700 | 1.2 | Page titles |
| H2 | 30px / 1.875rem | 700 | 1.3 | Section headers |
| H3 | 24px / 1.5rem | 600 | 1.4 | Card titles |
| H4 | 20px / 1.25rem | 600 | 1.4 | Subsection headers |
| Body | 16px / 1rem | 400 | 1.6 | Paragraphs |
| Body Small | 14px / 0.875rem | 400 | 1.5 | Secondary text |
| Caption | 12px / 0.75rem | 500 | 1.4 | Labels, metadata |

---

## Component Library

### Buttons

#### Primary Button
```
Background: emerald-500
Text: white
Padding: 12px 24px
Border-radius: 8px
Hover: emerald-400
Active: emerald-600
```

#### Secondary Button
```
Background: transparent
Border: 1px solid slate-300
Text: slate-700
Hover: slate-100
```

### Cards

#### Comparison Card
```
Background: white
Border: 1px solid slate-200
Border-radius: 12px
Padding: 24px
Shadow: 0 1px 3px rgba(0,0,0,0.1)
Hover: shadow-md + border-emerald-300
```

### Tables

#### Comparison Table
```
Header: slate-100 background
Row hover: slate-50
Border: 1px solid slate-200
Cell padding: 12px 16px
```

---

## Layout System

### Spacing Scale
| Token | Value |
|-------|-------|
| xs | 4px |
| sm | 8px |
| md | 16px |
| lg | 24px |
| xl | 32px |
| 2xl | 48px |
| 3xl | 64px |

### Breakpoints
| Name | Width |
|------|-------|
| sm | 640px |
| md | 768px |
| lg | 1024px |
| xl | 1280px |

### Container
```
Max-width: 1280px
Padding: 0 16px (mobile) / 0 24px (desktop)
```

---

## Motion Design

### Transitions
| Property | Duration | Easing |
|----------|----------|--------|
| Hover | 150ms | ease-out |
| Focus | 100ms | ease-in-out |
| Page transitions | 200ms | cubic-bezier(0.4, 0, 0.2, 1) |
| Complex animations | 300ms | cubic-bezier(0.4, 0, 0.2, 1) |

### Animation Principles
- Use motion to guide attention, not distract
- All animations respect `prefers-reduced-motion`
- Loading states show progress, not just activity

---

## Patterns

### Hierarchy Pattern
1. **Primary action**: Emerald button, highest contrast
2. **Secondary action**: Ghost or outlined button
3. **Tertiary action**: Text link with hover state

### Information Architecture
- Most important info at top (inverted pyramid)
- Progressive disclosure for complex data
- White space to separate sections

### Empty States
- Icon + heading + description + CTA
- Never show "No data" without context
- Use illustrations sparingly

### Error States
- Inline validation preferred
- Clear error messages with resolution steps
- Red color + icon for visibility

---

## Accessibility

### Requirements
- WCAG 2.1 AA minimum
- Color contrast: 4.5:1 for text
- Focus indicators: 2px solid emerald-500
- Touch targets: minimum 44x44px

### Implementation
- Semantic HTML (nav, main, article, footer)
- ARIA labels where needed
- Keyboard navigation support
- Screen reader tested

---

## Usage Examples

### Hero Section
```tsx
<section className="bg-slate-900 text-white py-20">
  <div className="max-w-5xl mx-auto px-4">
    <p className="text-emerald-400 font-semibold text-sm uppercase tracking-wide mb-4">
      Eyebrow text
    </p>
    <h1 className="text-4xl md:text-5xl font-bold mb-6">
      Headline here
    </h1>
    <p className="text-xl text-slate-300 max-w-2xl">
      Description text
    </p>
  </div>
</section>
```

### Comparison Card
```tsx
<div className="border border-slate-200 rounded-xl p-6 bg-white 
                hover:shadow-md hover:border-emerald-300 transition-all">
  <h3 className="text-xl font-semibold text-slate-900 mb-2">
    Product Name
  </h3>
  <p className="text-slate-600 mb-4">
    Description
  </p>
  <button className="w-full bg-emerald-500 text-white py-3 rounded-lg 
                     font-medium hover:bg-emerald-400 transition-colors">
    CTA Text
  </button>
</div>
```
