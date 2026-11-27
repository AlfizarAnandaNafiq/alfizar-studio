-- ============================================================================
-- SQL UNTUK MENJADIKAN USER SEBAGAI SUPER ADMIN
-- Ganti 'email_anda@gmail.com' dengan email yang Anda daftarkan di Alfizar Studio
-- ============================================================================

DO $$
DECLARE
  v_user_id UUID;
  v_target_email TEXT := 'admin@alfizarstudio.com'; -- Ganti dengan email Anda
BEGIN
  -- Cari ID user dari profiles
  SELECT id INTO v_user_id FROM public.profiles WHERE email = v_target_email LIMIT 1;
  
  IF v_user_id IS NOT NULL THEN
    INSERT INTO public.admin_users (user_id, role, is_active)
    VALUES (v_user_id, 'super_admin', TRUE)
    ON CONFLICT (user_id) DO UPDATE SET role = 'super_admin', is_active = TRUE;
    
    RAISE NOTICE 'User % berhasil diangkat menjadi SUPER ADMIN!', v_target_email;
  ELSE
    RAISE NOTICE 'User % belum mendaftar. Silakan Register terlebih dahulu di website.', v_target_email;
  END IF;
END $$;
