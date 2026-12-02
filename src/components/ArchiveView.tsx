import React from 'react';
import { Idea } from '../types';
import { formatDateTime } from '../utils/helpers';

interface Props {
  ideas: Idea[];
  onDelete: (idea: Idea) => void;
}

export default function ArchiveView({ ideas, onDelete }: Props) {
  const completed = ideas.filter(i => i.status === 'Done');

  if (completed.length === 0) {
    return (
      <div className="bg-[#FFFDF9] rounded-2xl p-10 border border-[#F2C6D6]/80 shadow-[0_6px_24px_rgba(214,104,142,0.08)] text-center max-w-md mx-auto">
        <div className="text-4xl mb-3">🌿</div>
        <h3 className="font-hand text-2xl text-[#2E3440] mb-1">
          No completed sparks yet
        </h3>
        <p className="font-sans text-sm text-[#5C6370]">
          When you complete an idea, it will live here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5 w-full">
      {completed.map(idea => (
        <div
          key={idea.id}
          className="bg-[#FFFDF9] rounded-2xl p-6 border border-[#F2C6D6]/80 shadow-[0_6px_24px_rgba(214,104,142,0.08)] flex flex-col gap-3"
        >
          <div className="flex items-center justify-between text-xs font-sans text-[#6B7280]">
            <span>
              Created {formatDateTime(idea.created_at)}
              {idea.completed_at ? ` · Completed ${formatDateTime(idea.completed_at)}` : ''}
            </span>
            <button
              onClick={() => onDelete(idea)}
              className="px-2.5 py-1 rounded-full border border-[#F2C6D6] text-[#6B7280] hover:text-red-500 hover:border-red-300 transition-colors"
              title="Delete idea"
            >
              🗑
            </button>
          </div>
          <h3 className="font-sans text-lg font-medium text-[#2E3440] leading-relaxed">
            <span className="bg-[#DDEFE2]/80 px-1.5 py-0.5 rounded-md box-decoration-clone">
              ✨ {idea.title}
            </span>
          </h3>
          {idea.description && (
            <p className="font-sans text-sm text-[#5C6370] leading-relaxed whitespace-pre-wrap">
              {idea.description}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
