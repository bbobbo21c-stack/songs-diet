/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { TodayTimeline } from './components/TodayTimeline';
import { DayGuideView } from './components/DayGuideView';
import { DailyTrackerView } from './components/DailyTrackerView';
import { FoodGuideView } from './components/FoodGuideView';
import { ShiftTipsView } from './components/ShiftTipsView';
import { BottomNav, NavTab } from './components/BottomNav';
import { ShiftSchedulerModal } from './components/ShiftSchedulerModal';
import { CalendarSyncModal } from './components/CalendarSyncModal';

import { DailyRecord, ShiftType, UserDietProfile } from './types/diet';
import { DAY_PLANS } from './data/switchOnData';
import { 
  getTodayDateString, 
  loadUserProfile, 
  saveUserProfile, 
  loadAllRecords, 
  saveAllRecords, 
  createDefaultRecord 
} from './utils/storage';
import { SHIFT_PRESETS, calculateScheduleTimeline } from './utils/shiftCalculator';
import { triggerAppNotification } from './utils/notifications';

export default function App() {
  // User profile & storage
  const [profile, setProfile] = useState<UserDietProfile>(loadUserProfile);
  const [allRecords, setAllRecords] = useState<Record<string, DailyRecord>>(loadAllRecords);

  // App navigation & view state
  const [currentTab, setCurrentTab] = useState<NavTab>('timeline');
  const [currentDay, setCurrentDay] = useState<number>(profile.currentDay || 1);
  const [shiftType, setShiftType] = useState<ShiftType>(profile.defaultShiftType || 'night');

  // Times
  const initialPreset = SHIFT_PRESETS[profile.defaultShiftType || 'night'];
  const [wakeTime, setWakeTime] = useState<string>(initialPreset.defaultWakeTime);
  const [bedTime, setBedTime] = useState<string>(initialPreset.defaultBedTime);

  // Modal & system states
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(profile.enableSoundAlerts ?? true);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  const todayDate = getTodayDateString();

  // Ensure record exists for today/current day
  const currentRecord: DailyRecord = allRecords[todayDate] || createDefaultRecord(todayDate, currentDay, shiftType);

  // Sync dark mode class
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Save profile changes
  useEffect(() => {
    saveUserProfile({
      ...profile,
      currentDay,
      defaultShiftType: shiftType,
      enableSoundAlerts: soundEnabled,
      activeFasting: currentRecord.fasting?.isFastingActive
        ? {
            isActive: true,
            startTime: currentRecord.fasting.fastingStartTime || new Date().toISOString(),
            targetHours: currentRecord.fasting.targetHours || 14,
            startDate: currentRecord.date || todayDate,
          }
        : undefined,
    });
  }, [profile, currentDay, shiftType, soundEnabled, currentRecord.fasting, currentRecord.date, todayDate]);

  // Save records changes
  useEffect(() => {
    saveAllRecords(allRecords);
  }, [allRecords]);

  // Update current day record helper
  const handleUpdateRecord = useCallback((updated: Partial<DailyRecord>) => {
    setAllRecords((prev) => {
      const existing = prev[todayDate] || createDefaultRecord(todayDate, currentDay, shiftType);
      const merged = { ...existing, ...updated };
      return {
        ...prev,
        [todayDate]: merged,
      };
    });
  }, [todayDate, currentDay, shiftType]);

  // Shift config update
  const handleSaveShiftConfig = (newShift: ShiftType, newWake: string, newBed: string) => {
    setShiftType(newShift);
    setWakeTime(newWake);
    setBedTime(newBed);
    handleUpdateRecord({
      shiftType: newShift,
      wakeTime: newWake,
      bedTime: newBed,
    });
  };

  // Day switcher
  const handleSelectDay = (day: number) => {
    setCurrentDay(day);
    handleUpdateRecord({ dayNumber: day });
  };

  // Scheduled notification ticker: Checks every 60s if current time matches shake or fasting time
  useEffect(() => {
    if (!profile.enableBrowserNotifications && !soundEnabled) return;

    const currentDietPlan = DAY_PLANS[currentDay] || DAY_PLANS[1];
    const items = calculateScheduleTimeline(wakeTime, bedTime, shiftType, currentDietPlan);

    const checkSchedule = () => {
      const now = new Date();
      const currentHours = String(now.getHours()).padStart(2, '0');
      const currentMinutes = String(now.getMinutes()).padStart(2, '0');
      const timeStr = `${currentHours}:${currentMinutes}`;

      // Check if time matches an item and hasn't been logged yet
      items.forEach((item, idx) => {
        if (item.scheduledTime === timeStr) {
          const shakeIdx = idx - 1; // offset wake
          const isCompleted = shakeIdx >= 0 && shakeIdx < 4 ? currentRecord.shakeLogs?.[shakeIdx]?.completed : false;

          if (!isCompleted) {
            triggerAppNotification(`[스위치온 알림] ${item.title}`, {
              body: `${item.description} - 지금 섭취할 시간입니다!`,
              playSound: soundEnabled,
            });
          }
        }
      });
    };

    const timer = setInterval(checkSchedule, 60000);
    return () => clearInterval(timer);
  }, [wakeTime, bedTime, shiftType, currentDay, soundEnabled, profile.enableBrowserNotifications, currentRecord]);

  const currentDietPlan = DAY_PLANS[currentDay] || DAY_PLANS[1];

  return (
    <div className="min-h-screen bg-zinc-100 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans transition-colors selection:bg-emerald-500 selection:text-white">
      {/* Mobile container centered on desktop */}
      <div className="max-w-md mx-auto min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950 border-x border-zinc-200 dark:border-zinc-800 shadow-xl relative">
        
        {/* Sticky Header */}
        <Header
          currentDay={currentDay}
          totalDays={28}
          shiftType={shiftType}
          onOpenShiftModal={() => setIsShiftModalOpen(true)}
          onOpenCalendarModal={() => setIsCalendarModalOpen(true)}
          onSelectDay={handleSelectDay}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled(!soundEnabled)}
          isDarkMode={isDarkMode}
          onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        />

        {/* Tab Views */}
        <main className="flex-1 p-4">
          {currentTab === 'timeline' && (
            <TodayTimeline
              currentDay={currentDay}
              dietPlan={currentDietPlan}
              record={currentRecord}
              shiftType={shiftType}
              wakeTime={wakeTime}
              bedTime={bedTime}
              onUpdateRecord={handleUpdateRecord}
              onNavigateToGuide={() => setCurrentTab('guide')}
              onOpenShiftModal={() => setIsShiftModalOpen(true)}
              onOpenCalendarModal={() => setIsCalendarModalOpen(true)}
            />
          )}

          {currentTab === 'guide' && (
            <DayGuideView
              currentDay={currentDay}
              onSelectDay={handleSelectDay}
            />
          )}

          {currentTab === 'tracker' && (
            <DailyTrackerView
              currentDay={currentDay}
              record={currentRecord}
              onUpdateRecord={handleUpdateRecord}
            />
          )}

          {currentTab === 'food' && (
            <FoodGuideView />
          )}

          {currentTab === 'tips' && (
            <ShiftTipsView />
          )}
        </main>

        {/* Shift Setting Modal */}
        <ShiftSchedulerModal
          isOpen={isShiftModalOpen}
          onClose={() => setIsShiftModalOpen(false)}
          currentShift={shiftType}
          wakeTime={wakeTime}
          bedTime={bedTime}
          onSaveShiftConfig={handleSaveShiftConfig}
        />

        {/* Google Calendar Sync Modal */}
        <CalendarSyncModal
          isOpen={isCalendarModalOpen}
          onClose={() => setIsCalendarModalOpen(false)}
          currentDay={currentDay}
          currentShift={shiftType}
          onApplyDetectedShift={(detectedShift, wake, bed) => {
            handleSaveShiftConfig(detectedShift, wake, bed);
            setIsCalendarModalOpen(false);
          }}
        />

        {/* Bottom Mobile Tab Bar */}
        <BottomNav
          currentTab={currentTab}
          onSelectTab={setCurrentTab}
          dayBadgeNumber={currentDay}
        />

      </div>
    </div>
  );
}
