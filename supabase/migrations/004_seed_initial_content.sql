-- ============================================================================
-- ALFIZAR STUDIO - 004_seed_initial_content.sql
-- Default CMS website contents & application settings (editable in Admin CMS)
-- ============================================================================

INSERT INTO public.site_contents (section, content_key, title, content, metadata, is_published)
VALUES
  (
    'hero',
    'main',
    'Wujudkan Identitas Digital Kelas Enterprise untuk Brand Anda',
    'Alfizar Studio membantu perusahaan, startup, dan brand modern membangun website berperforma tinggi, desain UI/UX presisi, dan identitas visual yang mendorong konversi nyata.',
    '{"badge": "Creative Digital Agency", "primary_cta": "Mulai Booking Proyek", "secondary_cta": "Lihat Portfolio"}'::jsonb,
    TRUE
  ),
  (
    'about',
    'story',
    'Mitra Strategis Transformasi Digital & Kreatif',
    'Didirikan dengan standar engineering dan estetika desain tingkat tinggi, Alfizar Studio menggabungkan riset bisnis, arsitektur modern, serta eksekusi kreatif yang terukur. Setiap proyek dikelola secara transparan melalui sistem pelacakan pesanan real-time.',
    '{"founded_year": "2022", "mission": "Menghadirkan solusi digital kreatif yang presisi, skalabel, dan berdampak langsung pada pertumbuhan bisnis klien.", "vision": "Menjadi studio digital kreatif terpercaya di Asia Tenggara dengan standar kualitas global."}'::jsonb,
    TRUE
  ),
  (
    'settings',
    'general',
    'Alfizar Studio',
    'Creative Digital Agency — Web Development, UI/UX Design, Branding & Creative Production.',
    '{
      "studio_name": "Alfizar Studio",
      "tagline": "Precision Digital Craft for Modern Brands",
      "email": "hello@alfizarstudio.com",
      "phone": "+62 895-6160-74556",
      "whatsapp_number": "62895616074556",
      "address": "Jakarta Selatan, Indonesia",
      "working_hours": "Senin - Jumat, 09.00 - 18.00 WIB",
      "instagram_url": "https://instagram.com/alfizarstudio",
      "linkedin_url": "https://linkedin.com/company/alfizarstudio",
      "dribbble_url": "https://dribbble.com/alfizarstudio"
    }'::jsonb,
    TRUE
  ),
  (
    'settings',
    'payment_accounts',
    'Rekening Pembayaran Resmi',
    'Lakukan transfer hanya ke rekening resmi Alfizar Studio berikut dan unggah bukti pembayaran melalui dashboard pelanggan.',
    '{
      "accounts": [
        {"bank": "Bank BCA", "account_number": "1234567890", "account_holder": "PT Alfizar Studio Kreatif"},
        {"bank": "Bank Mandiri", "account_number": "0987654321", "account_holder": "PT Alfizar Studio Kreatif"}
      ],
      "payment_notes": "Verifikasi pembayaran dilakukan maksimal 1x24 jam kerja."
    }'::jsonb,
    TRUE
  )
ON CONFLICT (section, content_key) DO NOTHING;

INSERT INTO public.categories (name, slug, description, icon, sort_order, is_active)
VALUES
  ('Web & App Development', 'web-app-development', 'Pengembangan website perusahaan, SaaS, e-commerce, dan web app berperforma tinggi.', 'Code2', 1, TRUE),
  ('Brand Identity & Design', 'brand-identity-design', 'Perancangan logo, brand guideline, visual system, dan materi komunikasi brand.', 'Palette', 2, TRUE),
  ('UI/UX Product Design', 'ui-ux-product-design', 'Riset pengguna, wireframe, design system, dan prototipe interaktif siap produksi.', 'Layout', 3, TRUE),
  ('Creative Production', 'creative-production', 'Motion graphics, company profile video, dan konten kampanye digital.', 'Sparkles', 4, TRUE)
ON CONFLICT (slug) DO NOTHING;
