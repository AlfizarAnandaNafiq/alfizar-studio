-- ============================================================================
-- ALFIZAR STUDIO - 002_rls_policies.sql
-- Row Level Security (RLS), Role Helper Functions, and Anti-Tampering Guards
-- ============================================================================

-- ============================================================================
-- SECURITY DEFINER HELPER FUNCTIONS (Prevent recursive RLS issues)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_admin_role(check_user_id UUID DEFAULT auth.uid())
RETURNS public.admin_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
  FROM public.admin_users
  WHERE user_id = check_user_id
    AND is_active = TRUE
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_admin(check_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = check_user_id
      AND is_active = TRUE
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin_or_above(check_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = check_user_id
      AND is_active = TRUE
      AND role IN ('admin', 'super_admin')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin(check_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = check_user_id
      AND is_active = TRUE
      AND role = 'super_admin'
  );
$$;

-- ============================================================================
-- ANTI-TAMPERING TRIGGERS
-- Customers MUST NEVER alter final_price, quoted_price, payment_status, status
-- ============================================================================

CREATE OR REPLACE FUNCTION public.guard_order_customer_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Allow service_role (auth.uid() IS NULL in SQL/migrations/server) or active admins
  IF auth.uid() IS NULL OR public.is_admin(auth.uid()) THEN
    RETURN NEW;
  END IF;

  -- Allow transition of payment_status to 'pending_verification' when customer submits payment proof
  IF OLD.payment_status = 'unpaid' AND NEW.payment_status = 'pending_verification' THEN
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

    RETURN NEW;
  END IF;

  -- Block customer from modifying protected commercial or workflow columns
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

DROP TRIGGER IF EXISTS trg_guard_order_customer_update ON public.orders;
CREATE TRIGGER trg_guard_order_customer_update
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.guard_order_customer_update();

CREATE OR REPLACE FUNCTION public.guard_payment_customer_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR public.is_admin(auth.uid()) THEN
    RETURN NEW;
  END IF;

  IF NEW.amount IS DISTINCT FROM OLD.amount
    OR NEW.order_id IS DISTINCT FROM OLD.order_id
    OR NEW.customer_id IS DISTINCT FROM OLD.customer_id
    OR NEW.invoice_number IS DISTINCT FROM OLD.invoice_number
    OR NEW.verified_by IS DISTINCT FROM OLD.verified_by
    OR NEW.verified_at IS DISTINCT FROM OLD.verified_at
    OR NEW.admin_notes IS DISTINCT FROM OLD.admin_notes
    OR NEW.status IN ('verified', 'refunded', 'rejected')
  THEN
    RAISE EXCEPTION 'Unauthorized: Customers cannot verify payments or modify invoice amount.'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_payment_customer_update ON public.payments;
CREATE TRIGGER trg_guard_payment_customer_update
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.guard_payment_customer_update();

-- ============================================================================
-- ENABLE RLS ON ALL 14 TABLES + SEQUENCE TABLE
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_number_sequences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_contents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 1. PROFILES POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_own_or_admin"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id OR public.is_admin_or_above())
  WITH CHECK (auth.uid() = id OR public.is_admin_or_above());

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id OR public.is_super_admin());

DROP POLICY IF EXISTS "profiles_delete_super_admin" ON public.profiles;
CREATE POLICY "profiles_delete_super_admin"
  ON public.profiles FOR DELETE
  USING (public.is_super_admin());

-- ============================================================================
-- 2. ADMIN_USERS POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "admin_users_select_self_or_admin" ON public.admin_users;
CREATE POLICY "admin_users_select_self_or_admin"
  ON public.admin_users FOR SELECT
  USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "admin_users_manage_super_admin" ON public.admin_users;
CREATE POLICY "admin_users_manage_super_admin"
  ON public.admin_users FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- ============================================================================
-- 3. CATEGORIES POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "categories_public_read" ON public.categories;
CREATE POLICY "categories_public_read"
  ON public.categories FOR SELECT
  USING ((is_active = TRUE AND deleted_at IS NULL) OR public.is_admin());

DROP POLICY IF EXISTS "categories_admin_write" ON public.categories;
CREATE POLICY "categories_admin_write"
  ON public.categories FOR ALL
  USING (public.is_admin_or_above())
  WITH CHECK (public.is_admin_or_above());

-- ============================================================================
-- 4. SERVICES POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "services_public_read" ON public.services;
CREATE POLICY "services_public_read"
  ON public.services FOR SELECT
  USING ((is_active = TRUE AND deleted_at IS NULL) OR public.is_admin());

DROP POLICY IF EXISTS "services_admin_write" ON public.services;
CREATE POLICY "services_admin_write"
  ON public.services FOR ALL
  USING (public.is_admin_or_above())
  WITH CHECK (public.is_admin_or_above());

-- ============================================================================
-- 5. PACKAGES POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "packages_public_read" ON public.packages;
CREATE POLICY "packages_public_read"
  ON public.packages FOR SELECT
  USING ((is_active = TRUE AND deleted_at IS NULL) OR public.is_admin());

DROP POLICY IF EXISTS "packages_admin_write" ON public.packages;
CREATE POLICY "packages_admin_write"
  ON public.packages FOR ALL
  USING (public.is_admin_or_above())
  WITH CHECK (public.is_admin_or_above());

-- ============================================================================
-- 6. PROMOTIONS POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "promotions_read_active_or_admin" ON public.promotions;
CREATE POLICY "promotions_read_active_or_admin"
  ON public.promotions FOR SELECT
  USING (
    (
      is_active = TRUE
      AND deleted_at IS NULL
      AND (starts_at IS NULL OR starts_at <= NOW())
      AND (expires_at IS NULL OR expires_at >= NOW())
    )
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "promotions_admin_write" ON public.promotions;
CREATE POLICY "promotions_admin_write"
  ON public.promotions FOR ALL
  USING (public.is_admin_or_above())
  WITH CHECK (public.is_admin_or_above());

-- ============================================================================
-- 7. ORDERS POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "orders_select_own_or_admin" ON public.orders;
CREATE POLICY "orders_select_own_or_admin"
  ON public.orders FOR SELECT
  USING (
    (customer_id = auth.uid() AND deleted_at IS NULL)
    OR public.is_admin()
  );

-- Direct insert is allowed for admins; customers create via create_booking_order RPC
DROP POLICY IF EXISTS "orders_insert_admin" ON public.orders;
CREATE POLICY "orders_insert_admin"
  ON public.orders FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "orders_update_own_notes_or_admin" ON public.orders;
CREATE POLICY "orders_update_own_notes_or_admin"
  ON public.orders FOR UPDATE
  USING (
    (customer_id = auth.uid() AND deleted_at IS NULL)
    OR public.is_admin()
  )
  WITH CHECK (
    (customer_id = auth.uid() AND deleted_at IS NULL)
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "orders_delete_super_admin" ON public.orders;
CREATE POLICY "orders_delete_super_admin"
  ON public.orders FOR DELETE
  USING (public.is_super_admin());

-- ============================================================================
-- 8. ORDER_FILES POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "order_files_select_own_or_admin" ON public.order_files;
CREATE POLICY "order_files_select_own_or_admin"
  ON public.order_files FOR SELECT
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_files.order_id
        AND o.customer_id = auth.uid()
        AND o.deleted_at IS NULL
    )
  );

DROP POLICY IF EXISTS "order_files_insert_own_or_admin" ON public.order_files;
CREATE POLICY "order_files_insert_own_or_admin"
  ON public.order_files FOR INSERT
  WITH CHECK (
    uploaded_by = auth.uid()
    AND (
      public.is_admin()
      OR (
        file_category IN ('brief', 'reference', 'revision', 'other')
        AND EXISTS (
          SELECT 1 FROM public.orders o
          WHERE o.id = order_files.order_id
            AND o.customer_id = auth.uid()
            AND o.deleted_at IS NULL
        )
      )
    )
  );

DROP POLICY IF EXISTS "order_files_delete_admin" ON public.order_files;
CREATE POLICY "order_files_delete_admin"
  ON public.order_files FOR DELETE
  USING (public.is_admin_or_above());

-- ============================================================================
-- 9. ORDER_STATUS_HISTORY POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "order_status_history_select_own_or_admin" ON public.order_status_history;
CREATE POLICY "order_status_history_select_own_or_admin"
  ON public.order_status_history FOR SELECT
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_status_history.order_id
        AND o.customer_id = auth.uid()
        AND o.deleted_at IS NULL
    )
  );

DROP POLICY IF EXISTS "order_status_history_insert_admin" ON public.order_status_history;
CREATE POLICY "order_status_history_insert_admin"
  ON public.order_status_history FOR INSERT
  WITH CHECK (public.is_admin());

-- ============================================================================
-- 10. PAYMENTS POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "payments_select_own_or_admin" ON public.payments;
CREATE POLICY "payments_select_own_or_admin"
  ON public.payments FOR SELECT
  USING (customer_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "payments_insert_admin" ON public.payments;
CREATE POLICY "payments_insert_admin"
  ON public.payments FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "payments_update_admin" ON public.payments;
CREATE POLICY "payments_update_admin"
  ON public.payments FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "payments_delete_super_admin" ON public.payments;
CREATE POLICY "payments_delete_super_admin"
  ON public.payments FOR DELETE
  USING (public.is_super_admin());

-- ============================================================================
-- 11. PORTFOLIO POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "portfolio_public_read" ON public.portfolio;
CREATE POLICY "portfolio_public_read"
  ON public.portfolio FOR SELECT
  USING ((is_published = TRUE AND deleted_at IS NULL) OR public.is_admin());

DROP POLICY IF EXISTS "portfolio_admin_write" ON public.portfolio;
CREATE POLICY "portfolio_admin_write"
  ON public.portfolio FOR ALL
  USING (public.is_admin_or_above())
  WITH CHECK (public.is_admin_or_above());

-- ============================================================================
-- 12. TESTIMONIALS POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "testimonials_public_read" ON public.testimonials;
CREATE POLICY "testimonials_public_read"
  ON public.testimonials FOR SELECT
  USING ((is_published = TRUE AND deleted_at IS NULL) OR public.is_admin());

DROP POLICY IF EXISTS "testimonials_customer_insert" ON public.testimonials;
CREATE POLICY "testimonials_customer_insert"
  ON public.testimonials FOR INSERT
  WITH CHECK (
    public.is_admin_or_above()
    OR (customer_id = auth.uid() AND is_published = FALSE AND is_featured = FALSE)
  );

DROP POLICY IF EXISTS "testimonials_admin_update_delete" ON public.testimonials;
CREATE POLICY "testimonials_admin_update_delete"
  ON public.testimonials FOR UPDATE
  USING (public.is_admin_or_above())
  WITH CHECK (public.is_admin_or_above());

DROP POLICY IF EXISTS "testimonials_admin_delete" ON public.testimonials;
CREATE POLICY "testimonials_admin_delete"
  ON public.testimonials FOR DELETE
  USING (public.is_admin_or_above());

-- ============================================================================
-- 13. SITE_CONTENTS POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "site_contents_public_read" ON public.site_contents;
CREATE POLICY "site_contents_public_read"
  ON public.site_contents FOR SELECT
  USING (is_published = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "site_contents_admin_write" ON public.site_contents;
CREATE POLICY "site_contents_admin_write"
  ON public.site_contents FOR ALL
  USING (public.is_admin_or_above())
  WITH CHECK (public.is_admin_or_above());

-- ============================================================================
-- 14. NOTIFICATIONS POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "notifications_select_own_or_admin" ON public.notifications;
CREATE POLICY "notifications_select_own_or_admin"
  ON public.notifications FOR SELECT
  USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "notifications_update_own" ON public.notifications;
CREATE POLICY "notifications_update_own"
  ON public.notifications FOR UPDATE
  USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "notifications_insert_admin" ON public.notifications;
CREATE POLICY "notifications_insert_admin"
  ON public.notifications FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "notifications_delete_own_or_admin" ON public.notifications;
CREATE POLICY "notifications_delete_own_or_admin"
  ON public.notifications FOR DELETE
  USING (user_id = auth.uid() OR public.is_admin_or_above());
