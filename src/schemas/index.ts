import { z } from 'zod';
import { ORDER_STATUSES, PAYMENT_STATUSES } from '@/types/database';

export const loginSchema = z.object({
  email: z.string().trim().email('Masukkan alamat email yang valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
});

export const registerSchema = z
  .object({
    full_name: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter').max(120),
    email: z.string().trim().email('Masukkan alamat email yang valid'),
    phone: z.string().trim().min(8, 'Nomor WhatsApp/HP minimal 8 digit').max(25),
    company_name: z.string().trim().max(120).optional().or(z.literal('')),
    password: z.string().min(8, 'Password minimal 8 karakter'),
    confirm_password: z.string().min(8, 'Konfirmasi password wajib diisi'),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: 'Konfirmasi password tidak cocok',
    path: ['confirm_password'],
  });

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter').max(120),
  phone: z.string().trim().max(25).optional().or(z.literal('')),
  company_name: z.string().trim().max(120).optional().or(z.literal('')),
  address: z.string().trim().max(400).optional().or(z.literal('')),
});

export const passwordChangeSchema = z
  .object({
    new_password: z.string().min(8, 'Password baru minimal 8 karakter'),
    confirm_password: z.string().min(8, 'Konfirmasi password wajib diisi'),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: 'Konfirmasi password tidak cocok',
    path: ['confirm_password'],
  });

export const bookingSchema = z.object({
  service_id: z.string().uuid('Pilih layanan terlebih dahulu'),
  package_id: z.string().uuid().optional().or(z.literal('')),
  project_title: z.string().trim().min(4, 'Judul proyek minimal 4 karakter').max(160),
  brand_name: z.string().trim().max(120).optional().or(z.literal('')),
  project_brief: z.string().trim().min(20, 'Jelaskan brief proyek minimal 20 karakter').max(5000),
  reference_links_text: z.string().trim().max(2000).optional().or(z.literal('')),
  target_deadline: z.string().optional().or(z.literal('')),
  promotion_code: z.string().trim().max(40).optional().or(z.literal('')),
  customer_notes: z.string().trim().max(1500).optional().or(z.literal('')),
});

export const paymentSubmitSchema = z.object({
  order_id: z.string().uuid('Pilih pesanan yang akan dibayar'),
  payment_method: z.string().trim().min(2, 'Pilih metode pembayaran'),
  payment_provider: z.string().trim().min(2, 'Masukkan nama bank / e-wallet'),
  reference_number: z.string().trim().min(3, 'Masukkan nomor referensi transfer'),
  notes: z.string().trim().max(500).optional().or(z.literal('')),
});

export const contactSchema = z.object({
  full_name: z.string().trim().min(2, 'Nama minimal 2 karakter'),
  email: z.string().trim().email('Email tidak valid'),
  phone: z.string().trim().min(8, 'Nomor WhatsApp minimal 8 digit'),
  company: z.string().trim().optional().or(z.literal('')),
  subject: z.string().trim().min(3, 'Subjek minimal 3 karakter'),
  message: z.string().trim().min(15, 'Pesan minimal 15 karakter'),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Nama kategori wajib diisi').max(100),
  slug: z.string().trim().min(2, 'Slug wajib diisi').max(100),
  description: z.string().trim().max(500).optional().or(z.literal('')),
  icon: z.string().trim().max(50).optional().or(z.literal('')),
  sort_order: z.coerce.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
});

export const serviceSchema = z.object({
  category_id: z.string().uuid('Kategori wajib dipilih'),
  title: z.string().trim().min(3, 'Judul layanan minimal 3 karakter').max(140),
  slug: z.string().trim().min(2, 'Slug wajib diisi').max(140),
  short_description: z.string().trim().min(10, 'Deskripsi singkat minimal 10 karakter').max(300),
  description: z.string().trim().min(20, 'Deskripsi lengkap minimal 20 karakter'),
  thumbnail_url: z.string().trim().url('URL gambar tidak valid').optional().or(z.literal('')),
  starting_price: z.coerce.number().min(0, 'Harga minimal 0'),
  estimated_days: z.coerce.number().int().min(1, 'Estimasi minimal 1 hari'),
  deliverables_text: z.string().trim().optional().or(z.literal('')),
  features_text: z.string().trim().optional().or(z.literal('')),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).default(0),
});

export const packageSchema = z.object({
  service_id: z.string().uuid('Layanan wajib dipilih'),
  name: z.string().trim().min(2, 'Nama paket wajib diisi').max(100),
  description: z.string().trim().max(500).optional().or(z.literal('')),
  price: z.coerce.number().min(0, 'Harga minimal 0'),
  delivery_days: z.coerce.number().int().min(1, 'Minimal 1 hari'),
  revisions: z.coerce.number().int().min(0, 'Minimal 0 revisi'),
  features_text: z.string().trim().optional().or(z.literal('')),
  is_popular: z.boolean().default(false),
  is_active: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).default(0),
});

export const adminOrderUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  quoted_price: z.union([z.coerce.number().min(0), z.literal('')]).optional(),
  final_price: z.coerce.number().min(0, 'Harga final minimal 0'),
  note: z.string().trim().max(500).optional().or(z.literal('')),
  admin_notes: z.string().trim().max(2000).optional().or(z.literal('')),
});

export const adminPaymentVerifySchema = z.object({
  status: z.enum(PAYMENT_STATUSES),
  admin_notes: z.string().trim().max(500).optional().or(z.literal('')),
});

export const portfolioSchema = z.object({
  title: z.string().trim().min(3, 'Judul proyek wajib diisi').max(140),
  slug: z.string().trim().min(2, 'Slug wajib diisi').max(140),
  client_name: z.string().trim().min(2, 'Nama klien wajib diisi').max(120),
  category_id: z.string().uuid().optional().or(z.literal('')),
  service_id: z.string().uuid().optional().or(z.literal('')),
  summary: z.string().trim().min(10, 'Ringkasan minimal 10 karakter').max(300),
  description: z.string().trim().optional().or(z.literal('')),
  cover_image_url: z.string().trim().url('URL gambar tidak valid').optional().or(z.literal('')),
  project_url: z.string().trim().url('URL proyek tidak valid').optional().or(z.literal('')),
  tags_text: z.string().trim().optional().or(z.literal('')),
  completed_year: z.coerce.number().int().min(2000).max(2100).optional(),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).default(0),
});

export const testimonialSchema = z.object({
  client_name: z.string().trim().min(2, 'Nama klien wajib diisi').max(120),
  client_role: z.string().trim().max(100).optional().or(z.literal('')),
  client_company: z.string().trim().max(120).optional().or(z.literal('')),
  service_id: z.string().uuid().optional().or(z.literal('')),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  content: z.string().trim().min(10, 'Isi testimoni minimal 10 karakter').max(1500),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).default(0),
});

export const promotionSchema = z.object({
  code: z.string().trim().min(3, 'Kode promo minimal 3 karakter').max(40),
  title: z.string().trim().min(3, 'Judul promo wajib diisi').max(120),
  description: z.string().trim().max(500).optional().or(z.literal('')),
  discount_type: z.enum(['percentage', 'fixed']),
  discount_value: z.coerce.number().positive('Nilai diskon harus lebih dari 0'),
  min_order_amount: z.coerce.number().min(0).default(0),
  max_discount_amount: z.union([z.coerce.number().positive(), z.literal('')]).optional(),
  usage_limit: z.union([z.coerce.number().int().positive(), z.literal('')]).optional(),
  starts_at: z.string().optional().or(z.literal('')),
  expires_at: z.string().optional().or(z.literal('')),
  is_active: z.boolean().default(true),
});

export const siteContentSchema = z.object({
  section: z.string().trim().min(2, 'Section wajib diisi').max(60),
  content_key: z.string().trim().min(2, 'Key wajib diisi').max(60),
  title: z.string().trim().max(200).optional().or(z.literal('')),
  content: z.string().trim().optional().or(z.literal('')),
  metadata_json: z.string().trim().default('{}'),
  is_published: z.boolean().default(true),
});

export const adminUserSchema = z.object({
  user_id: z.string().uuid('Pilih pengguna dari daftar akun terdaftar'),
  role: z.enum(['super_admin', 'admin', 'staff']),
  is_active: z.boolean().default(true),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type ProfileUpdateValues = z.infer<typeof profileUpdateSchema>;
export type PasswordChangeValues = z.infer<typeof passwordChangeSchema>;
export type BookingFormValues = z.infer<typeof bookingSchema>;
export type PaymentSubmitValues = z.infer<typeof paymentSubmitSchema>;
export type ContactFormValues = z.infer<typeof contactSchema>;
export type CategoryFormValues = z.infer<typeof categorySchema>;
export type ServiceFormValues = z.infer<typeof serviceSchema>;
export type PackageFormValues = z.infer<typeof packageSchema>;
export type AdminOrderUpdateValues = z.infer<typeof adminOrderUpdateSchema>;
export type AdminPaymentVerifyValues = z.infer<typeof adminPaymentVerifySchema>;
export type PortfolioFormValues = z.infer<typeof portfolioSchema>;
export type TestimonialFormValues = z.infer<typeof testimonialSchema>;
export type PromotionFormValues = z.infer<typeof promotionSchema>;
export type SiteContentFormValues = z.infer<typeof siteContentSchema>;
export type AdminUserFormValues = z.infer<typeof adminUserSchema>;
