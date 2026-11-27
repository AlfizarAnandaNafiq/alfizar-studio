-- ============================================================================
-- FIX: PERBAIKAN TRIGGER GUARD ORDER UPDATE UNTUK RPC PEMBAYARAN
-- Jalankan query ini di Supabase SQL Editor
-- ============================================================================

CREATE OR REPLACE FUNCTION public.guard_order_customer_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- 1. Izinkan jika dijalankan oleh sistem internal / background worker (auth.uid() IS NULL)
  -- atau dijalankan oleh Admin / Staff
  IF auth.uid() IS NULL OR public.is_admin(auth.uid()) THEN
    RETURN NEW;
  END IF;

  -- 2. Izinkan pembaruan payment_status menjadi 'pending_verification' 
  -- yang dipicu saat pelanggan mengunggah bukti pembayaran via RPC
  IF OLD.payment_status = 'unpaid' AND NEW.payment_status = 'pending_verification' THEN
    -- Pastikan kolom harga dan status lainnya tidak diubah oleh pelanggan
    IF NEW.order_number IS DISTINCT FROM OLD.order_number
      OR NEW.customer_id IS DISTINCT FROM OLD.customer_id
      OR NEW.base_price IS DISTINCT FROM OLD.base_price
      OR NEW.discount_amount IS DISTINCT FROM OLD.discount_amount
      OR NEW.quoted_price IS DISTINCT FROM OLD.quoted_price
      OR NEW.final_price IS DISTINCT FROM OLD.final_price
      OR NEW.status IS DISTINCT FROM OLD.status
      OR NEW.admin_notes IS DISTINCT FROM OLD.admin_notes
      OR NEW.assigned_admin_id IS DISTINCT FROM OLD.assigned_admin_id
      OR NEW.completed_at IS DISTINCT FROM OLD.completed_at
      OR NEW.cancelled_at IS DISTINCT FROM OLD.cancelled_at
      OR NEW.deleted_at IS DISTINCT FROM OLD.deleted_at
    THEN
      RAISE EXCEPTION 'Unauthorized: Customers cannot modify order pricing or workflow status.'
        USING ERRCODE = '42501';
    END IF;

    -- Loloskan jika hanya payment_status yang berubah jadi pending_verification
    RETURN NEW;
  END IF;

  -- 3. Blokir semua perubahan harga, status alur kerja, dan status pembayaran lainnya oleh customer
  IF NEW.order_number IS DISTINCT FROM OLD.order_number
    OR NEW.customer_id IS DISTINCT FROM OLD.customer_id
    OR NEW.base_price IS DISTINCT FROM OLD.base_price
    OR NEW.discount_amount IS DISTINCT FROM OLD.discount_amount
    OR NEW.quoted_price IS DISTINCT FROM OLD.quoted_price
    OR NEW.final_price IS DISTINCT FROM OLD.final_price
    OR NEW.status IS DISTINCT FROM OLD.status
    OR NEW.payment_status IS DISTINCT FROM OLD.payment_status
    OR NEW.admin_notes IS DISTINCT FROM OLD.admin_notes
    OR NEW.assigned_admin_id IS DISTINCT FROM OLD.assigned_admin_id
    OR NEW.completed_at IS DISTINCT FROM OLD.completed_at
    OR NEW.cancelled_at IS DISTINCT FROM OLD.cancelled_at
    OR NEW.deleted_at IS DISTINCT FROM OLD.deleted_at
  THEN
    RAISE EXCEPTION 'Unauthorized: Customers cannot modify order pricing, payment status, or workflow status.'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;
