import React from 'react';
import { Bell, BellOff, Calendar, Moon, Sun, Clock } from 'lucide-react';
import { ShiftType } from '../types/diet';
import { SHIFT_PRESETS } from '../utils/shiftCalculator';

interface HeaderProps {
  currentDay: number;
  totalDays?: number;
  shiftType: ShiftType;
  onOpenShiftModal: () => void;
  onOpenCalendarModal: () => void;
  onSelectDay: (day: number) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentDay,
  totalDays = 28,
  shiftType,
  onOpenShiftModal,
  onOpenCalendarModal,
  onSelectDay,
  soundEnabled,
  onToggleSound,
  isDarkMode,
  onToggleDarkMode,
}) => {
  const currentShift = SHIFT_PRESETS[shiftType] || SHIFT_PRESETS.night;

  // Determine current phase
  let phaseText = '1단계 (비우기)';
  let phaseColor = 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30';
  if (currentDay >= 4 && currentDay <= 7) {
    phaseText = '1단계 후반 (첫 일반식)';
    phaseColor = 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/30';
  } else if (currentDay >= 8 && currentDay <= 14) {
    phaseText = '2단계 (지방대사 가속)';
    phaseColor = 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30';
  } else if (currentDay >= 15 && currentDay <= 21) {
    phaseText = '3단계 (집중감량/단식)';
    phaseColor = 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30';
  } else if (currentDay >= 22) {
    phaseText = '4단계 (세트포인트 안정)';
    phaseColor = 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30';
  }

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-zinc-900/95 backdrop-blur border-b border-zinc-200 dark:border-zinc-800 transition-colors">
      <div className="max-w-md mx-auto px-4 py-2.5">
        {/* Top row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-sm font-bold text-sm">
              ON
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base tracking-tight text-zinc-900 dark:text-white">
                  스위치온
                </span>
                <span className="text-xs px-1.5 py-0.5 rounded font-semibold border text-[11px] bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300">
                  교대근무
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Google Calendar Sync button */}
            <button
              onClick={onOpenCalendarModal}
              className="flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 transition-colors"
              title="Google 캘린더 연동"
              aria-label="Google 캘린더 연동"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">캘린더</span>
            </button>

            {/* Sound notification toggle */}
            <button
              onClick={onToggleSound}
              className={`p-2 rounded-lg transition-colors ${
                soundEnabled
                  ? 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                  : 'text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
              title={soundEnabled ? '알림음 켜짐' : '알림음 꺼짐'}
              aria-label="알림음 토글"
            >
              {soundEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
            </button>

            {/* Dark mode toggle */}
            <button
              onClick={onToggleDarkMode}
              className="p-2 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
              title="다크모드 전환"
              aria-label="다크모드 토글"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Status bar: Day badge + Shift selector trigger */}
        <div className="mt-2 flex items-center justify-between gap-2 pt-1 border-t border-zinc-100 dark:border-zinc-800/60">
          {/* Day indicator button with quick day changer dropdown */}
          <div className="flex items-center gap-1.5">
            <div className="relative inline-flex items-center">
              <select
                value={currentDay}
                onChange={(e) => onSelectDay(Number(e.target.value))}
                className="appearance-none bg-emerald-600 text-white font-bold text-xs py-1 pl-2.5 pr-6 rounded-lg cursor-pointer hover:bg-emerald-700 transition-colors shadow-xs"
              >
                {Array.from({ length: totalDays }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d} className="bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white">
                    Day {d} {d <= 3 ? '(쉐이크 4회)' : d <= 7 ? '(점심 저탄수)' : '(2주차~)'}
                  </option>
                ))}
              </select>
              <Calendar className="w-3 h-3 text-white/80 absolute right-2 pointer-events-none" />
            </div>
            <span className={`text-[11px] font-medium px-2 py-0.5 rounded-md border ${phaseColor}`}>
              {phaseText}
            </span>
          </div>

          {/* Shift selector button */}
          <button
            onClick={onOpenShiftModal}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors border border-zinc-200 dark:border-zinc-700"
          >
            <span>{currentShift.icon}</span>
            <span>{currentShift.shortLabel} 스케줄</span>
            <Clock className="w-3 h-3 text-zinc-400" />
          </button>
        </div>
      </div>
    </header>
  );
};
