import { useState, useEffect, useCallback } from 'react';
import { supabase, supabaseConfigured } from '../lib/supabase';

// The only account. Username "voxo" maps to this Supabase email.
const OWNER_USERNAME = 'voxo';
const OWNER_EMAIL = 'voxo@brainbloom.app';

// Offline fallback (no Supabase): SHA-256 of "brainbloom:<username>:<password>".
// Only the hash lives in the code, never the password.
const LOCAL_PASSWORD_HASH = '6fb8271a955bb65fa687bb0e504fed07c45d0c3acd5249c48ae1d22d71d014ad';
const LOCAL_SESSION_KEY = 'brain-bloom-session';

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

export function useAuth() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (supabaseConfigured && supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        // Anonymous sessions from the old app don't count as logged in
        const ok = !!session && !session.user.is_anonymous;
        if (session && !ok) supabase!.auth.signOut();
        setLoggedIn(ok);
        setChecking(false);
      });
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setLoggedIn(!!session && !session.user.is_anonymous);
      });
      return () => subscription.unsubscribe();
    }
    setLoggedIn(localStorage.getItem(LOCAL_SESSION_KEY) === LOCAL_PASSWORD_HASH);
    setChecking(false);
  }, []);

  const login = useCallback(async (username: string, password: string): Promise<string | null> => {
    if (username.trim().toLowerCase() !== OWNER_USERNAME) return 'Wrong username or password';

    if (supabaseConfigured && supabase) {
      const { error } = await supabase.auth.signInWithPassword({ email: OWNER_EMAIL, password });
      if (error) {
        // Only hide the details for bad credentials; show setup problems as-is
        if (error.code === 'invalid_credentials') return 'Wrong username or password';
        return `Login failed: ${error.message}`;
      }
      setLoggedIn(true);
      return null;
    }

    const hash = await sha256(`brainbloom:${OWNER_USERNAME}:${password}`);
    if (hash !== LOCAL_PASSWORD_HASH) return 'Wrong username or password';
    localStorage.setItem(LOCAL_SESSION_KEY, hash);
    setLoggedIn(true);
    return null;
  }, []);

  const logout = useCallback(async () => {
    if (supabaseConfigured && supabase) await supabase.auth.signOut();
    localStorage.removeItem(LOCAL_SESSION_KEY);
    setLoggedIn(false);
  }, []);

  return { loggedIn, checking, login, logout };
}
