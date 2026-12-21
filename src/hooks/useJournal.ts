import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase, supabaseConfigured } from '../lib/supabase';

export interface JournalEntry {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

// In offline mode this is the journal itself. With Supabase it only holds
// entries written while the database table was unavailable; they are
// uploaded and removed from here the next time the table is reachable.
const LS_KEY = 'brain-bloom-journal';

function loadLocal(): JournalEntry[] {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

const byNewest = (a: JournalEntry, b: JournalEntry) => b.created_at.localeCompare(a.created_at);

/** PostgREST / Postgres codes for "table does not exist" */
const isMissingTable = (err: { code?: string; message?: string }) =>
  err.code === 'PGRST205' || err.code === '42P01' || /journal_entries/.test(err.message || '');

export function useJournal() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tableMissing, setTableMissing] = useState(false);
  // true = read/write Supabase; false = keep entries in this browser
  const remote = useRef(supabaseConfigured);
  const userId = useRef('local');
  // Saves run one after another so a slow request can't overwrite newer text
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    (async () => {
      if (!supabaseConfigured || !supabase) {
        setEntries(loadLocal().sort(byNewest));
        setLoading(false);
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (session) userId.current = session.user.id;

      const { data, error: err } = await supabase
        .from('journal_entries')
        .select('*')
        .order('created_at', { ascending: false });

      if (err) {
        // Fall back to this browser so nothing typed is lost
        remote.current = false;
        setTableMissing(isMissingTable(err));
        setError(err.message);
        setEntries(loadLocal().sort(byNewest));
        setLoading(false);
        return;
      }

      // Upload anything written while the table was unavailable
      let rows: JournalEntry[] = data || [];
      const pending = loadLocal();
      if (pending.length) {
        const toUpload = pending.map(e => ({ ...e, user_id: userId.current }));
        const { error: upErr } = await supabase.from('journal_entries').upsert(toUpload);
        if (upErr) {
          setError('Could not upload entries saved in this browser: ' + upErr.message);
        } else {
          localStorage.removeItem(LS_KEY);
          const ids = new Set(toUpload.map(e => e.id));
          rows = [...toUpload, ...rows.filter(r => !ids.has(r.id))].sort(byNewest);
        }
      }
      setEntries(rows);
      setLoading(false);
    })();
  }, []);

  // Browser storage mode: mirror every change to localStorage
  useEffect(() => {
    if (!loading && !remote.current) localStorage.setItem(LS_KEY, JSON.stringify(entries));
  }, [entries, loading]);

  /** Create or update an entry. Resolves to an error message, or null on success. */
  const saveEntry = useCallback((entry: Omit<JournalEntry, 'user_id'>): Promise<string | null> => {
    const full: JournalEntry = { ...entry, user_id: userId.current };
    setEntries(prev =>
      prev.some(e => e.id === full.id)
        ? prev.map(e => (e.id === full.id ? full : e))
        : [full, ...prev].sort(byNewest),
    );
    if (!remote.current || !supabase) return Promise.resolve(null);

    const run = queue.current.then(async () => {
      const { error: err } = await supabase!.from('journal_entries').upsert(full);
      return err ? err.message : null;
    });
    queue.current = run.catch(() => null);
    return run;
  }, []);

  const deleteEntry = useCallback(async (id: string): Promise<string | null> => {
    if (remote.current && supabase) {
      await queue.current; // let any pending save for this entry finish first
      const { error: err } = await supabase.from('journal_entries').delete().eq('id', id);
      if (err) return err.message;
    }
    setEntries(prev => prev.filter(e => e.id !== id));
    return null;
  }, []);

  return { entries, loading, error, tableMissing, saveEntry, deleteEntry };
}
