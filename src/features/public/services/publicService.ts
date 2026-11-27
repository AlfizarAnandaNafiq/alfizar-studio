import { supabase, assertSupabaseConfigured } from '@/lib/supabase';
import { isSupabaseConfigured } from '@/config/env';
import type {
  Category,
  PortfolioItem,
  Service,
  SiteContent,
  Testimonial,
} from '@/types/database';
import type { PaymentAccountsSettings, StudioGeneralSettings } from '@/types/common';

export async function fetchActiveCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .is('deleted_at', null)
    .order('sort_order', { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as Category[];
}

export async function fetchPublicServices(params?: {
  categorySlug?: string;
  search?: string;
  featuredOnly?: boolean;
}): Promise<Service[]> {
  if (!isSupabaseConfigured) return [];
  let query = supabase
    .from('services')
    .select('*, category:categories(*), packages:packages(*)')
    .eq('is_active', true)
    .is('deleted_at', null)
    .order('sort_order', { ascending: true });

  if (params?.featuredOnly) {
    query = query.eq('is_featured', true);
  }
  if (params?.search?.trim()) {
    const q = params.search.trim();
    query = query.or(`title.ilike.%${q}%,short_description.ilike.%${q}%`);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  let rows = ((data ?? []) as Service[]).map((svc) => ({
    ...svc,
    packages: (svc.packages ?? [])
      .filter((p) => p.is_active && !p.deleted_at)
      .sort((a, b) => a.sort_order - b.sort_order),
  }));

  if (params?.categorySlug && params.categorySlug !== 'all') {
    rows = rows.filter((svc) => svc.category?.slug === params.categorySlug);
  }

  return rows;
}

export async function fetchServiceBySlug(slug: string): Promise<Service | null> {
  assertSupabaseConfigured();
  const { data, error } = await supabase
    .from('services')
    .select('*, category:categories(*), packages:packages(*)')
    .eq('slug', slug)
    .eq('is_active', true)
    .is('deleted_at', null)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  const svc = data as Service;
  return {
    ...svc,
    packages: (svc.packages ?? [])
      .filter((p) => p.is_active && !p.deleted_at)
      .sort((a, b) => a.sort_order - b.sort_order),
  };
}

export async function fetchPublicPortfolio(params?: {
  categorySlug?: string;
  featuredOnly?: boolean;
}): Promise<PortfolioItem[]> {
  if (!isSupabaseConfigured) return [];
  let query = supabase
    .from('portfolio')
    .select('*, category:categories(id,name,slug), service:services(id,title,slug)')
    .eq('is_published', true)
    .is('deleted_at', null)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (params?.featuredOnly) {
    query = query.eq('is_featured', true);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  let rows = (data ?? []) as PortfolioItem[];
  if (params?.categorySlug && params.categorySlug !== 'all') {
    rows = rows.filter((item) => item.category?.slug === params.categorySlug);
  }
  return rows;
}

export async function fetchPublicTestimonials(featuredOnly = false): Promise<Testimonial[]> {
  if (!isSupabaseConfigured) return [];
  let query = supabase
    .from('testimonials')
    .select('*, service:services(id,title)')
    .eq('is_published', true)
    .is('deleted_at', null)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (featuredOnly) {
    query = query.eq('is_featured', true);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as Testimonial[];
}

export async function fetchSiteContents(): Promise<SiteContent[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from('site_contents')
    .select('*')
    .eq('is_published', true);

  if (error) throw new Error(error.message);
  return (data ?? []) as SiteContent[];
}

const DEFAULT_GENERAL: StudioGeneralSettings = {
  studio_name: 'Alfizar Studio',
  tagline: 'Precision Digital Craft for Modern Brands',
  email: 'hello@alfizarstudio.com',
  phone: '+62 895-6160-74556',
  whatsapp_number: '62895616074556',
  address: 'Jakarta Selatan, Indonesia',
  working_hours: 'Senin - Jumat, 09.00 - 18.00 WIB',
  instagram_url: 'https://instagram.com/alfizarstudio',
  linkedin_url: 'https://linkedin.com/company/alfizarstudio',
  dribbble_url: 'https://dribbble.com/alfizarstudio',
};

const DEFAULT_PAYMENT_ACCOUNTS: PaymentAccountsSettings = {
  accounts: [
    { bank: 'Bank BCA', account_number: '1234567890', account_holder: 'PT Alfizar Studio Kreatif' },
    { bank: 'Bank Mandiri', account_number: '0987654321', account_holder: 'PT Alfizar Studio Kreatif' },
  ],
  payment_notes: 'Verifikasi pembayaran dilakukan maksimal 1x24 jam kerja.',
};

export async function fetchSiteSettings(): Promise<{
  general: StudioGeneralSettings;
  paymentAccounts: PaymentAccountsSettings;
  contents: Record<string, SiteContent>;
}> {
  const list = await fetchSiteContents();
  const map: Record<string, SiteContent> = {};
  for (const item of list) {
    map[`${item.section}.${item.content_key}`] = item;
  }

  const generalMeta = (map['settings.general']?.metadata ?? {}) as Partial<StudioGeneralSettings>;
  const paymentMeta = (map['settings.payment_accounts']?.metadata ??
    {}) as Partial<PaymentAccountsSettings>;

  return {
    general: { ...DEFAULT_GENERAL, ...generalMeta },
    paymentAccounts: {
      accounts: Array.isArray(paymentMeta.accounts)
        ? paymentMeta.accounts
        : DEFAULT_PAYMENT_ACCOUNTS.accounts,
      payment_notes: paymentMeta.payment_notes || DEFAULT_PAYMENT_ACCOUNTS.payment_notes,
    },
    contents: map,
  };
}
