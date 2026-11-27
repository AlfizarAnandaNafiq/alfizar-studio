-- ============================================================================
-- INSERT LANGSUNG SERVICES & PACKAGES (STANDALONE QUERY)
-- ============================================================================

-- 1. Web Development
INSERT INTO public.services (
  category_id, title, slug, short_description, description, 
  starting_price, estimated_days, deliverables, features, is_featured, is_active, sort_order
) 
SELECT 
  id,
  'Custom Website & Web Application',
  'custom-website-web-application',
  'Pengembangan website enterprise, landing page konversi tinggi, dan aplikasi web modern berbasis React & Next.js.',
  'Layanan lengkap pembuatan website yang cepat, responsif, SEO-friendly, dan mudah dikelola. Dibangun dengan standar kode bersih, arsitektur skalabel, dan keamanan tinggi.',
  5000000,
  14,
  ARRAY['Source Code Lengkap', 'Akses Hosting & Domain 1 Tahun', 'Dokumentasi Sistem', 'Garansi Bug Free 30 Hari'],
  ARRAY['Mobile & Desktop Responsive', 'SEO Optimization & Core Web Vitals', 'CMS / Admin Dashboard Terintegrasi', 'Integrasi Analytics & WhatsApp'],
  TRUE,
  TRUE,
  1
FROM public.categories WHERE slug = 'web-app-development'
ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title;

-- Packages for Web Development
INSERT INTO public.packages (service_id, name, description, price, delivery_days, revisions, features, is_popular, is_active, sort_order)
SELECT id, 'Starter Landing Page', 'Cocok untuk peluncuran produk atau promosi brand tunggal.', 5000000, 7, 2, ARRAY['1 Halaman Konversi Tinggi', 'Responsive Mobile & Tablet', 'Formulir Kontak / WA', 'Garansi 14 Hari'], FALSE, TRUE, 1
FROM public.services WHERE slug = 'custom-website-web-application'
ON CONFLICT DO NOTHING;

INSERT INTO public.packages (service_id, name, description, price, delivery_days, revisions, features, is_popular, is_active, sort_order)
SELECT id, 'Business Website', 'Website profil perusahaan lengkap dengan halaman produk & artikel.', 9500000, 14, 4, ARRAY['Hingga 7 Halaman Dinamis', 'CMS Admin Panel', 'Optimasi SEO On-Page', 'Garansi 30 Hari'], TRUE, TRUE, 2
FROM public.services WHERE slug = 'custom-website-web-application'
ON CONFLICT DO NOTHING;

INSERT INTO public.packages (service_id, name, description, price, delivery_days, revisions, features, is_popular, is_active, sort_order)
SELECT id, 'Custom Web Application', 'Aplikasi web interaktif dengan sistem autentikasi, database, & payment gateway.', 18000000, 30, 99, ARRAY['Arsitektur Full-Stack', 'Supabase / PostgreSQL Database', 'Dashboard Multi-Role', 'Dukungan Prioritas 60 Hari'], FALSE, TRUE, 3
FROM public.services WHERE slug = 'custom-website-web-application'
ON CONFLICT DO NOTHING;


-- 2. Brand Identity
INSERT INTO public.services (
  category_id, title, slug, short_description, description, 
  starting_price, estimated_days, deliverables, features, is_featured, is_active, sort_order
)
SELECT 
  id,
  'Visual Brand Identity & Guidelines',
  'visual-brand-identity-guidelines',
  'Desain identitas brand komprehensif mulai dari logo, color palette, tipografi, hingga brand guideline book.',
  'Kami membantu brand Anda tampil unik, profesional, dan mudah diingat oleh target pasar dengan filosofi desain yang kuat dan relevan dengan industri bisnis Anda.',
  3500000,
  10,
  ARRAY['File Master Vektor (AI, EPS, SVG, PDF)', 'Brand Guidelines Book (PDF)', 'Asset Media Sosial', 'Kartu Nama & Stationery Template'],
  ARRAY['3 Konsep Logo Unik', 'Riset Kompetitor & Moodboard', 'Filosofi & Aturan Penggunaan Logo', 'Hak Cipta Kepemilikan Penuh'],
  TRUE,
  TRUE,
  2
FROM public.categories WHERE slug = 'brand-identity-design'
ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title;

-- Packages for Brand Identity
INSERT INTO public.packages (service_id, name, description, price, delivery_days, revisions, features, is_popular, is_active, sort_order)
SELECT id, 'Essential Identity', 'Identitas logo esensial untuk bisnis baru atau rebranding ringan.', 3500000, 7, 3, ARRAY['2 Pilihan Konsep Logo', 'Color Palette & Typography Guideline', 'File Master Vektor & PNG Transparan'], FALSE, TRUE, 1
FROM public.services WHERE slug = 'visual-brand-identity-guidelines'
ON CONFLICT DO NOTHING;

INSERT INTO public.packages (service_id, name, description, price, delivery_days, revisions, features, is_popular, is_active, sort_order)
SELECT id, 'Comprehensive Branding', 'Paket identitas visual lengkap dengan panduan brand standar industri.', 6500000, 14, 5, ARRAY['3 Pilihan Konsep Logo', 'Brand Guideline Book 25+ Halaman', 'Social Media Kit Template', 'Stationery Kit'], TRUE, TRUE, 2
FROM public.services WHERE slug = 'visual-brand-identity-guidelines'
ON CONFLICT DO NOTHING;


-- 3. UI/UX Product Design
INSERT INTO public.services (
  category_id, title, slug, short_description, description, 
  starting_price, estimated_days, deliverables, features, is_featured, is_active, sort_order
)
SELECT 
  id,
  'UI/UX Design & Design System',
  'ui-ux-design-design-system',
  'Perancangan antarmuka aplikasi web dan mobile yang intuitif, estetis, dan teruji berdasarkan riset pengguna.',
  'Fokus pada user journey, aksesibilitas, dan konversi tinggi. Dikerjakan di Figma lengkap dengan auto-layout, interaksi prototype, dan komponen yang siap diterjemahkan ke kode frontend.',
  4500000,
  12,
  ARRAY['File Figma Terstruktur', 'Interactive Clickable Prototype', 'Design System & Component Library', 'User Flow & Wireframe'],
  ARRAY['User Experience Research', 'Atomic Design System Components', 'Developer Handoff Ready', 'Responsif Desktop & Mobile'],
  TRUE,
  TRUE,
  3
FROM public.categories WHERE slug = 'ui-ux-product-design'
ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title;

-- Packages for UI/UX
INSERT INTO public.packages (service_id, name, description, price, delivery_days, revisions, features, is_popular, is_active, sort_order)
SELECT id, 'MVP Product Design', 'Desain 5-10 screen esensial untuk validasi produk startup atau fitur baru.', 4500000, 10, 3, ARRAY['Hingga 10 Layar Aplikasi', 'Figma Clickable Prototype', 'Component Style Guide'], FALSE, TRUE, 1
FROM public.services WHERE slug = 'ui-ux-design-design-system'
ON CONFLICT DO NOTHING;

INSERT INTO public.packages (service_id, name, description, price, delivery_days, revisions, features, is_popular, is_active, sort_order)
SELECT id, 'Full Design System & App', 'Desain menyeluruh hingga 25+ screen lengkap dengan design system terintegrasi.', 8500000, 20, 5, ARRAY['25+ Layar Responsive', 'Design System Lengkap (Tokens & Variants)', 'User Testing Session', 'Handoff Dokumentasi Dev'], TRUE, TRUE, 2
FROM public.services WHERE slug = 'ui-ux-design-design-system'
ON CONFLICT DO NOTHING;


-- 4. Creative Production
INSERT INTO public.services (
  category_id, title, slug, short_description, description, 
  starting_price, estimated_days, deliverables, features, is_featured, is_active, sort_order
)
SELECT 
  id,
  'Motion Graphics & Commercial Video',
  'motion-graphics-commercial-video',
  'Animasi video promosi 2D/3D, bumper logo, dan konten iklan visual dinamis yang memikat perhatian audiens.',
  'Visual dinamis untuk meningkatkan engagement kampanye marketing, presentasi produk, maupun branding digital perusahaan Anda.',
  4000000,
  8,
  ARRAY['File Video Full HD / 4K (MP4, ProRes)', 'Versi Rasio 16:9, 9:16 (Reels/TikTok)', 'Sound Design & Voice Over Berlisensi'],
  ARRAY['Storyboard & Scriptwriting', 'Karakter & Ilustrasi Kustom', 'Sound Effects & Background Music', '2x Sesi Revisi Mayor'],
  FALSE,
  TRUE,
  4
FROM public.categories WHERE slug = 'creative-production'
ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title;

-- Packages for Motion Graphics
INSERT INTO public.packages (service_id, name, description, price, delivery_days, revisions, features, is_popular, is_active, sort_order)
SELECT id, 'Logo Stinger & Social Teaser', 'Animasi bumper logo 5-10 detik dan teaser media sosial.', 4000000, 5, 2, ARRAY['Durasi hingga 15 detik', 'Format Vertikal & Horizontal', 'Audio Effects'], FALSE, TRUE, 1
FROM public.services WHERE slug = 'motion-graphics-commercial-video'
ON CONFLICT DO NOTHING;

INSERT INTO public.packages (service_id, name, description, price, delivery_days, revisions, features, is_popular, is_active, sort_order)
SELECT id, 'Explainer Video 60s', 'Video animasi edukasi produk atau promosi 60 detik lengkap.', 7500000, 14, 4, ARRAY['Durasi hingga 60 detik', 'Naskah & Voiceover Indonesia/English', 'Karakter Animasi Kustom'], TRUE, TRUE, 2
FROM public.services WHERE slug = 'motion-graphics-commercial-video'
ON CONFLICT DO NOTHING;
