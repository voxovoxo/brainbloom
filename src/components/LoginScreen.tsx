import React, { useState } from 'react';

interface Props {
  onSignIn: (name: string, password: string) => Promise<boolean>;
  onSignUp: (name: string, password: string) => Promise<boolean>;
  error: string | null;
  onClearError: () => void;
}

export default function LoginScreen({ onSignIn, onSignUp, error, onClearError }: Props) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    if (mode === 'login') {
      await onSignIn(name, password);
    } else {
      await onSignUp(name, password);
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 striped-bg">
      <div className="bg-[#FFFDF9] rounded-2xl shadow-[0_8px_30px_rgba(214,104,142,0.12)] max-w-sm w-full p-8 border border-[#F2C6D6]">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🌷</div>
          <h1 className="font-hand text-3xl text-[#2E3440]">Brain Bloom</h1>
          <p className="font-sans text-xs text-[#5C6370] mt-1">
            {mode === 'login' ? 'Log in to your idea garden' : 'Create your personal idea garden'}
          </p>
        </div>

        {/* Mode toggle */}
        <div className="flex bg-[#FBE3EC]/50 p-1 rounded-full mb-5">
          <button
            type="button"
            onClick={() => { setMode('login'); onClearError(); }}
            className={`flex-1 py-1.5 rounded-full font-sans text-xs font-medium transition-colors ${
              mode === 'login' ? 'bg-[#FFFDF9] text-[#2E3440] shadow-xs' : 'text-[#5C6370]'
            }`}
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); onClearError(); }}
            className={`flex-1 py-1.5 rounded-full font-sans text-xs font-medium transition-colors ${
              mode === 'signup' ? 'bg-[#FFFDF9] text-[#2E3440] shadow-xs' : 'text-[#5C6370]'
            }`}
          >
            Sign up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-sans text-xs font-medium text-[#5C6370] mb-1">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={e => { setName(e.target.value); onClearError(); }}
              className="w-full px-4 py-2.5 rounded-xl border border-[#F2C6D6] bg-white font-sans text-[#2E3440] text-sm placeholder:text-[#8E95A2] focus:outline-none focus:border-[#D6688E]"
              placeholder="Your name"
              autoFocus
            />
          </div>

          <div>
            <label className="block font-sans text-xs font-medium text-[#5C6370] mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={e => { setPassword(e.target.value); onClearError(); }}
              className="w-full px-4 py-2.5 rounded-xl border border-[#F2C6D6] bg-white font-sans text-[#2E3440] text-sm placeholder:text-[#8E95A2] focus:outline-none focus:border-[#D6688E]"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="text-red-500 text-xs font-sans bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl bg-[#D6688E] hover:bg-[#C2557B] disabled:opacity-60 text-white font-sans text-sm font-medium transition-colors shadow-sm"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'login'
              ? 'Enter Garden ✨'
              : 'Create Account ✨'}
          </button>
        </form>
      </div>
    </div>
  );
}
