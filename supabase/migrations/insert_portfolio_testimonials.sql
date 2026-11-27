-- ============================================================================
-- ALFIZAR STUDIO - SEED PORTFOLIO, TESTIMONIALS & PROMO (STANDALONE)
-- ============================================================================

-- 1. Portfolio Items
INSERT INTO public.portfolio (category_id, title, slug, client_name, summary, description, tags, is_featured, is_published, sort_order)
SELECT 
  id, 
  'FinTech Platform Redesign', 
  'fintech-platform-redesign', 
  'Aura Pay', 
  'Modernisasi platform keuangan digital dengan interface responsif dan performa tinggi.', 
  'Membangun ulang dashboard web dan landing page untuk fintech company terkemuka, menghasilkan peningkatan retensi pengguna sebesar 38%.', 
  ARRAY['React', 'TypeScript', 'Tailwind', 'PostgreSQL'], 
  TRUE,
  TRUE, 
  1
FROM public.categories WHERE slug = 'web-app-development'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.portfolio (category_id, title, slug, client_name, summary, description, tags, is_featured, is_published, sort_order)
SELECT 
  id, 
  'Artisan Coffee Roasters Branding', 
  'artisan-coffee-roasters-branding', 
  'Nirvana Coffee', 
  'Identitas brand visual premium dan kemasan ramah lingkungan untuk jaringan roastery artisan.', 
  'Perancangan identitas visual lengkap dari logo, typography guideline, hingga kemasan kopi ramah lingkungan.', 
  ARRAY['Branding', 'Packaging', 'Visual Identity', 'Print'], 
  TRUE,
  TRUE, 
  2
FROM public.categories WHERE slug = 'brand-identity-design'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.portfolio (category_id, title, slug, client_name, summary, description, tags, is_featured, is_published, sort_order)
SELECT 
  id, 
  'SaaS Logistics Dashboard', 
  'saas-logistics-dashboard', 
  'LogiXpress Asia', 
  'Sistem pelacakan armada dan pengiriman real-time berstandar enterprise.', 
  'Desain arsitektur informasi dan interface untuk memantau 10.000+ pergerakan armada secara real-time dengan latency rendah.', 
  ARRAY['Figma', 'Design System', 'User Flow', 'Analytics'], 
  TRUE,
  TRUE, 
  3
FROM public.categories WHERE slug = 'ui-ux-product-design'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.portfolio (category_id, title, slug, client_name, summary, description, tags, is_featured, is_published, sort_order)
SELECT 
  id, 
  '3D Product Launch Video Reel', 
  '3d-product-launch-video-reel', 
  'Nova Audio', 
  'Video animasi komersial 3D untuk peluncuran headphone nirkabel premium generasi terbaru.', 
  'Produksi video komersial dengan visual rendering dinamis, sound design imersif, dan optimasi format media sosial.', 
  ARRAY['3D Animation', 'Motion Graphics', 'Sound Design'], 
  TRUE,
  TRUE, 
  4
FROM public.categories WHERE slug = 'creative-production'
ON CONFLICT (slug) DO NOTHING;


-- 2. Testimonials
INSERT INTO public.testimonials (client_name, client_role, client_company, content, rating, is_featured, is_published, sort_order)
VALUES
  ('Rizky Ramadhan', 'Chief Technology Officer', 'Aura Pay', 'Alfizar Studio luar biasa cepat dan presisi. Website kami selesai tepat waktu dengan performa PageSpeed 98/100 dan konversi langsung naik signifikan.', 5, TRUE, TRUE, 1),
  ('Amanda Putri', 'Marketing Director', 'Nirvana Coffee', 'Hasil identitas brand yang dirancang sangat berkelas dan mewakili nilai produk kami secara sempurna. Klien-klien kami sering memuji desain kemasan kami!', 5, TRUE, TRUE, 2),
  ('David Kusuma', 'VP of Operations', 'LogiXpress Asia', 'Dashboard yang didesain tim Alfizar Studio sangat intuitif. Tim operasional kami yang tadinya butuh waktu lama kini bekerja 2x lebih efisien.', 5, TRUE, TRUE, 3);


-- 3. Promo Code
INSERT INTO public.promotions (code, name, discount_type, discount_value, min_order_amount, is_active)
VALUES
  ('ALFIZARFIRST', 'Promo Pelanggan Baru 10%', 'percentage', 10, 3000000, TRUE),
  ('CREATIVE500', 'Potongan Rp 500.000', 'fixed_amount', 500000, 5000000, TRUE)
ON CONFLICT (code) DO NOTHING;
