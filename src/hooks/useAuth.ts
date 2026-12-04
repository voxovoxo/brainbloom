import { useState, useEffect, useCallback } from 'react';
import { supabase, supabaseConfigured } from '../lib/supabase';

export interface AuthUser {
  id: string;
  name: string;
}

const LS_USER_KEY = 'brain-bloom-local-user';

function toAuthEmail(name: string): string {
  const clean = name.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
  return `${clean}@brainbloom.app`;
}

function extractName(email?: string | null, metadata?: Record<string, unknown>): string {
  if (typeof metadata?.username === 'string' && metadata.username.trim()) {
    return metadata.username.trim();
  }
  if (email) return email.split('@')[0];
  return 'User';
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabaseConfigured || !supabase) {
      try {
        const raw = localStorage.getItem(LS_USER_KEY);
        if (raw) setUser(JSON.parse(raw));
      } catch {
        // ignore
      }
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user && !session.user.is_anonymous) {
        setUser({
          id: session.user.id,
          name: extractName(session.user.email, session.user.user_metadata),
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user && !session.user.is_anonymous) {
        setUser({
          id: session.user.id,
          name: extractName(session.user.email, session.user.user_metadata),
        });
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (name: string, password: string): Promise<boolean> => {
    setError(null);
    const trimmed = name.trim();
    if (!trimmed || !password) {
      setError('Please enter both your name and password.');
      return false;
    }

    if (!supabaseConfigured || !supabase) {
      const localUser: AuthUser = { id: `local-${trimmed.toLowerCase()}`, name: trimmed };
      localStorage.setItem(LS_USER_KEY, JSON.stringify(localUser));
      setUser(localUser);
      return true;
    }

    const { data, error: err } = await supabase.auth.signInWithPassword({
      email: toAuthEmail(trimmed),
      password,
    });

    if (err) {
      if (err.message.toLowerCase().includes('email not confirmed')) {
        setError('Account not confirmed yet. Please disable "Confirm email" in Supabase Authentication > Providers > Email.');
      } else {
        setError('Invalid name or password.');
      }
      return false;
    }

    if (data.user) {
      setUser({
        id: data.user.id,
        name: extractName(data.user.email, data.user.user_metadata),
      });
    }
    return true;
  }, []);

  const signUp = useCallback(async (name: string, password: string): Promise<boolean> => {
    setError(null);
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Name must be at least 2 characters.');
      return false;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return false;
    }

    if (!supabaseConfigured || !supabase) {
      const localUser: AuthUser = { id: `local-${trimmed.toLowerCase()}`, name: trimmed };
      localStorage.setItem(LS_USER_KEY, JSON.stringify(localUser));
      setUser(localUser);
      return true;
    }

    const { data, error: err } = await supabase.auth.signUp({
      email: toAuthEmail(trimmed),
      password,
      options: { data: { username: trimmed } },
    });

    if (err) {
      setError(err.message);
      return false;
    }

    if (!data.session) {
      setError('Account created! Please disable "Confirm email" in Supabase Authentication > Providers > Email to log in directly.');
      return false;
    }

    if (data.user) {
      setUser({
        id: data.user.id,
        name: extractName(data.user.email, data.user.user_metadata),
      });
    }
    return true;
  }, []);

  const signOut = useCallback(async () => {
    setError(null);
    if (!supabaseConfigured || !supabase) {
      localStorage.removeItem(LS_USER_KEY);
      setUser(null);
      return;
    }
    await supabase.auth.signOut();
    setUser(null);
  }, []);

  return { user, loading, error, setError, signIn, signUp, signOut };
}
