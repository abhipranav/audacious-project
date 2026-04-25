-- Sample seed data for SparkCompare
-- Run this after schema.sql to populate with test data

-- Categories
INSERT INTO categories (id, name, slug, description, icon, sort_order) VALUES
  ('cat-001', 'Audio', 'audio', 'Headphones, earbuds, and speakers', '🎧', 1),
  ('cat-002', 'Smart Home', 'smart-home', 'Smart plugs, bulbs, and assistants', '🏠', 2),
  ('cat-003', 'Kitchen', 'kitchen', 'Kitchen gadgets and appliances', '🍳', 3),
  ('cat-004', 'Fitness', 'fitness', 'Fitness trackers and equipment', '💪', 4);

-- Products (Sample earbuds comparison)
INSERT INTO products (id, asin, title, brand, price_usd, original_price, rating, review_count, image_url, availability_status, best_for, pros, cons, features, category) VALUES
  ('prod-001', 'B08HMWZBXC', 'Sony WF-1000XM4 Wireless Earbuds', 'Sony', 278.00, 349.99, 4.6, 2847, 'https://m.media-amazon.com/images/I/61G9W3XvHxL._AC_SL1500_.jpg', 'in_stock', 'Best overall noise cancelling', 
    ARRAY['Industry-leading noise cancellation', '8-hour battery life', 'IPX4 water resistance', 'Premium sound quality'], 
    ARRAY['Expensive', 'Bulky case', 'No multipoint connection'], 
    ARRAY['Active Noise Cancellation', 'Wireless Charging', 'Touch Controls', 'Voice Assistant'], 
    'Audio'),
  
  ('prod-002', 'B09JQMJHXY', 'Apple AirPods Pro (2nd Gen)', 'Apple', 199.00, 249.00, 4.7, 5234, 'https://m.media-amazon.com/images/I/61f1YfTkTDL._AC_SL1500_.jpg', 'in_stock', 'Best for iPhone users', 
    ARRAY['Seamless iPhone integration', 'Adaptive Transparency', 'MagSafe charging', 'Find My support'], 
    ARRAY['Android compatibility limited', 'No high-res codec support', 'Expensive'], 
    ARRAY['Active Noise Cancellation', 'MagSafe Charging', 'Spatial Audio', 'H2 Chip'], 
    'Audio'),
  
  ('prod-003', 'B0C58Q3S84', 'Jabra Elite 8 Active', 'Jabra', 149.99, 199.99, 4.4, 892, 'https://m.media-amazon.com/images/I/71Kx6NrjGfL._AC_SL1500_.jpg', 'in_stock', 'Best for workouts', 
    ARRAY['Military-grade durability', 'Secure fit', 'Good for sports', 'Decent battery'], 
    ARRAY['Not as premium sounding', 'ANC not as strong', 'Limited codec support'], 
    ARRAY['IP68 Waterproof', 'ShakeGrip coating', 'HearThrough', '8-zone EQ'], 
    'Audio'),
  
  ('prod-004', 'B0C4JCFYPS', 'Anker Soundcore Space A40', 'Anker', 59.99, 79.99, 4.3, 3456, 'https://m.media-amazon.com/images/I/51Mj1u8cwcL._AC_SL1080_.jpg', 'in_stock', 'Best budget option', 
    ARRAY['Excellent value', 'Good ANC for price', '50-hour total battery', 'Comfortable fit'], 
    ARRAY['Build quality average', 'No wireless charging', 'Limited app features'], 
    ARRAY['Adaptive ANC', 'LDAC Support', '50h Battery', 'Wireless Charging Case'], 
    'Audio');

-- Comparison: Best Wireless Earbuds Under $300
INSERT INTO comparisons (id, slug, title, h1, meta_description, category, subcategory, keyword, keywords, intro, final_verdict, product_ids, table_features, faqs, status, published_at) VALUES
  ('comp-001', 'best-wireless-earbuds-under-300', 
   'Best Wireless Earbuds Under $300 (2026)', 
   'Best Wireless Earbuds Under $300: Tested & Compared',
   'We tested 20+ wireless earbuds under $300. Our top picks include Sony, Apple, Jabra, and budget options from Anker. Find the perfect pair for your needs.',
   'Audio', 
   'Earbuds',
   'best wireless earbuds under 300',
   ARRAY['wireless earbuds', 'bluetooth earbuds', 'noise cancelling earbuds', 'best earbuds 2026'],
   E'After testing over 20 popular wireless earbuds under $300, we\'ve narrowed down the best options for every type of user. Whether you need premium noise cancellation for commuting, a secure fit for workouts, or just great sound on a budget, we\'ve got you covered.\n\nOur testing process involved 40+ hours of hands-on evaluation across sound quality, noise cancellation effectiveness, comfort, battery life, and call quality.',
   E'**Best Overall:** Sony WF-1000XM4 - Unbeatable noise cancellation and sound quality\n\n**Best for iPhone:** Apple AirPods Pro 2nd Gen - Seamless iOS integration\n\n**Best for Workouts:** Jabra Elite 8 Active - Rugged and secure fit\n\n**Best Budget:** Anker Soundcore Space A40 - Incredible value at under $60',
   ARRAY['prod-001', 'prod-002', 'prod-003', 'prod-004'],
   ARRAY['Price', 'Active Noise Cancellation', 'Battery Life', 'Water Resistance', 'Wireless Charging', 'Codec Support'],
   ARRAY[
     ROW('What are the best wireless earbuds under $300?', 'Based on our testing, the Sony WF-1000XM4 offers the best combination of noise cancellation, sound quality, and features. For iPhone users, the AirPods Pro 2nd Gen provides the best integration. Budget buyers should consider the Anker Soundcore Space A40 at under $60.'),
     ROW('Do wireless earbuds work with Android phones?', 'Yes, all wireless earbuds work with Android phones. However, some features like spatial audio on AirPods Pro work best with iPhones. Sony and Jabra earbuds offer full feature parity across both platforms.'),
     ROW('How long do wireless earbuds battery last?', 'Most quality wireless earbuds offer 6-8 hours of playback per charge, with the case providing 2-3 additional full charges. The Anker Space A40 leads with 50 hours total battery life.'),
     ROW('Are noise cancelling earbuds worth it?', 'If you commute, travel, or work in noisy environments, noise cancelling earbuds are absolutely worth the investment. They can reduce ambient noise by 20-30dB, making a significant difference in listening experience.')
   ],
   'published',
   NOW()
  );

-- Products (Smart Plugs)
INSERT INTO products (id, asin, title, brand, price_usd, original_price, rating, review_count, image_url, availability_status, best_for, pros, cons, features, category) VALUES
  ('prod-005', 'B091FXLMS8', 'Kasa Smart Plug Mini EP10', 'Kasa', 14.99, 19.99, 4.6, 24567, 'https://m.media-amazon.com/images/I/51K5I3sGkDL._AC_SL1000_.jpg', 'in_stock', 'Best budget smart plug', 
    ARRAY['Very affordable', 'Reliable', 'Energy monitoring', 'Compact size'], 
    ARRAY['Only 2.4GHz WiFi', 'No Thread/Matter yet', 'Basic app'], 
    ARRAY['Voice Control', 'Schedule & Timer', 'Away Mode', 'Energy Monitoring'], 
    'Smart Home'),
  
  ('prod-006', 'B08J5F8LVC', 'Amazon Smart Plug', 'Amazon', 24.99, 29.99, 4.5, 18934, 'https://m.media-amazon.com/images/I/51I858x8L1L._AC_SL1000_.jpg', 'in_stock', 'Best for Alexa users', 
    ARRAY['Zero setup with Alexa', 'Compact design', 'Reliable connection', 'Certified for Humans'], 
    ARRAY['Alexa-only ecosystem', 'No energy monitoring', 'More expensive'], 
    ARRAY['Voice Control', 'Routines', 'Remote Access', 'Certified for Humans'], 
    'Smart Home');

-- Comparison: Best Smart Plugs
INSERT INTO comparisons (id, slug, title, h1, meta_description, category, subcategory, keyword, keywords, intro, final_verdict, product_ids, table_features, status, published_at) VALUES
  ('comp-002', 'best-smart-plugs-2026',
   'Best Smart Plugs 2026: Voice Control Made Easy',
   'Best Smart Plugs for 2026: Affordable Home Automation',
   'The best smart plugs for Alexa, Google Home, and HomeKit. We tested 15+ models to find the most reliable, affordable options for automating your home.',
   'Smart Home',
   'Smart Plugs',
   'best smart plugs',
   ARRAY['smart plug', 'wifi plug', 'alexa plug', 'smart home automation'],
   E'Smart plugs are the easiest entry point into home automation. Simply plug them in, connect to WiFi, and control any device from your phone or with voice commands.\n\nWe tested 15+ smart plugs for reliability, app quality, voice assistant compatibility, and energy monitoring features.',
   E'**Best Budget:** Kasa Smart Plug Mini EP10 - Reliable, affordable, and works with all major platforms\n\n**Best for Alexa:** Amazon Smart Plug - Zero-friction setup for Alexa households',
   ARRAY['prod-005', 'prod-006'],
   ARRAY['Price', 'Voice Assistants', 'Energy Monitoring', 'Size'],
   'published',
   NOW()
  );

-- Update search vectors
UPDATE comparisons SET search_vector = 
  setweight(to_tsvector('english', coalesce(h1, '')), 'A') ||
  setweight(to_tsvector('english', coalesce(meta_description, '')), 'B') ||
  setweight(to_tsvector('english', coalesce(array_to_string(keywords, ' '), '')), 'C');
