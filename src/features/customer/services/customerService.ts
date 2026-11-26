import { supabase, assertSupabaseConfigured } from '@/lib/supabase';
import { isSupabaseConfigured } from '@/config/env';
import { uploadPrivateFile } from '@/lib/storage';
import type {
  Notification,
  Order,
  OrderFile,
  OrderFileCategory,
  OrderStatusHistory,
  Payment,
} from '@/types/database';
import type { ListQueryParams, PaginatedResponse } from '@/types/common';

export async function fetchCustomerOrders(
  userId: string,
  params: ListQueryParams = {}
): Promise<PaginatedResponse<Order>> {
  if (!isSupabaseConfigured) {
    return { data: [], total: 0, page: 1, pageSize: 10, totalPages: 1 };
  }

  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 10;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('orders')
    .select(
      '*, service:services(id,title,slug,thumbnail_url), package:packages(id,name,price,delivery_days,revisions)',
      { count: 'exact' }
    )
    .eq('customer_id', userId)
    .is('deleted_at', null);

  if (params.search?.trim()) {
    const q = params.search.trim();
    query = query.or(`order_number.ilike.%${q}%,project_title.ilike.%${q}%`);
  }

  const statusFilter = params.filters?.status;
  if (typeof statusFilter === 'string' && statusFilter && statusFilter !== 'all') {
    query = query.eq('status', statusFilter);
  }

  const sortBy = params.sortBy || 'created_at';
  const ascending = params.sortDir === 'asc';
  query = query.order(sortBy, { ascending }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);

  const total = count ?? 0;
  return {
    data: (data ?? []) as Order[],
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function fetchCustomerOrderDetail(orderId: string): Promise<{
  order: Order;
  history: OrderStatusHistory[];
  files: OrderFile[];
  payments: Payment[];
}> {
  assertSupabaseConfigured();

  const [orderRes, historyRes, filesRes, paymentsRes] = await Promise.all([
    supabase
      .from('orders')
      .select(
        '*, service:services(id,title,slug,thumbnail_url), package:packages(id,name,price,delivery_days,revisions), promotion:promotions(id,code,title)'
      )
      .eq('id', orderId)
      .is('deleted_at', null)
      .single(),
    supabase
      .from('order_status_history')
      .select('*, changer:profiles(id,full_name,email)')
      .eq('order_id', orderId)
      .order('created_at', { ascending: false }),
    supabase
      .from('order_files')
      .select('*, uploader:profiles(id,full_name,email)')
      .eq('order_id', orderId)
      .order('created_at', { ascending: false }),
    supabase
      .from('payments')
      .select('*')
      .eq('order_id', orderId)
      .order('created_at', { ascending: false }),
  ]);

  if (orderRes.error) throw new Error(orderRes.error.message);
  if (historyRes.error) throw new Error(historyRes.error.message);
  if (filesRes.error) throw new Error(filesRes.error.message);
  if (paymentsRes.error) throw new Error(paymentsRes.error.message);

  return {
    order: orderRes.data as Order,
    history: (historyRes.data ?? []) as OrderStatusHistory[],
    files: (filesRes.data ?? []) as OrderFile[],
    payments: (paymentsRes.data ?? []) as Payment[],
  };
}

export async function uploadCustomerOrderFile(params: {
  orderId: string;
  userId: string;
  file: File;
  category: OrderFileCategory;
  notes?: string;
}): Promise<OrderFile> {
  assertSupabaseConfigured();
  const uploaded = await uploadPrivateFile('order-files', params.userId, params.orderId, params.file);

  const { data, error } = await supabase
    .from('order_files')
    .insert({
      order_id: params.orderId,
      uploaded_by: params.userId,
      file_name: uploaded.fileName,
      file_path: uploaded.path,
      file_size: uploaded.size,
      mime_type: uploaded.mimeType,
      file_category: params.category,
      notes: params.notes || null,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as OrderFile;
}

export async function fetchCustomerPayments(userId: string): Promise<Payment[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from('payments')
    .select('*, order:orders(id,order_number,project_title,final_price,status)')
    .eq('customer_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as Payment[];
}

export async function submitCustomerPayment(params: {
  userId: string;
  order_id: string;
  payment_method: string;
  payment_provider: string;
  reference_number: string;
  notes?: string;
  proofFile?: File | null;
}): Promise<Payment> {
  assertSupabaseConfigured();

  let proofPath: string | null = null;
  if (params.proofFile) {
    const uploaded = await uploadPrivateFile(
      'payment-proofs',
      params.userId,
      params.order_id,
      params.proofFile
    );
    proofPath = uploaded.path;
  }

  const { data, error } = await supabase.rpc('customer_submit_payment', {
    p_order_id: params.order_id,
    p_payment_method: params.payment_method,
    p_payment_provider: params.payment_provider,
    p_reference_number: params.reference_number,
    p_proof_file_path: proofPath,
    p_notes: params.notes || null,
  });

  if (error) throw new Error(error.message);
  return data as Payment;
}

export async function fetchNotifications(userId: string): Promise<Notification[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) throw new Error(error.message);
  return (data ?? []) as Notification[];
}

export async function fetchUnreadNotificationsCount(userId: string): Promise<number> {
  if (!isSupabaseConfigured) return 0;
  const { count, error } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_read', false);

  if (error) return 0;
  return count ?? 0;
}

export async function markNotificationRead(id: string): Promise<void> {
  assertSupabaseConfigured();
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq('id', id);

  if (error) throw new Error(error.message);
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  assertSupabaseConfigured();
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq('user_id', userId)
    .eq('is_read', false);

  if (error) throw new Error(error.message);
}

export async function updateOwnProfile(
  userId: string,
  payload: { full_name: string; phone?: string; company_name?: string; address?: string }
): Promise<void> {
  assertSupabaseConfigured();
  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: payload.full_name,
      phone: payload.phone || null,
      company_name: payload.company_name || null,
      address: payload.address || null,
    })
    .eq('id', userId);

  if (error) throw new Error(error.message);
}

export async function updateOwnPassword(newPassword: string): Promise<void> {
  assertSupabaseConfigured();
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw new Error(error.message);
}
