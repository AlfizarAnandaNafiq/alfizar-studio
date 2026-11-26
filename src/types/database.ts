export type AdminRole = 'super_admin' | 'admin' | 'staff';

export const ORDER_STATUSES = [
  'Pending',
  'Reviewed',
  'Quoted',
  'Awaiting Payment',
  'Paid',
  'In Progress',
  'Revision',
  'Completed',
  'Cancelled',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_SUMMARY_STATUSES = [
  'unpaid',
  'pending_verification',
  'partial',
  'paid',
  'refunded',
] as const;

export type PaymentSummaryStatus = (typeof PAYMENT_SUMMARY_STATUSES)[number];

export const PAYMENT_STATUSES = [
  'pending',
  'submitted',
  'verified',
  'rejected',
  'refunded',
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export type OrderFileCategory = 'brief' | 'reference' | 'deliverable' | 'revision' | 'other';
export type NotificationType = 'info' | 'order' | 'payment' | 'system' | 'promo';
export type DiscountType = 'percentage' | 'fixed';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  company_name: string | null;
  avatar_url: string | null;
  address: string | null;
  is_active: boolean;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminUser {
  id: string;
  user_id: string;
  role: AdminRole;
  permissions: Record<string, boolean>;
  is_active: boolean;
  invited_by: string | null;
  created_at: string;
  updated_at: string;
  profile?: Profile;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  sort_order: number;
  is_active: boolean;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  category_id: string;
  title: string;
  slug: string;
  short_description: string;
  description: string;
  thumbnail_url: string | null;
  gallery_urls: string[];
  starting_price: number;
  estimated_days: number;
  deliverables: string[];
  features: string[];
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  category?: Category;
  packages?: ServicePackage[];
}

export interface ServicePackage {
  id: string;
  service_id: string;
  name: string;
  description: string | null;
  price: number;
  delivery_days: number;
  revisions: number;
  features: string[];
  is_popular: boolean;
  is_active: boolean;
  sort_order: number;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  service?: Pick<Service, 'id' | 'title' | 'slug'>;
}

export interface Promotion {
  id: string;
  code: string;
  title: string;
  description: string | null;
  discount_type: DiscountType;
  discount_value: number;
  min_order_amount: number;
  max_discount_amount: number | null;
  usage_limit: number | null;
  usage_count: number;
  starts_at: string | null;
  expires_at: string | null;
  is_active: boolean;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id: string;
  service_id: string;
  package_id: string | null;
  promotion_id: string | null;
  assigned_admin_id: string | null;
  project_title: string;
  project_brief: string;
  brand_name: string | null;
  reference_links: string[];
  target_deadline: string | null;
  base_price: number;
  discount_amount: number;
  quoted_price: number | null;
  final_price: number;
  currency: string;
  status: OrderStatus;
  payment_status: PaymentSummaryStatus;
  customer_notes: string | null;
  admin_notes: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  customer?: Pick<Profile, 'id' | 'full_name' | 'email' | 'phone' | 'company_name'>;
  service?: Pick<Service, 'id' | 'title' | 'slug' | 'thumbnail_url'>;
  package?: Pick<ServicePackage, 'id' | 'name' | 'price' | 'delivery_days' | 'revisions'> | null;
  promotion?: Pick<Promotion, 'id' | 'code' | 'title'> | null;
}

export interface OrderFile {
  id: string;
  order_id: string;
  uploaded_by: string;
  file_name: string;
  file_path: string;
  file_size: number | null;
  mime_type: string | null;
  file_category: OrderFileCategory;
  notes: string | null;
  created_at: string;
  uploader?: Pick<Profile, 'id' | 'full_name' | 'email'>;
}

export interface OrderStatusHistory {
  id: string;
  order_id: string;
  from_status: OrderStatus | null;
  to_status: OrderStatus;
  changed_by: string | null;
  note: string | null;
  created_at: string;
  changer?: Pick<Profile, 'id' | 'full_name' | 'email'> | null;
}

export interface Payment {
  id: string;
  order_id: string;
  customer_id: string;
  invoice_number: string;
  amount: number;
  payment_method: string;
  payment_provider: string | null;
  proof_file_path: string | null;
  reference_number: string | null;
  status: PaymentStatus;
  paid_at: string | null;
  verified_by: string | null;
  verified_at: string | null;
  notes: string | null;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
  order?: Pick<Order, 'id' | 'order_number' | 'project_title' | 'final_price' | 'status'>;
  customer?: Pick<Profile, 'id' | 'full_name' | 'email'>;
}

export interface PortfolioItem {
  id: string;
  service_id: string | null;
  category_id: string | null;
  title: string;
  slug: string;
  client_name: string;
  summary: string;
  description: string | null;
  cover_image_url: string | null;
  gallery_urls: string[];
  project_url: string | null;
  tags: string[];
  completed_year: number | null;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  category?: Pick<Category, 'id' | 'name' | 'slug'> | null;
  service?: Pick<Service, 'id' | 'title' | 'slug'> | null;
}

export interface Testimonial {
  id: string;
  customer_id: string | null;
  order_id: string | null;
  service_id: string | null;
  client_name: string;
  client_role: string | null;
  client_company: string | null;
  avatar_url: string | null;
  rating: number;
  content: string;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  service?: Pick<Service, 'id' | 'title'> | null;
}

export interface SiteContent {
  id: string;
  section: string;
  content_key: string;
  title: string | null;
  content: string | null;
  metadata: Record<string, unknown>;
  is_published: boolean;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType;
  link_url: string | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

export interface PromoValidationResult {
  valid: boolean;
  message?: string;
  promotion_id?: string;
  code?: string;
  title?: string;
  discount_type?: DiscountType;
  discount_value?: number;
  discount_amount?: number;
  final_amount?: number;
}
