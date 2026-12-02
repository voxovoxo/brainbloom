import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase, supabaseConfigured } from '../lib/supabase';
import { Idea, IdeaHistory, IdeaFormData, IdeaStatus, HistoryAction } from '../types';
import { randomColor, randomRotation, generatePosition } from '../utils/helpers';

const LS_KEY = 'brain-bloom-ideas';
const LS_HISTORY_KEY = 'brain-bloom-history';

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}
function saveLocal<T>(key: string, data: T) {
  localStorage.setItem(key, JSON.stringify(data));
}

function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

export function useIdeas() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [history, setHistory] = useState<IdeaHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>();

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    clearTimeout(toastTimer.current);
    setToast({ message, type });
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  }, []);

  const getSupabaseUserId = useCallback(async (): Promise<string | null> => {
    if (!supabase) return null;
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) return session.user.id;
    const { data, error: authErr } = await supabase.auth.signInAnonymously();
    if (authErr || !data.user) {
      showToast('Enable Anonymous Auth in Supabase (Authentication > Providers) to save ideas.', 'error');
      return null;
    }
    return data.user.id;
  }, [showToast]);

  // Load ideas
  const fetchIdeas = useCallback(async () => {
    setLoading(true);
    setError(null);
    if (supabaseConfigured && supabase) {
      await getSupabaseUserId();
      const { data, error: err } = await supabase.from('ideas').select('*').order('created_at', { ascending: false });
      if (err) { setError(err.message); setLoading(false); return; }
      setIdeas(data || []);
      const { data: hist } = await supabase.from('idea_history').select('*').order('changed_at', { ascending: true });
      setHistory(hist || []);
    } else {
      setIdeas(loadLocal<Idea[]>(LS_KEY, []));
      setHistory(loadLocal<IdeaHistory[]>(LS_HISTORY_KEY, []));
    }
    setLoading(false);
  }, [getSupabaseUserId]);

  useEffect(() => { fetchIdeas(); }, [fetchIdeas]);

  const persistLocal = useCallback((updatedIdeas: Idea[], updatedHistory: IdeaHistory[]) => {
    if (!supabaseConfigured) {
      saveLocal(LS_KEY, updatedIdeas);
      saveLocal(LS_HISTORY_KEY, updatedHistory);
    }
  }, []);

  const addHistory = useCallback(async (
    ideaId: string | null,
    opts: {
      action: HistoryAction;
      ideaTitle: string;
      oldStatus: IdeaStatus | null;
      newStatus: IdeaStatus;
      details?: Record<string, unknown> | null;
      userId?: string;
    },
    currentHistory: IdeaHistory[],
  ): Promise<IdeaHistory[]> => {
    const uid = supabaseConfigured && supabase ? (await getSupabaseUserId()) || opts.userId || 'local' : (opts.userId || 'local');
    const entry: IdeaHistory = {
      id: uuid(),
      idea_id: ideaId,
      user_id: uid,
      action: opts.action,
      idea_title: opts.ideaTitle,
      old_status: opts.oldStatus,
      new_status: opts.newStatus,
      details: opts.details ?? null,
      changed_at: new Date().toISOString(),
    };
    if (supabaseConfigured && supabase) {
      const { error: histErr } = await supabase.from('idea_history').insert(entry);
      if (histErr) {
        console.error('Failed to save idea history:', histErr);
        showToast('History log failed: ' + histErr.message, 'error');
      }
    }
    return [...currentHistory, entry];
  }, [showToast, getSupabaseUserId]);

  // Create idea
  const createIdea = useCallback(async (form: IdeaFormData) => {
    let userId = 'local';
    if (supabaseConfigured && supabase) {
      const uid = await getSupabaseUserId();
      if (!uid) return;
      userId = uid;
    }

    const pos = generatePosition(ideas.length);
    const newIdea: Idea = {
      id: uuid(),
      user_id: userId,
      title: form.title,
      description: form.description || null,
      category: form.category || 'Uncategorized',
      status: 'Inbox',
      priority: form.priority || null,
      inspiration_url: form.inspiration_url || null,
      canvas_x: pos.x,
      canvas_y: pos.y,
      rotation: randomRotation(),
      note_color: randomColor(),
      is_favorite: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      completed_at: null,
    };

    if (supabaseConfigured && supabase) {
      const { error: err } = await supabase.from('ideas').insert(newIdea);
      if (err) { showToast('Failed to save idea: ' + err.message, 'error'); return; }
    }

    const updatedIdeas = [newIdea, ...ideas];
    const updatedHistory = await addHistory(
      newIdea.id,
      {
        action: 'created',
        ideaTitle: newIdea.title,
        oldStatus: null,
        newStatus: 'Inbox',
        details: { title: newIdea.title, description: newIdea.description },
        userId,
      },
      history,
    );
    setIdeas(updatedIdeas);
    setHistory(updatedHistory);
    persistLocal(updatedIdeas, updatedHistory);
    showToast('Spark successfully caught! ✨');
  }, [ideas, history, addHistory, persistLocal, showToast, getSupabaseUserId]);

  // Update idea
  const updateIdea = useCallback(async (id: string, updates: Partial<Idea>) => {
    const existing = ideas.find(i => i.id === id);
    if (!existing) return;

    const updatedData = { ...updates, updated_at: new Date().toISOString() };
    if (supabaseConfigured && supabase) {
      const { data: updatedRows, error: err } = await supabase
        .from('ideas')
        .update(updatedData)
        .eq('id', id)
        .select();
      if (err) { showToast('Failed to update: ' + err.message, 'error'); return; }
      if (!updatedRows || updatedRows.length === 0) {
        showToast('Database did not update the idea (missing UPDATE RLS policy on ideas).', 'error');
        return;
      }
    }

    let updatedHistory = history;
    const isCompleting = updates.status === 'Done' && existing.status !== 'Done';
    const isStatusChange = updates.status && updates.status !== existing.status;
    const editChanges: Record<string, { from: unknown; to: unknown }> = {};
    if (updates.title !== undefined && updates.title !== existing.title) {
      editChanges.title = { from: existing.title, to: updates.title };
    }
    if (updates.description !== undefined && updates.description !== existing.description) {
      editChanges.description = { from: existing.description, to: updates.description };
    }

    if (isCompleting) {
      updatedHistory = await addHistory(
        id,
        {
          action: 'completed',
          ideaTitle: updates.title ?? existing.title,
          oldStatus: existing.status,
          newStatus: 'Done',
          details: { completed_at: updatedData.completed_at ?? updatedData.updated_at },
          userId: existing.user_id,
        },
        updatedHistory,
      );
    } else if (isStatusChange && updates.status) {
      updatedHistory = await addHistory(
        id,
        {
          action: 'status_changed',
          ideaTitle: updates.title ?? existing.title,
          oldStatus: existing.status,
          newStatus: updates.status,
          userId: existing.user_id,
        },
        updatedHistory,
      );
    }

    if (Object.keys(editChanges).length > 0) {
      updatedHistory = await addHistory(
        id,
        {
          action: 'edited',
          ideaTitle: updates.title ?? existing.title,
          oldStatus: existing.status,
          newStatus: updates.status ?? existing.status,
          details: { changes: editChanges, edited_at: updatedData.updated_at },
          userId: existing.user_id,
        },
        updatedHistory,
      );
    }

    setHistory(updatedHistory);

    const updatedIdeas = ideas.map(i => i.id === id ? { ...i, ...updatedData } : i);
    setIdeas(updatedIdeas);
    persistLocal(updatedIdeas, updatedHistory);
  }, [ideas, history, addHistory, persistLocal, showToast]);

  // Complete idea
  const completeIdea = useCallback(async (id: string) => {
    const now = new Date().toISOString();
    await updateIdea(id, { status: 'Done' as IdeaStatus, completed_at: now });
    showToast('Look at you, turning thoughts into things! ✨');
  }, [updateIdea, showToast]);

  // Park idea
  const parkIdea = useCallback(async (id: string) => {
    await updateIdea(id, { status: 'Parked' as IdeaStatus });
    showToast('This idea is taking a tiny nap. 😴');
  }, [updateIdea, showToast]);

  // Delete idea (preserves audit logs in idea_history)
  const deleteIdea = useCallback(async (id: string) => {
    const existing = ideas.find(i => i.id === id);
    const deletedAt = new Date().toISOString();

    let updatedHistory = history;
    if (existing) {
      updatedHistory = await addHistory(
        id,
        {
          action: 'deleted',
          ideaTitle: existing.title,
          oldStatus: existing.status,
          newStatus: existing.status,
          details: {
            deleted_at: deletedAt,
            title: existing.title,
            description: existing.description,
          },
          userId: existing.user_id,
        },
        history,
      );
    }

    if (supabaseConfigured && supabase) {
      const { data: deletedRows, error: err } = await supabase.from('ideas').delete().eq('id', id).select();
      if (err) { showToast('Failed to delete: ' + err.message, 'error'); return; }
      if (!deletedRows || deletedRows.length === 0) {
        showToast('Database did not delete the idea (check DELETE RLS policy on ideas).', 'error');
        return;
      }
    }

    const updatedIdeas = ideas.filter(i => i.id !== id);
    setIdeas(updatedIdeas);
    setHistory(updatedHistory);
    persistLocal(updatedIdeas, updatedHistory);
    showToast('Spark released into the void ✨');
  }, [ideas, history, addHistory, persistLocal, showToast]);

  // Update position
  const updatePosition = useCallback(async (id: string, x: number, y: number) => {
    const updatedIdeas = ideas.map(i => i.id === id ? { ...i, canvas_x: x, canvas_y: y } : i);
    setIdeas(updatedIdeas);
    if (supabaseConfigured && supabase) {
      await supabase.from('ideas').update({ canvas_x: x, canvas_y: y }).eq('id', id);
    } else {
      saveLocal(LS_KEY, updatedIdeas);
    }
  }, [ideas]);

  // Toggle favorite
  const toggleFavorite = useCallback(async (id: string) => {
    const idea = ideas.find(i => i.id === id);
    if (!idea) return;
    await updateIdea(id, { is_favorite: !idea.is_favorite });
  }, [ideas, updateIdea]);

  // Get history for an idea
  const getIdeaHistory = useCallback((ideaId: string): IdeaHistory[] => {
    return history.filter(h => h.idea_id === ideaId);
  }, [history]);

  // Random idea
  const getRandomIdea = useCallback((includeCompleted = false): Idea | null => {
    const pool = includeCompleted ? ideas : ideas.filter(i => i.status !== 'Done');
    if (pool.length === 0) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  }, [ideas]);

  return {
    ideas, history, loading, error, toast, setToast,
    createIdea, updateIdea, completeIdea, parkIdea, deleteIdea,
    updatePosition, toggleFavorite, getIdeaHistory, getRandomIdea,
    showToast, supabaseConfigured,
  };
}
