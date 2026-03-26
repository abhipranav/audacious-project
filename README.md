# Answer Engine

A programmatic "Answer Engine" that generates and serves high-intent comparison pages at scale. Built with Next.js, TypeScript, and Tailwind CSS.

## What It Does

- **Keyword → Page Generator**: Convert keywords into structured comparison data
- **Dynamic Page Rendering**: SEO-friendly, AI-readable pages with meta tags, schema markup
- **Comparison Tables**: Side-by-side feature comparisons
- **Internal Linking**: Auto-linking between related pages
- **Monetization Ready**: Affiliate link placeholders, ad slots, CTA buttons
- **Fully Automated**: Add 100s of pages by just adding JSON files

## Quick Start

```bash
# Install dependencies
npm install

# Generate comparison data
npm run generate

# Run development server
npm run dev

# Build for production
npm run build
```

## Documentation

- [DESIGN.md](./DESIGN.md) — Design system, colors, typography
- [CLAUDE.md](./CLAUDE.md) — Development notes, gstack configuration
- [CHANGELOG.md](./CHANGELOG.md) — Version history
- [ANSWER_ENGINE.md](./ANSWER_ENGINE.md) — Full feature documentation

## Tech Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS 4
- Static Site Generation (SSG)

## Deployment

Configured for Vercel. See [CLAUDE.md](./CLAUDE.md) for deploy configuration.

## License

MIT
