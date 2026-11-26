-- ============================================================================
-- ALFIZAR STUDIO - 003_rpc_and_storage.sql
-- Atomic Order Number Generator (AS-YYYY-XXXXX), Transactional RPCs,
-- Notifications Automation, and Private/Public Storage Policies
-- ============================================================================

-- ============================================================================
-- 1. ATOMIC ORDER NUMBER GENERATOR: AS-YYYY-XXXXX
-- ============================================================================

CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_year INTEGER := EXTRACT(YEAR FROM NOW())::INTEGER;
  v_seq INTEGER;
BEGIN
  INSERT INTO public.order_number_sequences (order_year, last_value)
  VALUES (v_year, 1)
  ON CONFLICT (order_year)
  DO UPDATE SET last_value = public.order_number_sequences.last_value + 1
  RETURNING last_value INTO v_seq;

  RETURN 'AS-' || v_year::TEXT || '-' || LPAD(v_seq::TEXT, 5, '0');
END;
$$;

-- ============================================================================
-- 2. VALIDATE PROMOTION CODE RPC
-- ============================================================================

CREATE OR REPLACE FUNCTION public.validate_promotion_code(
  p_code TEXT,
  p_base_amount NUMERIC
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_promo public.promotions%ROWTYPE;
  v_discount NUMERIC(14, 2) := 0;
BEGIN
  SELECT *
  INTO v_promo
  FROM public.promotions
  WHERE UPPER(code) = UPPER(TRIM(p_code))
    AND is_active = TRUE
    AND deleted_at IS NULL
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('valid', FALSE, 'message', 'Kode promo tidak ditemukan atau tidak aktif.');
  END IF;

  IF v_promo.starts_at IS NOT NULL AND v_promo.starts_at > NOW() THEN
    RETURN jsonb_build_object('valid', FALSE, 'message', 'Promo ini belum dimulai.');
  END IF;

  IF v_promo.expires_at IS NOT NULL AND v_promo.expires_at < NOW() THEN
    RETURN jsonb_build_object('valid', FALSE, 'message', 'Kode promo sudah kedaluwarsa.');
  END IF;

  IF v_promo.usage_limit IS NOT NULL AND v_promo.usage_count >= v_promo.usage_limit THEN
    RETURN jsonb_build_object('valid', FALSE, 'message', 'Kuota penggunaan promo telah habis.');
  END IF;

  IF p_base_amount < v_promo.min_order_amount THEN
    RETURN jsonb_build_object(
      'valid', FALSE,
      'message', 'Minimal pemesanan untuk promo ini adalah Rp ' || TO_CHAR(v_promo.min_order_amount, 'FM999,999,999,990')
    );
  END IF;

  IF v_promo.discount_type = 'percentage' THEN
    v_discount := ROUND((p_base_amount * v_promo.discount_value) / 100.0, 2);
    IF v_promo.max_discount_amount IS NOT NULL AND v_discount > v_promo.max_discount_amount THEN
      v_discount := v_promo.max_discount_amount;
    END IF;
  ELSE
    v_discount := LEAST(v_promo.discount_value, p_base_amount);
  END IF;

  RETURN jsonb_build_object(
    'valid', TRUE,
    'promotion_id', v_promo.id,
    'code', v_promo.code,
    'title', v_promo.title,
    'discount_type', v_promo.discount_type,
    'discount_value', v_promo.discount_value,
    'discount_amount', v_discount,
    'final_amount', GREATEST(p_base_amount - v_discount, 0)
  );
END;
$$;

-- ============================================================================
-- 3. TRANSACTIONAL BOOKING RPC: create_booking_order
-- Server-side pricing calculation, promo validation, order history & notification
-- ============================================================================

CREATE OR REPLACE FUNCTION public.create_booking_order(
  p_service_id UUID,
  p_package_id UUID DEFAULT NULL,
  p_project_title TEXT DEFAULT '',
  p_project_brief TEXT DEFAULT '',
  p_brand_name TEXT DEFAULT NULL,
  p_reference_links TEXT[] DEFAULT '{}',
  p_target_deadline DATE DEFAULT NULL,
  p_promotion_code TEXT DEFAULT NULL,
  p_customer_notes TEXT DEFAULT NULL
)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_service public.services%ROWTYPE;
  v_package public.packages%ROWTYPE;
  v_promo public.promotions%ROWTYPE;
  v_base_price NUMERIC(14, 2) := 0;
  v_discount NUMERIC(14, 2) := 0;
  v_final_price NUMERIC(14, 2) := 0;
  v_order_number TEXT;
  v_order public.orders%ROWTYPE;
  v_admin_rec RECORD;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to create a booking.' USING ERRCODE = '42501';
  END IF;

  IF TRIM(COALESCE(p_project_title, '')) = '' OR TRIM(COALESCE(p_project_brief, '')) = '' THEN
    RAISE EXCEPTION 'Judul proyek dan brief proyek wajib diisi.' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_service
  FROM public.services
  WHERE id = p_service_id
    AND is_active = TRUE
    AND deleted_at IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Layanan tidak ditemukan atau tidak aktif.' USING ERRCODE = '22023';
  END IF;

  v_base_price := v_service.starting_price;

  IF p_package_id IS NOT NULL THEN
    SELECT * INTO v_package
    FROM public.packages
    WHERE id = p_package_id
      AND service_id = p_service_id
      AND is_active = TRUE
      AND deleted_at IS NULL;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Paket layanan tidak valid.' USING ERRCODE = '22023';
    END IF;

    v_base_price := v_package.price;
  END IF;

  IF p_promotion_code IS NOT NULL AND TRIM(p_promotion_code) <> '' THEN
    SELECT * INTO v_promo
    FROM public.promotions
    WHERE UPPER(code) = UPPER(TRIM(p_promotion_code))
      AND is_active = TRUE
      AND deleted_at IS NULL
      AND (starts_at IS NULL OR starts_at <= NOW())
      AND (expires_at IS NULL OR expires_at >= NOW())
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Kode promo tidak valid atau sudah kedaluwarsa.' USING ERRCODE = '22023';
    END IF;

    IF v_promo.usage_limit IS NOT NULL AND v_promo.usage_count >= v_promo.usage_limit THEN
      RAISE EXCEPTION 'Kuota penggunaan promo sudah habis.' USING ERRCODE = '22023';
    END IF;

    IF v_base_price < v_promo.min_order_amount THEN
      RAISE EXCEPTION 'Nilai pesanan belum memenuhi syarat minimal kode promo.' USING ERRCODE = '22023';
    END IF;

    IF v_promo.discount_type = 'percentage' THEN
      v_discount := ROUND((v_base_price * v_promo.discount_value) / 100.0, 2);
      IF v_promo.max_discount_amount IS NOT NULL AND v_discount > v_promo.max_discount_amount THEN
        v_discount := v_promo.max_discount_amount;
      END IF;
    ELSE
      v_discount := LEAST(v_promo.discount_value, v_base_price);
    END IF;

    UPDATE public.promotions
    SET usage_count = usage_count + 1
    WHERE id = v_promo.id;
  END IF;

  v_final_price := GREATEST(v_base_price - v_discount, 0);
  v_order_number := public.generate_order_number();

  INSERT INTO public.orders (
    order_number,
    customer_id,
    service_id,
    package_id,
    promotion_id,
    project_title,
    project_brief,
    brand_name,
    reference_links,
    target_deadline,
    base_price,
    discount_amount,
    final_price,
    status,
    payment_status,
    customer_notes
  )
  VALUES (
    v_order_number,
    v_user_id,
    p_service_id,
    p_package_id,
    v_promo.id,
    TRIM(p_project_title),
    TRIM(p_project_brief),
    NULLIF(TRIM(COALESCE(p_brand_name, '')), ''),
    COALESCE(p_reference_links, '{}'),
    p_target_deadline,
    v_base_price,
    v_discount,
    v_final_price,
    'Pending',
    'unpaid',
    NULLIF(TRIM(COALESCE(p_customer_notes, '')), '')
  )
  RETURNING * INTO v_order;

  INSERT INTO public.order_status_history (order_id, from_status, to_status, changed_by, note)
  VALUES (
    v_order.id,
    NULL,
    'Pending',
    v_user_id,
    'Pesanan berhasil dibuat oleh pelanggan dan menunggu peninjauan tim Alfizar Studio.'
  );

  INSERT INTO public.notifications (user_id, title, message, type, link_url)
  VALUES (
    v_user_id,
    'Pesanan ' || v_order.order_number || ' Diterima',
    'Terima kasih! Brief proyek "' || v_order.project_title || '" telah kami terima dan segera ditinjau.',
    'order',
    '/dashboard/orders/' || v_order.id::TEXT
  );

  FOR v_admin_rec IN
    SELECT user_id FROM public.admin_users WHERE is_active = TRUE
  LOOP
    INSERT INTO public.notifications (user_id, title, message, type, link_url)
    VALUES (
      v_admin_rec.user_id,
      'Booking Baru: ' || v_order.order_number,
      'Pesanan baru "' || v_order.project_title || '" membutuhkan peninjauan.',
      'order',
      '/admin/orders'
    );
  END LOOP;

  RETURN v_order;
END;
$$;

-- ============================================================================
-- 4. ADMIN UPDATE ORDER STATUS & PRICING RPC
-- ============================================================================

CREATE OR REPLACE FUNCTION public.admin_update_order_status(
  p_order_id UUID,
  p_new_status public.order_status,
  p_note TEXT DEFAULT NULL,
  p_quoted_price NUMERIC DEFAULT NULL,
  p_final_price NUMERIC DEFAULT NULL,
  p_admin_notes TEXT DEFAULT NULL
)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_existing public.orders%ROWTYPE;
  v_updated public.orders%ROWTYPE;
  v_effective_final NUMERIC(14, 2);
BEGIN
  IF v_user_id IS NULL OR NOT public.is_admin(v_user_id) THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_existing
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pesanan tidak ditemukan.' USING ERRCODE = 'P0002';
  END IF;

  v_effective_final := COALESCE(p_final_price, p_quoted_price, v_existing.final_price);

  UPDATE public.orders
  SET
    status = p_new_status,
    quoted_price = COALESCE(p_quoted_price, quoted_price),
    final_price = v_effective_final,
    admin_notes = COALESCE(p_admin_notes, admin_notes),
    payment_status = CASE
      WHEN p_new_status = 'Paid' THEN 'paid'::public.payment_summary_status
      ELSE payment_status
    END,
    completed_at = CASE
      WHEN p_new_status = 'Completed' THEN COALESCE(completed_at, NOW())
      ELSE completed_at
    END,
    cancelled_at = CASE
      WHEN p_new_status = 'Cancelled' THEN COALESCE(cancelled_at, NOW())
      ELSE cancelled_at
    END
  WHERE id = p_order_id
  RETURNING * INTO v_updated;

  IF v_existing.status IS DISTINCT FROM p_new_status OR COALESCE(TRIM(p_note), '') <> '' THEN
    INSERT INTO public.order_status_history (order_id, from_status, to_status, changed_by, note)
    VALUES (
      p_order_id,
      v_existing.status,
      p_new_status,
      v_user_id,
      COALESCE(NULLIF(TRIM(p_note), ''), 'Status pesanan diperbarui menjadi ' || p_new_status::TEXT)
    );
  END IF;

  INSERT INTO public.notifications (user_id, title, message, type, link_url)
  VALUES (
    v_updated.customer_id,
    'Update Pesanan ' || v_updated.order_number,
    'Status pesanan "' || v_updated.project_title || '" diperbarui menjadi ' || p_new_status::TEXT || '.',
    'order',
    '/dashboard/orders/' || v_updated.id::TEXT
  );

  RETURN v_updated;
END;
$$;

-- ============================================================================
-- 5. CUSTOMER SUBMIT PAYMENT PROOF RPC (Amount locked to order.final_price)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.customer_submit_payment(
  p_order_id UUID,
  p_payment_method TEXT,
  p_payment_provider TEXT DEFAULT NULL,
  p_reference_number TEXT DEFAULT NULL,
  p_proof_file_path TEXT DEFAULT NULL,
  p_notes TEXT DEFAULT NULL
)
RETURNS public.payments
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_order public.orders%ROWTYPE;
  v_payment public.payments%ROWTYPE;
  v_invoice_number TEXT;
  v_admin_rec RECORD;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
    AND customer_id = v_user_id
    AND deleted_at IS NULL
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pesanan tidak ditemukan atau bukan milik Anda.' USING ERRCODE = '42501';
  END IF;

  IF v_order.status IN ('Cancelled', 'Completed') THEN
    RAISE EXCEPTION 'Pesanan ini tidak dapat menerima pembayaran baru.' USING ERRCODE = '22023';
  END IF;

  IF v_order.final_price <= 0 THEN
    RAISE EXCEPTION 'Harga final pesanan belum ditetapkan oleh tim Alfizar Studio.' USING ERRCODE = '22023';
  END IF;

  v_invoice_number := 'INV-' || REPLACE(v_order.order_number, 'AS-', '') || '-' || TO_CHAR(NOW(), 'HH24MISS');

  INSERT INTO public.payments (
    order_id,
    customer_id,
    invoice_number,
    amount,
    payment_method,
    payment_provider,
    proof_file_path,
    reference_number,
    status,
    paid_at,
    notes
  )
  VALUES (
    v_order.id,
    v_user_id,
    v_invoice_number,
    v_order.final_price,
    TRIM(p_payment_method),
    NULLIF(TRIM(COALESCE(p_payment_provider, '')), ''),
    NULLIF(TRIM(COALESCE(p_proof_file_path, '')), ''),
    NULLIF(TRIM(COALESCE(p_reference_number, '')), ''),
    'submitted',
    NOW(),
    NULLIF(TRIM(COALESCE(p_notes, '')), '')
  )
  RETURNING * INTO v_payment;

  UPDATE public.orders
  SET payment_status = 'pending_verification'
  WHERE id = v_order.id;

  FOR v_admin_rec IN
    SELECT user_id FROM public.admin_users WHERE is_active = TRUE
  LOOP
    INSERT INTO public.notifications (user_id, title, message, type, link_url)
    VALUES (
      v_admin_rec.user_id,
      'Bukti Pembayaran Masuk: ' || v_order.order_number,
      'Pelanggan mengunggah bukti pembayaran sebesar Rp ' || TO_CHAR(v_order.final_price, 'FM999,999,999,990') || '.',
      'payment',
      '/admin/payments'
    );
  END LOOP;

  RETURN v_payment;
END;
$$;

-- ============================================================================
-- 6. ADMIN VERIFY / REJECT PAYMENT RPC
-- ============================================================================

CREATE OR REPLACE FUNCTION public.admin_verify_payment(
  p_payment_id UUID,
  p_new_status public.payment_status,
  p_admin_notes TEXT DEFAULT NULL
)
RETURNS public.payments
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_payment public.payments%ROWTYPE;
  v_order public.orders%ROWTYPE;
BEGIN
  IF v_user_id IS NULL OR NOT public.is_admin(v_user_id) THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_payment
  FROM public.payments
  WHERE id = p_payment_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Data pembayaran tidak ditemukan.' USING ERRCODE = 'P0002';
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE id = v_payment.order_id
  FOR UPDATE;

  UPDATE public.payments
  SET
    status = p_new_status,
    verified_by = v_user_id,
    verified_at = NOW(),
    admin_notes = COALESCE(p_admin_notes, admin_notes)
  WHERE id = p_payment_id
  RETURNING * INTO v_payment;

  IF p_new_status = 'verified' THEN
    UPDATE public.orders
    SET
      payment_status = 'paid',
      status = CASE
        WHEN status IN ('Pending', 'Reviewed', 'Quoted', 'Awaiting Payment') THEN 'Paid'::public.order_status
        ELSE status
      END
    WHERE id = v_order.id;

    IF v_order.status IN ('Pending', 'Reviewed', 'Quoted', 'Awaiting Payment') THEN
      INSERT INTO public.order_status_history (order_id, from_status, to_status, changed_by, note)
      VALUES (
        v_order.id,
        v_order.status,
        'Paid',
        v_user_id,
        'Pembayaran terverifikasi (' || v_payment.invoice_number || ').'
      );
    END IF;

    INSERT INTO public.notifications (user_id, title, message, type, link_url)
    VALUES (
      v_order.customer_id,
      'Pembayaran Terverifikasi',
      'Pembayaran invoice ' || v_payment.invoice_number || ' untuk pesanan ' || v_order.order_number || ' telah dikonfirmasi.',
      'payment',
      '/dashboard/orders/' || v_order.id::TEXT
    );
  ELSIF p_new_status = 'rejected' THEN
    UPDATE public.orders
    SET payment_status = 'unpaid'
    WHERE id = v_order.id;

    INSERT INTO public.notifications (user_id, title, message, type, link_url)
    VALUES (
      v_order.customer_id,
      'Pembayaran Ditolak',
      'Bukti pembayaran ' || v_payment.invoice_number || ' ditolak. Catatan: ' || COALESCE(p_admin_notes, 'Silakan unggah bukti yang valid.'),
      'payment',
      '/dashboard/payments'
    );
  ELSIF p_new_status = 'refunded' THEN
    UPDATE public.orders
    SET payment_status = 'refunded'
    WHERE id = v_order.id;
  END IF;

  RETURN v_payment;
END;
$$;

-- ============================================================================
-- 7. SUPABASE STORAGE BUCKETS & POLICIES
-- Private buckets: order-files, payment-proofs (accessed ONLY via Signed URLs)
-- Public bucket: public-media (service & portfolio images)
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'order-files',
    'order-files',
    FALSE,
    26214400,
    ARRAY['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'application/zip', 'application/x-zip-compressed', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
  ),
  (
    'payment-proofs',
    'payment-proofs',
    FALSE,
    10485760,
    ARRAY['application/pdf', 'image/png', 'image/jpeg', 'image/webp']
  ),
  (
    'public-media',
    'public-media',
    TRUE,
    10485760,
    ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
  )
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "order_files_storage_select" ON storage.objects;
CREATE POLICY "order_files_storage_select"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'order-files'
    AND (
      public.is_admin()
      OR (storage.foldername(name))[1] = auth.uid()::TEXT
    )
  );

DROP POLICY IF EXISTS "order_files_storage_insert" ON storage.objects;
CREATE POLICY "order_files_storage_insert"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'order-files'
    AND (
      public.is_admin()
      OR (storage.foldername(name))[1] = auth.uid()::TEXT
    )
  );

DROP POLICY IF EXISTS "order_files_storage_delete" ON storage.objects;
CREATE POLICY "order_files_storage_delete"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'order-files'
    AND public.is_admin_or_above()
  );

DROP POLICY IF EXISTS "payment_proofs_storage_select" ON storage.objects;
CREATE POLICY "payment_proofs_storage_select"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'payment-proofs'
    AND (
      public.is_admin()
      OR (storage.foldername(name))[1] = auth.uid()::TEXT
    )
  );

DROP POLICY IF EXISTS "payment_proofs_storage_insert" ON storage.objects;
CREATE POLICY "payment_proofs_storage_insert"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'payment-proofs'
    AND (
      public.is_admin()
      OR (storage.foldername(name))[1] = auth.uid()::TEXT
    )
  );

DROP POLICY IF EXISTS "payment_proofs_storage_delete" ON storage.objects;
CREATE POLICY "payment_proofs_storage_delete"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'payment-proofs'
    AND public.is_admin_or_above()
  );

DROP POLICY IF EXISTS "public_media_select" ON storage.objects;
CREATE POLICY "public_media_select"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'public-media');

DROP POLICY IF EXISTS "public_media_admin_write" ON storage.objects;
CREATE POLICY "public_media_admin_write"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'public-media' AND public.is_admin_or_above());

DROP POLICY IF EXISTS "public_media_admin_update" ON storage.objects;
CREATE POLICY "public_media_admin_update"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'public-media' AND public.is_admin_or_above());

DROP POLICY IF EXISTS "public_media_admin_delete" ON storage.objects;
CREATE POLICY "public_media_admin_delete"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'public-media' AND public.is_admin_or_above());
