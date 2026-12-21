import React, { useState, useMemo } from 'react';
import { useIdeas } from './hooks/useIdeas';
import { Idea } from './types';
import Navbar from './components/Navbar';
import IdeaNote from './components/IdeaNote';
import IdeaModal from './components/IdeaModal';
import DeleteModal from './components/DeleteModal';
import ArchiveView from './components/ArchiveView';
import Toast from './components/Toast';
import LoginScreen from './components/LoginScreen';
import JournalView from './components/JournalView';
import ModeSwitch, { AppMode } from './components/ModeSwitch';
import { useAuth } from './hooks/useAuth';

const MODE_KEY = 'brain-bloom-mode';

export default function App() {
  const { loggedIn, checking, login, logout } = useAuth();
  const [mode, setMode] = useState<AppMode>(() =>
    localStorage.getItem(MODE_KEY) === 'journal' ? 'journal' : 'ideas'
  );
  const changeMode = (m: AppMode) => {
    setMode(m);
    localStorage.setItem(MODE_KEY, m);
    window.scrollTo({ top: 0 });
  };

  if (checking) return <div className="min-h-screen striped-bg" />;
  if (!loggedIn) return <LoginScreen onLogin={login} />;
  return (
    <div className="relative">
      <ModeSwitch mode={mode} onChange={changeMode} />
      {/* Both stay mounted so switching is instant and nothing reloads */}
      <div hidden={mode !== 'ideas'}>
        <IdeaBoard onLogout={logout} />
      </div>
      <div hidden={mode !== 'journal'}>
        <JournalView active={mode === 'journal'} onLogout={logout} />
      </div>
      {/* Room so the floating phone switch never covers the last item */}
      <div className="h-16 sm:hidden striped-bg" />
    </div>
  );
}

function IdeaBoard({ onLogout }: { onLogout: () => void }) {
  const {
    ideas,
    loading,
    error,
    toast,
    setToast,
    createIdea,
    updateIdea,
    completeIdea,
    deleteIdea,
    showToast,
    supabaseConfigured,
  } = useIdeas();

  const [activeTab, setActiveTab] = useState<'active' | 'completed'>('active');
  const [showCreate, setShowCreate] = useState(false);
  const [editingIdea, setEditingIdea] = useState<Idea | null>(null);
  const [ideaToDelete, setIdeaToDelete] = useState<Idea | null>(null);

  const activeIdeas = useMemo(
    () => ideas.filter(i => i.status !== 'Done' && i.status !== 'Parked'),
    [ideas]
  );

  const completedIdeas = useMemo(
    () => ideas.filter(i => i.status === 'Done'),
    [ideas]
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center striped-bg">
        <div className="bg-[#FFFDF9] px-8 py-6 rounded-2xl border border-[#F2C6D6] shadow-sm text-center">
          <div className="text-4xl mb-2 animate-bounce">🌷</div>
          <p className="font-hand text-xl text-[#2E3440]">Watering your thought garden...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col striped-bg">
      {!supabaseConfigured && (
        <div className="bg-[#FFF0B8] px-4 py-1.5 text-center border-b border-[#F2C6D6]">
          <p className="font-sans text-xs text-[#2E3440]">
            Supabase env vars missing (`VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY`) — saving to localStorage only.
          </p>
        </div>
      )}
      {error && (
        <div className="bg-red-100 px-4 py-1.5 text-center border-b border-red-200">
          <p className="font-sans text-xs text-red-700">Database error: {error}</p>
        </div>
      )}
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onAddIdea={() => setShowCreate(true)}
        onLogout={onLogout}
        activeCount={activeIdeas.length}
        completedCount={completedIdeas.length}
      />

      {/* Centered, spacious main workspace */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-10">
        <div className="w-full max-w-xl mx-auto">
          {activeTab === 'active' ? (
            activeIdeas.length === 0 ? (
              <div className="bg-[#FFFDF9] rounded-2xl p-10 border border-[#F2C6D6]/80 shadow-[0_6px_24px_rgba(214,104,142,0.08)] text-center max-w-md mx-auto">
                <div className="text-4xl mb-3">🌱</div>
                <h2 className="font-hand text-2xl text-[#2E3440] mb-1">
                  Your garden is quiet
                </h2>
                <p className="font-sans text-sm text-[#5C6370] mb-5">
                  Catch your first spark whenever a thought pops up.
                </p>
                <button
                  onClick={() => setShowCreate(true)}
                  className="px-6 py-2.5 rounded-full bg-[#D6688E] hover:bg-[#C2557B] text-white font-sans text-sm font-medium transition-colors shadow-sm"
                >
                  + Catch a spark ✨
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {activeIdeas.map(idea => (
                  <IdeaNote
                    key={idea.id}
                    idea={idea}
                    onComplete={completeIdea}
                    onEdit={setEditingIdea}
                    onDelete={setIdeaToDelete}
                  />
                ))}
              </div>
            )
          ) : (
            <ArchiveView
              ideas={ideas}
              onDelete={setIdeaToDelete}
            />
          )}
        </div>
      </main>

      {/* Create modal */}
      {showCreate && (
        <IdeaModal
          onClose={() => setShowCreate(false)}
          onSave={createIdea}
        />
      )}

      {/* Edit modal */}
      {editingIdea && (
        <IdeaModal
          heading="Edit spark ✏️"
          submitLabel="Save Changes ✨"
          initial={{
            title: editingIdea.title,
            description: editingIdea.description || '',
          }}
          onClose={() => setEditingIdea(null)}
          onSave={(form) => {
            updateIdea(editingIdea.id, {
              title: form.title,
              description: form.description || null,
            });
            showToast('Spark updated! ✨');
          }}
        />
      )}

      {/* Delete confirmation modal */}
      {ideaToDelete && (
        <DeleteModal
          title={ideaToDelete.title}
          onClose={() => setIdeaToDelete(null)}
          onConfirm={() => deleteIdea(ideaToDelete.id)}
        />
      )}

      {/* Toast */}
      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
}
