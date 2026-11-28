import React from 'react';
import { Clock, BookOpen, PenLine, Search, Moon } from 'lucide-react';

export type NavTab = 'timeline' | 'guide' | 'tracker' | 'food' | 'tips';

interface BottomNavProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  dayBadgeNumber: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentTab,
  onSelectTab,
  dayBadgeNumber,
}) => {
  const tabs = [
    {
      id: 'timeline' as NavTab,
      label: '타임라인',
      icon: Clock,
    },
    {
      id: 'guide' as NavTab,
      label: '일차별식단',
      icon: BookOpen,
      badge: `${dayBadgeNumber}일`,
    },
    {
      id: 'tracker' as NavTab,
      label: '기록·습관',
      icon: PenLine,
    },
    {
      id: 'food' as NavTab,
      label: '식품사전',
      icon: Search,
    },
    {
      id: 'tips' as NavTab,
      label: '교대팁',
      icon: Moon,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-zinc-900/95 backdrop-blur border-t border-zinc-200 dark:border-zinc-800 transition-colors">
      <div className="max-w-md mx-auto px-2 py-1 flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`flex-1 flex flex-col items-center justify-center py-1.5 px-1 relative transition-colors ${
                isActive
                  ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 font-medium'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
                {tab.badge && (
                  <span className="absolute -top-1 -right-2 bg-emerald-600 text-white font-black text-[9px] px-1 rounded-full">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] mt-1 tracking-tight">{tab.label}</span>
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-emerald-600 dark:bg-emerald-400 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
