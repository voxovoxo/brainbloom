import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase, supabaseConfigured } from '../lib/supabase';

export interface JournalEntry {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

const LS_KEY = 'brain-bloom-journal';

function loadLocal(): JournalEntry[] {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

const byNewest = (a: JournalEntry, b: JournalEntry) => b.created_at.localeCompare(a.created_at);

export function useJournal() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const userId = useRef('local');
  // Saves run one after another so a slow request can't overwrite newer text
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    (async () => {
      if (supabaseConfigured && supabase) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) userId.current = session.user.id;
        const { data, error: err } = await supabase
          .from('journal_entries')
          .select('*')
          .order('created_at', { ascending: false });
        if (err) setError(err.message);
        else setEntries(data || []);
      } else {
        setEntries(loadLocal().sort(byNewest));
      }
      setLoading(false);
    })();
  }, []);

  // Offline mode: mirror every change to localStorage
  useEffect(() => {
    if (!loading && !supabaseConfigured) localStorage.setItem(LS_KEY, JSON.stringify(entries));
  }, [entries, loading]);

  /** Create or update an entry. Resolves to an error message, or null on success. */
  const saveEntry = useCallback((entry: Omit<JournalEntry, 'user_id'>): Promise<string | null> => {
    const full: JournalEntry = { ...entry, user_id: userId.current };
    setEntries(prev =>
      prev.some(e => e.id === full.id)
        ? prev.map(e => (e.id === full.id ? full : e))
        : [full, ...prev].sort(byNewest),
    );
    if (!supabaseConfigured || !supabase) return Promise.resolve(null);

    const run = queue.current.then(async () => {
      const { error: err } = await supabase!.from('journal_entries').upsert(full);
      return err ? err.message : null;
    });
    queue.current = run.catch(() => null);
    return run;
  }, []);

  const deleteEntry = useCallback(async (id: string): Promise<string | null> => {
    if (supabaseConfigured && supabase) {
      await queue.current; // let any pending save for this entry finish first
      const { error: err } = await supabase.from('journal_entries').delete().eq('id', id);
      if (err) return err.message;
    }
    setEntries(prev => prev.filter(e => e.id !== id));
    return null;
  }, []);

  return { entries, loading, error, saveEntry, deleteEntry };
}
