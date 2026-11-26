import { supabase, assertSupabaseConfigured } from '@/lib/supabase';
import { uploadPrivateFile } from '@/lib/storage';
import type { Order, PromoValidationResult } from '@/types/database';

export async function validatePromotionCode(
  code: string,
  baseAmount: number
): Promise<PromoValidationResult> {
  assertSupabaseConfigured();
  const { data, error } = await supabase.rpc('validate_promotion_code', {
    p_code: code,
    p_base_amount: baseAmount,
  });

  if (error) throw new Error(error.message);
  return data as PromoValidationResult;
}

export interface CreateBookingPayload {
  userId: string;
  service_id: string;
  package_id?: string | null;
  project_title: string;
  project_brief: string;
  brand_name?: string | null;
  reference_links: string[];
  target_deadline?: string | null;
  promotion_code?: string | null;
  customer_notes?: string | null;
  files?: File[];
}

/**
 * Calls the transactional PostgreSQL RPC `create_booking_order` which generates
 * an atomic `AS-YYYY-XXXXX` order number, computes authoritative pricing server-side,
 * records initial status history, and notifies both customer & admins.
 */
export async function createBookingOrder(payload: CreateBookingPayload): Promise<Order> {
  assertSupabaseConfigured();

  const { data, error } = await supabase.rpc('create_booking_order', {
    p_service_id: payload.service_id,
    p_package_id: payload.package_id || null,
    p_project_title: payload.project_title,
    p_project_brief: payload.project_brief,
    p_brand_name: payload.brand_name || null,
    p_reference_links: payload.reference_links,
    p_target_deadline: payload.target_deadline || null,
    p_promotion_code: payload.promotion_code || null,
    p_customer_notes: payload.customer_notes || null,
  });

  if (error) throw new Error(error.message);
  const createdOrder = data as Order;

  // Upload optional brief / reference files into PRIVATE bucket `order-files`
  if (payload.files && payload.files.length > 0) {
    for (const file of payload.files) {
      const uploaded = await uploadPrivateFile('order-files', payload.userId, createdOrder.id, file);
      const { error: fileErr } = await supabase.from('order_files').insert({
        order_id: createdOrder.id,
        uploaded_by: payload.userId,
        file_name: uploaded.fileName,
        file_path: uploaded.path,
        file_size: uploaded.size,
        mime_type: uploaded.mimeType,
        file_category: 'brief',
      });
      if (fileErr) {
        console.error('Failed to persist order_file metadata:', fileErr.message);
      }
    }
  }

  return createdOrder;
}
