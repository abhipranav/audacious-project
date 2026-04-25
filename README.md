# SparkCompare

An SEO-first affiliate product comparison platform. Built for US buyers searching "best X under $Y 2026". Monetized via Amazon Associates and ShareASale.

## What It Does

- **Product Comparison Engine**: Side-by-side product comparisons with real reviews
- **Admin Dashboard**: Create comparison pages from keywords + ASINs
- **Affiliate Monetization**: Amazon US + ShareASale link integration with click tracking
- **SEO-First**: JSON-LD schema, optimized meta tags, sitemap generation
- **Caching**: Redis caching for price data and comparison pages
- **Analytics**: Click tracking and conversion attribution

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Create a `.env.local` file (see required variables below)

### 3. Set Up Supabase

1. Create a free Supabase project at https://supabase.com
2. Run the schema from `/supabase/schema.sql`
3. (Optional) Run seed data from `/supabase/seed.sql`

### 4. Configure Vercel KV (Redis)

1. Add Vercel KV to your project
2. Copy the connection strings to your env vars

### 5. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000/admin` to create your first comparison.

## Required Environment Variables

| Variable | Description | Where to Get |
|----------|-------------|--------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | Supabase Dashboard → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key for admin operations | Supabase Dashboard → Settings → API (service_role key) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key | Supabase Dashboard → Settings → API (anon public key) |
| `UPSTASH_REDIS_REST_URL` | Vercel KV / Upstash Redis URL | Vercel Dashboard → Storage → KV Database |
| `UPSTASH_REDIS_REST_TOKEN` | Redis REST token | Vercel Dashboard → Storage → KV Database |
| `NEXT_PUBLIC_AMAZON_TAG` | Your Amazon Associates tracking ID | Amazon Associates → Tracking IDs |
| `NEXT_PUBLIC_SHAREASALE_ID` | Your ShareASale merchant ID | ShareASale Dashboard |
| `NEXT_PUBLIC_SITE_URL` | Production site URL | `https://yourdomain.com` |

## Optional Environment Variables

| Variable | Description |
|----------|-------------|
| `AMAZON_PA_API_ACCESS_KEY` | Amazon Product Advertising API access key |
| `AMAZON_PA_API_SECRET_KEY` | Amazon Product Advertising API secret key |
| `NEXT_PUBLIC_POSTHOG_KEY` | PostHog analytics key |
| `PAYONEER_ID` | Payoneer account ID for payouts |

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **Database**: Supabase PostgreSQL
- **Cache**: Upstash Redis / Vercel KV
- **Hosting**: Vercel
- **Analytics**: PostHog (optional)

## Database Schema

See `/supabase/schema.sql` for full schema including:
- `products` - Product catalog with ASINs
- `comparisons` - Comparison pages with SEO metadata
- `clicks` - Affiliate click tracking
- `categories` - Product categories
- `price_history` - Historical pricing data

## Admin Workflow

1. Go to `/admin`
2. Enter keywords (e.g., "best wireless earbuds under 300")
3. Enter ASINs of products to compare (comma-separated)
4. Click "Fetch Products" to pull data
5. Preview generated content
6. Publish comparison page

## Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Environment Setup on Vercel

1. Add all required environment variables in Vercel Dashboard
2. Link your Supabase project
3. Add Vercel KV for caching

## Monetization Setup

### Amazon Associates (US)

1. Sign up at https://affiliate-program.amazon.com
2. Get your tracking ID
3. Add to `NEXT_PUBLIC_AMAZON_TAG`

### ShareASale

1. Sign up at https://shareasale.com
2. Get your merchant ID
3. Add to `NEXT_PUBLIC_SHAREASALE_ID`

### Payoneer (India Users)

1. Create Payoneer account
2. Link to Amazon Associates
3. Withdraw to Indian bank account

## License

MIT
