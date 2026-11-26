import { supabase, assertSupabaseConfigured } from '@/lib/supabase';
import { isSupabaseConfigured } from '@/config/env';
import type { ListQueryParams, PaginatedResponse } from '@/types/common';
import type { Order, OrderStatus, Payment, PaymentStatus } from '@/types/database';

export interface TableQueryConfig {
  table: string;
  select?: string;
  searchColumns?: string[];
  softDelete?: boolean;
  defaultSortBy?: string;
}

export async function fetchAdminList<T>(
  config: TableQueryConfig,
  params: ListQueryParams = {}
): Promise<PaginatedResponse<T>> {
  if (!isSupabaseConfigured) {
    return { data: [], total: 0, page: 1, pageSize: 10, totalPages: 1 };
  }

  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 10;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from(config.table)
    .select(config.select || '*', { count: 'exact' });

  if (config.softDelete) {
    query = query.is('deleted_at', null);
  }

  if (params.search?.trim() && config.searchColumns && config.searchColumns.length > 0) {
    const q = params.search.trim().replace(/,/g, ' ');
    const orFilter = config.searchColumns.map((col) => `${col}.ilike.%${q}%`).join(',');
    query = query.or(orFilter);
  }

  if (params.filters) {
    for (const [key, val] of Object.entries(params.filters)) {
      if (val === undefined || val === '' || val === 'all') continue;
      query = query.eq(key, val);
    }
  }

  const sortBy = params.sortBy || config.defaultSortBy || 'created_at';
  const ascending = params.sortDir === 'asc';
  query = query.order(sortBy, { ascending }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);

  const total = count ?? 0;
  return {
    data: (data ?? []) as T[],
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function createAdminRecord<T>(
  table: string,
  payload: Record<string, unknown>
): Promise<T> {
  assertSupabaseConfigured();
  const { data, error } = await supabase.from(table).insert(payload).select().single();
  if (error) throw new Error(error.message);
  return data as T;
}

export async function updateAdminRecord<T>(
  table: string,
  id: string,
  payload: Record<string, unknown>
): Promise<T> {
  assertSupabaseConfigured();
  const { data, error } = await supabase
    .from(table)
    .update(payload)
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as T;
}

export async function deleteAdminRecord(
  table: string,
  id: string,
  softDelete = true
): Promise<void> {
  assertSupabaseConfigured();
  if (softDelete) {
    const { error } = await supabase
      .from(table)
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) throw new Error(error.message);
  }
}

export async function adminUpdateOrderStatus(params: {
  orderId: string;
  status: OrderStatus;
  quotedPrice?: number | null;
  finalPrice?: number | null;
  note?: string | null;
  adminNotes?: string | null;
}): Promise<Order> {
  assertSupabaseConfigured();
  const { data, error } = await supabase.rpc('admin_update_order_status', {
    p_order_id: params.orderId,
    p_new_status: params.status,
    p_note: params.note || null,
    p_quoted_price: params.quotedPrice ?? null,
    p_final_price: params.finalPrice ?? null,
    p_admin_notes: params.adminNotes ?? null,
  });

  if (error) throw new Error(error.message);
  return data as Order;
}

export async function adminVerifyPayment(params: {
  paymentId: string;
  status: PaymentStatus;
  adminNotes?: string | null;
}): Promise<Payment> {
  assertSupabaseConfigured();
  const { data, error } = await supabase.rpc('admin_verify_payment', {
    p_payment_id: params.paymentId,
    p_new_status: params.status,
    p_admin_notes: params.adminNotes || null,
  });

  if (error) throw new Error(error.message);
  return data as Payment;
}

export async function upsertSiteContent(payload: {
  section: string;
  content_key: string;
  title?: string | null;
  content?: string | null;
  metadata?: Record<string, unknown>;
  is_published?: boolean;
  updated_by?: string | null;
}): Promise<void> {
  assertSupabaseConfigured();
  const { error } = await supabase.from('site_contents').upsert(
    {
      section: payload.section,
      content_key: payload.content_key,
      title: payload.title ?? null,
      content: payload.content ?? null,
      metadata: payload.metadata ?? {},
      is_published: payload.is_published ?? true,
      updated_by: payload.updated_by ?? null,
    },
    { onConflict: 'section,content_key' }
  );

  if (error) throw new Error(error.message);
}
