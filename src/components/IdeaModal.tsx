import React, { useState } from 'react';
import { IdeaFormData } from '../types';

interface Props {
  onClose: () => void;
  onSave: (data: IdeaFormData) => void;
  initial?: { title: string; description: string };
  heading?: string;
  submitLabel?: string;
}

export default function IdeaModal({
  onClose,
  onSave,
  initial,
  heading = 'Catch a spark ✨',
  submitLabel = 'Save Spark ✨',
}: Props) {
  const [title, setTitle] = useState(initial?.title || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Every spark needs a thought!');
      return;
    }
    onSave({
      title: title.trim(),
      description: description.trim(),
      category: 'Uncategorized',
      priority: null,
      inspiration_url: '',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6" onClick={onClose}>
      <div className="absolute inset-0 bg-[#2E3440]/20 backdrop-blur-xs" />
      <div
        className="relative bg-[#FFFDF9] rounded-2xl shadow-lg max-w-md w-full p-7 border border-[#F2C6D6] animate-fade-in"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-hand text-2xl text-[#2E3440]">{heading}</h2>
          <button
            onClick={onClose}
            className="text-[#5C6370] hover:text-[#2E3440] text-2xl leading-none"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              value={title}
              onChange={e => { setTitle(e.target.value); setError(''); }}
              className="w-full px-4 py-3 rounded-xl border border-[#F2C6D6] bg-white font-sans text-[#2E3440] text-base placeholder:text-[#8E95A2] focus:outline-none focus:border-[#D6688E] transition-colors"
              placeholder="Write your idea here..."
              autoFocus
            />
            {error && <p className="text-red-500 text-xs mt-1.5 font-sans">{error}</p>}
          </div>

          <div>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#F2C6D6] bg-white font-sans text-[#2E3440] text-sm placeholder:text-[#8E95A2] focus:outline-none focus:border-[#D6688E] transition-colors resize-none"
              rows={3}
              placeholder="Optional note..."
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl border border-[#F2C6D6] text-[#5C6370] font-sans text-sm font-medium hover:bg-[#FBE3EC]/40 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 rounded-xl bg-[#D6688E] hover:bg-[#C2557B] text-white font-sans text-sm font-medium transition-colors shadow-sm"
            >
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
