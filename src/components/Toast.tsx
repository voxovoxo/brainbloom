import React from 'react';

interface Props {
  message: string;
  type: 'success' | 'error' | 'info';
  onClose: () => void;
}

export default function Toast({ message, type, onClose }: Props) {
  const bg = type === 'error' ? 'bg-red-100 border-red-300' : type === 'info' ? 'bg-pale-blue border-blue-200' : 'bg-mint border-green-200';

  return (
    <div className={`fixed bottom-6 right-6 z-[60] max-w-sm px-4 py-3 rounded-xl border-2 shadow-lg ${bg} animate-slide-up`}>
      <div className="flex items-center gap-2">
        <span className="font-sans text-sm text-ink">{message}</span>
        <button onClick={onClose} className="text-ink/30 hover:text-ink ml-2 text-lg leading-none">×</button>
      </div>
    </div>
  );
}
