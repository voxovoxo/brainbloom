import React, { useState } from 'react';

interface Props {
  onLogin: (username: string, password: string) => Promise<string | null>;
}

export default function LoginScreen({ onLogin }: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const err = await onLogin(username, password);
    if (err) setError(err);
    setBusy(false);
  };

  const inputClass =
    'w-full px-4 py-2.5 rounded-xl border border-[#F2C6D6] bg-white font-sans text-sm text-[#2E3440] focus:outline-none focus:ring-2 focus:ring-[#D6688E]/40';

  return (
    <div className="min-h-screen flex items-center justify-center striped-bg px-6">
      <form
        onSubmit={submit}
        className="w-full max-w-sm bg-[#FFFDF9] rounded-2xl p-8 border border-[#F2C6D6]/80 shadow-[0_6px_24px_rgba(214,104,142,0.08)]"
      >
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🌷</div>
          <h1 className="font-hand text-3xl text-[#2E3440]">Brain Bloom</h1>
          <p className="font-sans text-sm text-[#5C6370] mt-1">welcome back to your garden</p>
        </div>

        <div className="space-y-3">
          <input
            className={inputClass}
            placeholder="Username"
            autoComplete="username"
            autoFocus
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
          <input
            className={inputClass}
            type="password"
            placeholder="Password"
            autoComplete="current-password"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
        </div>

        {error && <p className="font-sans text-xs text-red-600 mt-3 text-center">{error}</p>}

        <button
          type="submit"
          disabled={busy || !username || !password}
          className="w-full mt-5 px-6 py-2.5 rounded-full bg-[#D6688E] hover:bg-[#C2557B] disabled:opacity-60 text-white font-sans text-sm font-medium transition-colors shadow-sm"
        >
          {busy ? 'Opening the gate...' : 'Log in ✨'}
        </button>
      </form>
    </div>
  );
}
