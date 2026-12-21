import React from 'react';

export type AppMode = 'ideas' | 'journal';

interface Props {
  mode: AppMode;
  onChange: (mode: AppMode) => void;
}

const OPTIONS: { value: AppMode; label: string }[] = [
  { value: 'ideas', label: '💡 Ideas' },
  { value: 'journal', label: '🌙 Journal' },
];

export default function ModeSwitch({ mode, onChange }: Props) {
  return (
    // Phones: floating pill at the bottom; larger screens: top-left corner
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 sm:absolute sm:bottom-auto sm:left-4 sm:top-4 sm:translate-x-0 z-40 inline-flex items-center bg-[#FFFDF9] p-1 rounded-full border border-[#F2C6D6] shadow-sm">
      {OPTIONS.map(o => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          aria-pressed={mode === o.value}
          className={`px-3 py-1 rounded-full font-sans text-xs font-medium transition-all ${
            mode === o.value ? 'bg-[#FBE3EC] text-[#2E3440]' : 'text-[#5C6370] hover:text-[#2E3440]'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
