-- ============================================
-- Brain Bloom — Single-owner login setup (user: voxo)
-- ============================================
-- Run this ONCE in the Supabase SQL Editor, AFTER supabase-setup.sql.
--
-- What it does:
--   1. Creates the login account "voxo" (stored as voxo@brainbloom.app).
--      The password is stored ONLY as a bcrypt hash — no plaintext anywhere.
--   2. Moves every existing idea + history row (which currently belong to
--      various anonymous browser sessions) onto the voxo account, so after
--      logging in you see ALL your saved data.
--
-- Safe to re-run: it reuses the account if it already exists.

DO $$
DECLARE
  v_email  TEXT := 'voxo@brainbloom.app';
  -- bcrypt hash (cost 10) of the password
  v_hash   TEXT := '$2a$10$BzvzXAz/vLMXpvqNaoPy2u4PPuxQydg5h2evNyN87ldO0Kf.Wjok6';
  v_uid    UUID;
BEGIN
  SELECT id INTO v_uid FROM auth.users WHERE email = v_email;

  IF v_uid IS NULL THEN
    v_uid := gen_random_uuid();

    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      v_email, v_hash,
      NOW(), '{"provider":"email","providers":["email"]}', '{"username":"voxo"}',
      NOW(), NOW(),
      '', '', '', ''
    );

    INSERT INTO auth.identities (
      id, user_id, provider_id, identity_data, provider,
      last_sign_in_at, created_at, updated_at
    ) VALUES (
      gen_random_uuid(), v_uid, v_uid::text,
      jsonb_build_object('sub', v_uid::text, 'email', v_email, 'email_verified', true),
      'email', NOW(), NOW(), NOW()
    );
  ELSE
    -- Account exists: make sure the password hash is the current one
    UPDATE auth.users SET encrypted_password = v_hash, updated_at = NOW() WHERE id = v_uid;
  END IF;

  -- Claim ALL existing data for voxo
  UPDATE public.ideas        SET user_id = v_uid WHERE user_id <> v_uid;
  UPDATE public.idea_history SET user_id = v_uid WHERE user_id <> v_uid;

  RAISE NOTICE 'voxo user id: %', v_uid;
END $$;

-- Check: everything should now belong to voxo
SELECT u.email, COUNT(i.id) AS ideas
FROM public.ideas i JOIN auth.users u ON u.id = i.user_id
GROUP BY u.email;

-- OPTIONAL cleanup (run separately, only after confirming the counts above):
-- the old anonymous users no longer own any data.
-- DELETE FROM auth.users WHERE is_anonymous = true;
