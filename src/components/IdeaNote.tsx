import React from 'react';
import { Idea } from '../types';
import { formatDateTime } from '../utils/helpers';

interface Props {
  idea: Idea;
  onComplete: (id: string) => void;
  onEdit: (idea: Idea) => void;
  onDelete: (idea: Idea) => void;
}

export default function IdeaNote({ idea, onComplete, onEdit, onDelete }: Props) {
  return (
    <div className="bg-[#FFFDF9] rounded-2xl p-6 border border-[#F2C6D6]/80 shadow-[0_6px_24px_rgba(214,104,142,0.08)] hover:shadow-[0_8px_28px_rgba(214,104,142,0.14)] transition-shadow duration-200 flex flex-col justify-between gap-5">
      {/* Note Header: Created Date + Minimal Actions */}
      <div className="flex items-center justify-between text-xs font-sans text-[#6B7280] gap-2 flex-wrap">
        <span>{formatDateTime(idea.created_at)}</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onComplete(idea.id)}
            className="px-3 py-1 rounded-full bg-[#D6688E] hover:bg-[#C2557B] text-white font-medium transition-colors"
            title="Mark as completed"
          >
            ✓ Complete
          </button>
          <button
            onClick={() => onEdit(idea)}
            className="px-2.5 py-1 rounded-full border border-[#F2C6D6] text-[#5C6370] hover:text-[#2E3440] hover:bg-[#FBE3EC]/40 transition-colors"
            title="Edit idea"
          >
            ✏️
          </button>
          <button
            onClick={() => onDelete(idea)}
            className="px-2.5 py-1 rounded-full border border-[#F2C6D6] text-[#6B7280] hover:text-red-500 hover:border-red-300 transition-colors"
            title="Delete idea"
          >
            🗑
          </button>
        </div>
      </div>

      {/* Idea Text with soft pink highlight feel from reference */}
      <div className="space-y-2">
        <h3 className="font-sans text-lg font-medium text-[#2E3440] leading-relaxed">
          <span className="bg-[#FBE3EC]/75 px-1.5 py-0.5 rounded-md box-decoration-clone">
            {idea.title}
          </span>
        </h3>
        {idea.description && (
          <p className="font-sans text-sm text-[#5C6370] leading-relaxed whitespace-pre-wrap">
            {idea.description}
          </p>
        )}
      </div>
    </div>
  );
}
