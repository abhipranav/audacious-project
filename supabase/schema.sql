-- SparkCompare Database Schema
-- Supabase PostgreSQL

-- Products table (Amazon + other merchants)
create table products (
    id uuid primary key default gen_random_uuid(),
    asin text unique, -- Amazon ASIN (null for non-Amazon products)
    title text not null,
    brand text,
    price_usd decimal(10,2),
    original_price decimal(10,2),
    image_url text,
    gallery_images text[],
    category text not null,
    rating decimal(2,1) check (rating >= 0 and rating <= 5),
    review_count integer default 0,
    description text,
    features text[],
    specs jsonb, -- Flexible specs storage
    pros text[],
    cons text[],
    best_for text,
    availability_status text default 'in_stock', -- in_stock, out_of_stock, discontinued
    merchant text default 'amazon', -- amazon, shareasale, direct
    affiliate_url text,
    last_updated timestamp with time zone default now(),
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);

-- Comparisons table (main content)
create table comparisons (
    id uuid primary key default gen_random_uuid(),
    slug text unique not null, -- URL slug: best-wireless-earbuds-under-50-2026
    title text not null, -- Meta title
    h1 text not null, -- Page H1
    meta_description text,
    category text not null,
    subcategory text,
    keywords text[], -- SEO keywords
    intro text, -- Intro paragraph
    final_verdict text,
    product_ids uuid[] not null, -- Array of product IDs (3-5 products)
    table_features text[], -- Features to show in comparison table
    faqs jsonb, -- Array of {q, a} objects
    related_comparison_ids uuid[],
    status text default 'draft', -- draft, published, archived
    published_at timestamp with time zone,
    last_updated timestamp with time zone default now(),
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now(),
    
    -- SEO fields
    canonical_url text,
    og_image_url text,
    schema_markup jsonb
);

-- Clicks table (affiliate tracking)
create table clicks (
    id uuid primary key default gen_random_uuid(),
    comparison_id uuid references comparisons(id) on delete set null,
    product_id uuid references products(id) on delete set null,
    network text not null, -- amazon, shareasale, direct
    click_id text unique not null, -- Unique click identifier
    ip_address text,
    country text,
    user_agent text,
    referrer text,
    position text, -- card, table, cta, sidebar, sticky
    revenue decimal(10,2), -- If conversion tracked
    converted boolean default false,
    converted_at timestamp with time zone,
    timestamp timestamp with time zone default now()
);

-- Categories table
create table categories (
    id uuid primary key default gen_random_uuid(),
    slug text unique not null,
    name text not null,
    description text,
    icon text,
    parent_id uuid references categories(id),
    sort_order integer default 0,
    created_at timestamp with time zone default now()
);

-- Price history (for tracking changes)
create table price_history (
    id uuid primary key default gen_random_uuid(),
    product_id uuid references products(id) on delete cascade,
    price_usd decimal(10,2) not null,
    recorded_at timestamp with time zone default now()
);

-- Indexes for performance
create index idx_products_asin on products(asin);
create index idx_products_category on products(category);
create index idx_products_merchant on products(merchant);
create index idx_products_availability on products(availability_status);
create index idx_comparisons_slug on comparisons(slug);
create index idx_comparisons_status on comparisons(status);
create index idx_comparisons_category on comparisons(category);
create index idx_clicks_comparison on clicks(comparison_id);
create index idx_clicks_product on clicks(product_id);
create index idx_clicks_timestamp on clicks(timestamp);
create index idx_clicks_network on clicks(network);

-- Update timestamp triggers
create or replace function update_updated_at_column()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language plpgsql;

create trigger update_products_updated_at before update on products
    for each row execute function update_updated_at_column();

create trigger update_comparisons_updated_at before update on comparisons
    for each row execute function update_updated_at_column();

-- Row Level Security (RLS) policies
alter table products enable row level security;
alter table comparisons enable row level security;
alter table clicks enable row level security;
alter table categories enable row level security;

-- Public read access for published data
create policy "Public can view published comparisons"
    on comparisons for select
    using (status = 'published');

create policy "Public can view products"
    on products for select
    using (true);

create policy "Public can view categories"
    on categories for select
    using (true);

-- Only service role can write (admin operations via API)
create policy "Service role can manage all"
    on products for all
    using (auth.role() = 'service_role');

create policy "Service role can manage all"
    on comparisons for all
    using (auth.role() = 'service_role');

create policy "Service role can manage all"
    on clicks for all
    using (auth.role() = 'service_role');

-- Click tracking (anonymous insert)
create policy "Allow anonymous click insert"
    on clicks for insert
    with check (true);
