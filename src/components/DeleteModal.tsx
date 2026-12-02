import React from 'react';

interface Props {
  onClose: () => void;
  onConfirm: () => void;
  title: string;
}

export default function DeleteModal({ onClose, onConfirm, title }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6" onClick={onClose}>
      <div className="absolute inset-0 bg-[#2E3440]/20 backdrop-blur-xs" />
      <div
        className="relative bg-[#FFFDF9] rounded-2xl shadow-lg max-w-sm w-full p-7 border border-[#F2C6D6] text-center animate-fade-in"
        onClick={e => e.stopPropagation()}
      >
        <div className="text-3xl mb-3">🌷</div>
        <h3 className="font-hand text-2xl text-[#2E3440] mb-2">
          Are we really throwing this spark away?
        </h3>
        <p className="font-sans text-[#5C6370] text-sm mb-6 line-clamp-2">
          "{title}"
        </p>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border border-[#F2C6D6] text-[#2E3440] font-sans text-sm font-medium hover:bg-[#FBE3EC]/40 transition-colors"
          >
            Keep it
          </button>
          <button
            onClick={() => { onConfirm(); onClose(); }}
            className="flex-1 px-4 py-2.5 rounded-xl bg-red-400 hover:bg-red-500 text-white font-sans text-sm font-medium transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
