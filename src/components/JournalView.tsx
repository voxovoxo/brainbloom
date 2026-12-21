import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useJournal, JournalEntry } from '../hooks/useJournal';

interface Props {
  active: boolean;
  onLogout: () => void;
}

type SaveStatus = 'idle' | 'typing' | 'saving' | 'saved' | 'error';

const STARTERS = ['I am ', 'I am grateful for ', 'I attract ', 'I release ', 'I deserve ', 'It is already mine: '];
const AUTOSAVE_DELAY = 800;

function newId() {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = (Math.random() * 16) | 0;
        return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
      });
}

const timeOf = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

function dayLabel(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString([], {
    weekday: 'long', month: 'short', day: 'numeric',
    year: d.getFullYear() === today.getFullYear() ? undefined : 'numeric',
  });
}

export default function JournalView({ active, onLogout }: Props) {
  const { entries, loading, error, tableMissing, saveEntry, deleteEntry } = useJournal();

  const [text, setText] = useState('');
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [status, setStatus] = useState<SaveStatus>('idle');
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  // Refs mirror state so timers and flushes always see the latest values
  const textRef = useRef('');
  const idRef = useRef<string | null>(null);
  const createdRef = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);

  /** Saves the open entry. Resolves to false only if the database rejected it. */
  const save = useCallback(async (): Promise<boolean> => {
    timer.current = null;
    const content = textRef.current;
    if (!idRef.current && !content.trim()) { setStatus('idle'); return true; }
    const now = new Date().toISOString();
    if (!idRef.current) {
      idRef.current = newId();
      createdRef.current = now;
      setCurrentId(idRef.current);
    }
    setStatus('saving');
    const err = await saveEntry({ id: idRef.current, content, created_at: createdRef.current || now, updated_at: now });
    // Ignore the result if the person kept typing meanwhile; the next save reports
    if (timer.current) return true;
    if (err) { setStatus('error'); return false; }
    setStatus('saved');
    setSavedAt(now);
    return true;
  }, [saveEntry]);

  const flush = useCallback(async () => {
    if (timer.current) {
      clearTimeout(timer.current);
      await save();
    }
  }, [save]);

  // Save anything pending when the tab is hidden or closed, or the view unmounts
  useEffect(() => {
    const onHide = () => { if (document.visibilityState === 'hidden') flush(); };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('beforeunload', flush);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('beforeunload', flush);
      flush();
    };
  }, [flush]);

  // Save when switching back to Ideas; focus the page when opening the journal
  useEffect(() => {
    if (active) textarea.current?.focus();
    else flush();
  }, [active, flush]);

  const onType = (value: string) => {
    setText(value);
    textRef.current = value;
    setStatus('typing');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(save, AUTOSAVE_DELAY);
  };

  const load = (entry: JournalEntry | null) => {
    idRef.current = entry?.id ?? null;
    createdRef.current = entry?.created_at ?? null;
    textRef.current = entry?.content ?? '';
    setCurrentId(idRef.current);
    setText(textRef.current);
    setStatus('idle');
    setSavedAt(null);
    textarea.current?.focus();
  };

  // "Save reality": save now, file it in the log, and open a fresh page
  const [sealed, setSealed] = useState(false);
  const [sealing, setSealing] = useState(false);
  const sealTimer = useRef<ReturnType<typeof setTimeout>>();
  const saveReality = async () => {
    if (!textRef.current.trim() || sealing) return;
    setSealing(true);
    if (timer.current) clearTimeout(timer.current);
    const ok = await save();
    setSealing(false);
    if (!ok) return; // keep the text on screen; status shows the error
    load(null);
    setSealed(true);
    clearTimeout(sealTimer.current);
    sealTimer.current = setTimeout(() => setSealed(false), 4000);
  };
  useEffect(() => () => clearTimeout(sealTimer.current), []);
  const openEntry = async (entry: JournalEntry) => {
    await flush();
    load(entries.find(e => e.id === entry.id) ?? entry);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addStarter = (starter: string) => {
    const base = textRef.current;
    const sep = base && !base.endsWith('\n') ? '\n' : '';
    onType(base + sep + starter);
    requestAnimationFrame(() => {
      const t = textarea.current;
      if (t) { t.focus(); t.selectionStart = t.selectionEnd = t.value.length; }
    });
  };

  const remove = async (id: string) => {
    setConfirmDelete(null);
    if (id === idRef.current) {
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      load(null);
    }
    const err = await deleteEntry(id);
    if (err) alert('Could not delete entry: ' + err);
  };

  const groups = useMemo(() => {
    const out: { label: string; items: JournalEntry[] }[] = [];
    for (const e of entries) {
      const label = dayLabel(e.created_at);
      const last = out[out.length - 1];
      if (last && last.label === label) last.items.push(e);
      else out.push({ label, items: [e] });
    }
    return out;
  }, [entries]);

  const statusText = {
    idle: sealed ? '✨ Saved to your reality' : currentId ? 'Saved' : 'Autosaves as you type',
    typing: 'Writing…',
    saving: 'Saving…',
    saved: savedAt ? `Saved ✓ ${timeOf(savedAt)}` : 'Saved ✓',
    error: 'Not saved, will retry when you type',
  }[status];

  return (
    <div className="min-h-screen flex flex-col striped-bg">
      {tableMissing ? (
        <div className="bg-[#FFF0B8] px-4 py-1.5 text-center border-b border-[#F2C6D6]">
          <p className="font-sans text-xs text-[#2E3440]">
            Journal table not set up in Supabase yet (run supabase-journal-setup.sql). Entries are kept safely
            in this browser and will upload automatically once it exists.
          </p>
        </div>
      ) : error && (
        <div className="bg-red-100 px-4 py-1.5 text-center border-b border-red-200">
          <p className="font-sans text-xs text-red-700">
            Database error: {error}. Entries are being kept in this browser for now.
          </p>
        </div>
      )}

      <header className="w-full pt-14 sm:pt-8 pb-4 px-6 relative">
        <button
          onClick={onLogout}
          className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-[#FFFDF9] border border-[#F2C6D6] text-[#5C6370] hover:text-[#2E3440] font-sans text-xs shadow-sm"
        >
          Log out
        </button>
        <div className="text-center">
          <h1 className="font-hand text-4xl text-[#2E3440] tracking-wide flex items-center justify-center gap-2">
            <span>🌙</span>
            <span>Manifesting Journal</span>
          </h1>
          <p className="font-sans text-sm text-[#5C6370] mt-1">speak it softly, believe it fully</p>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center px-6 py-6">
        <div className="w-full max-w-xl mx-auto space-y-8">
          {/* Writing page */}
          <section className="bg-[#FFFDF9] rounded-2xl p-6 border border-[#E5DDF8] shadow-[0_6px_24px_rgba(140,120,214,0.10)]">
            <h2 className="font-hand text-2xl text-[#2E3440] mb-3">
              {currentId ? 'Continue your entry ✍️' : "Today's affirmations ✨"}
            </h2>

            <div className="flex flex-wrap gap-2 mb-3">
              {STARTERS.map(s => (
                <button
                  key={s}
                  onClick={() => addStarter(s)}
                  className="px-3 py-1 rounded-full bg-[#E5DDF8]/70 hover:bg-[#E5DDF8] text-[#2E3440] font-sans text-xs transition-colors"
                >
                  {s.trim()}…
                </button>
              ))}
            </div>

            <textarea
              ref={textarea}
              value={text}
              onChange={e => onType(e.target.value)}
              onBlur={flush}
              rows={8}
              placeholder={'I am worthy of everything I desire.\nMoney flows to me easily.\nI am grateful for…'}
              className="w-full resize-y rounded-xl border border-[#F2C6D6] bg-white px-4 py-3 font-hand text-xl leading-relaxed text-[#2E3440] placeholder:text-[#B8AFC9] focus:outline-none focus:ring-2 focus:ring-[#D6688E]/30"
            />

            <div className="mt-3 flex items-center justify-between gap-3">
              <p className={`font-sans text-xs ${
                status === 'error' ? 'text-red-600' : sealed && status === 'idle' ? 'text-[#D6688E] font-medium' : 'text-[#5C6370]'
              }`}>
                {statusText}
              </p>
              <button
                onClick={saveReality}
                disabled={!text.trim() || sealing}
                className="shrink-0 px-6 py-2.5 rounded-full bg-[#D6688E] hover:bg-[#C2557B] disabled:opacity-50 disabled:hover:bg-[#D6688E] text-white font-sans text-sm font-medium transition-colors shadow-sm"
              >
                {sealing ? 'Saving…' : 'Save reality ✨'}
              </button>
            </div>
          </section>

          {/* Entry log */}
          <section>
            <h2 className="font-hand text-2xl text-[#2E3440] mb-3 text-center">📖 Entry log</h2>
            {loading ? (
              <p className="text-center font-sans text-sm text-[#5C6370]">Opening your journal…</p>
            ) : entries.length === 0 ? (
              <div className="bg-[#FFFDF9] rounded-2xl p-8 border border-[#E5DDF8] text-center">
                <div className="text-3xl mb-2">🌱</div>
                <p className="font-sans text-sm text-[#5C6370]">Your first affirmation will appear here.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {groups.map(group => (
                  <div key={group.label}>
                    <p className="font-sans text-xs font-semibold uppercase tracking-wider text-[#8C78D6] mb-2">
                      {group.label}
                    </p>
                    <div className="space-y-3">
                      {group.items.map(entry => {
                        const isOpen = entry.id === currentId;
                        const edited = new Date(entry.updated_at).getTime() - new Date(entry.created_at).getTime() > 60_000;
                        return (
                          <article
                            key={entry.id}
                            className={`bg-[#FFFDF9] rounded-2xl p-5 border transition-colors ${
                              isOpen ? 'border-[#D6688E] ring-2 ring-[#D6688E]/20' : 'border-[#E5DDF8] hover:border-[#F2C6D6]'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-sans text-xs text-[#5C6370]">
                                {timeOf(entry.created_at)}
                                {edited && ` · edited ${timeOf(entry.updated_at)}`}
                                {isOpen && ' · open above'}
                              </span>
                              {confirmDelete === entry.id ? (
                                <span className="font-sans text-xs flex gap-2">
                                  <span className="text-[#5C6370]">Delete?</span>
                                  <button onClick={() => remove(entry.id)} className="text-red-600 font-medium hover:underline">Yes</button>
                                  <button onClick={() => setConfirmDelete(null)} className="text-[#5C6370] hover:underline">No</button>
                                </span>
                              ) : (
                                <span className="font-sans text-xs flex gap-3">
                                  {!isOpen && (
                                    <button onClick={() => openEntry(entry)} className="text-[#D6688E] hover:underline">Edit</button>
                                  )}
                                  <button onClick={() => setConfirmDelete(entry.id)} className="text-[#5C6370] hover:text-red-600">Delete</button>
                                </span>
                              )}
                            </div>
                            <p className="font-hand text-lg leading-relaxed text-[#2E3440] whitespace-pre-wrap break-words">
                              {entry.content.trim() || <span className="text-[#B8AFC9]">(empty)</span>}
                            </p>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
