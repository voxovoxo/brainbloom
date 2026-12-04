import React from 'react';

interface Props {
  activeTab: 'active' | 'completed';
  onTabChange: (tab: 'active' | 'completed') => void;
  onAddIdea: () => void;
  activeCount: number;
  completedCount: number;
  userName: string;
  onSignOut: () => void;
}

export default function Navbar({
  activeTab,
  onTabChange,
  onAddIdea,
  activeCount,
  completedCount,
  userName,
  onSignOut,
}: Props) {
  return (
    <header className="w-full pt-8 pb-4 px-6">
      <div className="max-w-2xl mx-auto flex flex-col items-center gap-5">
        {/* User pill */}
        <div className="flex items-center gap-2 text-xs font-sans text-[#5C6370] bg-[#FFFDF9]/90 px-3.5 py-1 rounded-full border border-[#F2C6D6]">
          <span>👤 {userName}</span>
          <span>·</span>
          <button
            onClick={onSignOut}
            className="text-[#D6688E] hover:text-[#C2557B] font-medium transition-colors"
          >
            Log out
          </button>
        </div>

        {/* Title */}
        <div className="text-center">
          <h1 className="font-hand text-4xl text-[#2E3440] tracking-wide flex items-center justify-center gap-2">
            <span>🌷</span>
            <span>Brain Bloom</span>
          </h1>
          <p className="font-sans text-sm text-[#5C6370] mt-1">
            a quiet corner for your little thoughts
          </p>
        </div>

        {/* Centered Controls: Tabs + Primary Pink CTA */}
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <div className="inline-flex items-center bg-[#FFFDF9] p-1 rounded-full border border-[#F2C6D6] shadow-sm">
            <button
              onClick={() => onTabChange('active')}
              className={`px-5 py-2 rounded-full font-sans text-sm font-medium transition-all ${
                activeTab === 'active'
                  ? 'bg-[#FBE3EC] text-[#2E3440]'
                  : 'text-[#5C6370] hover:text-[#2E3440]'
              }`}
            >
              Sparks ({activeCount})
            </button>
            <button
              onClick={() => onTabChange('completed')}
              className={`px-5 py-2 rounded-full font-sans text-sm font-medium transition-all ${
                activeTab === 'completed'
                  ? 'bg-[#FBE3EC] text-[#2E3440]'
                  : 'text-[#5C6370] hover:text-[#2E3440]'
              }`}
            >
              Completed ({completedCount})
            </button>
          </div>

          <button
            onClick={onAddIdea}
            className="px-6 py-2.5 rounded-full bg-[#D6688E] hover:bg-[#C2557B] text-white font-sans text-sm font-medium transition-colors shadow-sm"
          >
            + Catch a spark ✨
          </button>
        </div>
      </div>
    </header>
  );
}
