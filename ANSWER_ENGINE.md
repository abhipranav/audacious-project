# Answer Engine

A programmatic "Answer Engine" that generates and serves high-intent comparison pages at scale. Built with Next.js, TypeScript, and Tailwind CSS.

## Features

- **Keyword → Page Generator**: Convert keywords into structured comparison data
- **Dynamic Page Rendering**: SEO-friendly, AI-readable pages with meta tags, schema markup
- **Comparison Tables**: Side-by-side feature comparisons
- **Internal Linking**: Auto-linking between related pages
- **Monetization Ready**: Affiliate link placeholders, ad slots, CTA buttons
- **Fully Automated**: Add 100s of pages by just adding JSON files

## Tech Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS 4
- Static Site Generation (SSG)
- File-based JSON data

## Quick Start

```bash
# Install dependencies
npm install

# Generate comparison data
npm run generate

# Run development server
npm run dev

# Open http://localhost:3000
```

## Generating Pages

### Generate all sample pages
```bash
npm run generate
```

### Generate a single page
```bash
npx tsx scripts/build.ts --keyword "best CRM software"
```

### Generate from a file
Create `keywords.txt`:
```
best project management software
email marketing tools
website builders
```

Then run:
```bash
npx tsx scripts/build.ts --from-file keywords.txt
```

## Project Structure

```
/app              # Next.js pages
  [slug]/         # Dynamic comparison pages
  page.tsx        # Homepage
  sitemap.ts      # Auto-generated sitemap
  robots.ts       # Robots.txt
/components       # React components
  ComparisonTable.tsx
  ItemCard.tsx
  FAQSection.tsx
  RelatedPages.tsx
  AdSlot.tsx
/data             # Generated JSON files
/scripts          # Page generation scripts
/types            # TypeScript types
/utils            # Data utilities
```

## Data Format

Each comparison page is a JSON file in `/data`:

```json
{
  "keyword": "CRM software",
  "slug": "crm-software",
  "intent": "commercial",
  "title": "Best CRM Software in 2024",
  "meta_description": "...",
  "intro": "...",
  "items": [
    {
      "name": "Premium Option",
      "description": "...",
      "pricing": "From $99/month",
      "pros": [...],
      "cons": [...],
      "best_for": "...",
      "affiliate_link": "...",
      "rating": 4.8
    }
  ],
  "comparison_table": [...],
  "faqs": [...],
  "final_verdict": "...",
  "related_keywords": [...]
}
```

## Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

Or connect your GitHub repo to Vercel for auto-deploys.

### Static Export

```bash
# Configure next.config.ts for static export
# Then build
npm run build

# Output in /dist
```

## Customization

### Update Site Branding
Edit `app/page.tsx`:
- Change "Answer Engine" to your brand name
- Update colors in Tailwind classes

### Add Real Affiliate Links
Edit `scripts/generator.ts`:
- Replace placeholder affiliate links with real ones
- Add your own product data

### Customize Design
- Modify `tailwind.config.ts` for colors/fonts
- Edit components in `/components`

## SEO Features

- ✅ Dynamic meta titles & descriptions
- ✅ Open Graph tags
- ✅ Structured data (Schema.org)
- ✅ Auto-generated sitemap.xml
- ✅ robots.txt
- ✅ Semantic HTML with proper headings

## Monetization

- Affiliate links in each product card
- Ad slot placeholders (top, middle, bottom)
- CTA buttons
- Add your own ad code in `components/AdSlot.tsx`

## Adding New Keywords

1. Add to `scripts/build.ts` sample keywords array, OR
2. Create a `keywords.txt` file and run `npx tsx scripts/build.ts --from-file keywords.txt`

## License

MIT
