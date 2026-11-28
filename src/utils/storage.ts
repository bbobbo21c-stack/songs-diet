import { DailyRecord, ShiftType, UserDietProfile } from '../types/diet';
import { SHIFT_PRESETS } from './shiftCalculator';

const PROFILE_KEY = 'switchon_profile_v1';
const RECORDS_KEY = 'switchon_records_v1';

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDefaultProfile(): UserDietProfile {
  return {
    startDate: getTodayDateString(),
    currentDay: 1, // Starts at Day 1
    startingWeightKg: 72.5,
    targetWeightKg: 65.0,
    heightCm: 170,
    defaultShiftType: 'night', // default to shift worker (night/shift)
    shiftCycle: ['day', 'day', 'night', 'night', 'off', 'off'],
    enableSoundAlerts: true,
    enableBrowserNotifications: true,
  };
}

export function loadUserProfile(): UserDietProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) {
      return { ...getDefaultProfile(), ...JSON.parse(raw) };
    }
  } catch (e) {
    console.error('Failed to load profile', e);
  }
  return getDefaultProfile();
}

export function saveUserProfile(profile: UserDietProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch (e) {
    console.error('Failed to save profile', e);
  }
}

export function createDefaultRecord(date: string, dayNumber: number, shiftType: ShiftType = 'night'): DailyRecord {
  const preset = SHIFT_PRESETS[shiftType] || SHIFT_PRESETS.night;
  
  // Check if there is an active fasting session in profile
  let activeFastingData: {
    isFastingActive: boolean;
    fastingStartTime?: string;
    targetHours: number;
  } = {
    isFastingActive: false,
    targetHours: 14,
  };

  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.activeFasting?.isActive) {
        activeFastingData = {
          isFastingActive: true,
          fastingStartTime: parsed.activeFasting.startTime,
          targetHours: parsed.activeFasting.targetHours || 14,
        };
      }
    }
  } catch (e) {
    // Ignore error
  }

  return {
    date,
    dayNumber,
    shiftType,
    wakeTime: preset.defaultWakeTime,
    bedTime: preset.defaultBedTime,
    shakeLogs: [
      { slotIndex: 0, time: '', completed: false, brandOrType: '단백질 쉐이크 1회분' },
      { slotIndex: 1, time: '', completed: false, brandOrType: '단백질 쉐이크 1회분' },
      { slotIndex: 2, time: '', completed: false, brandOrType: '단백질 쉐이크 1회분' },
      { slotIndex: 3, time: '', completed: false, brandOrType: '단백질 쉐이크 1회분' },
    ],
    mealLogs: [
      { slotIndex: 0, time: '', completed: false, menuDescription: '' },
    ],
    waterMl: 750, // default start with some water
    supplements: {
      probiotics: true, // Probiotic is checked as morning habit
      multivitamin: false,
      omega3: false,
      vitaminD: false,
      magnesium: false,
    },
    fasting: activeFastingData,
    weightKg: 72.5,
    sleepHours: 7.5,
    sleepQuality: 4,
    hungerScore: 2,
    cravingScore: 2,
    conditionScore: 4,
    exercise: {
      completed: false,
      type: 'walking',
      durationMinutes: 30,
      notes: '',
    },
    memo: '',
  };
}

export function loadAllRecords(): Record<string, DailyRecord> {
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Failed to load records', e);
  }
  const today = getTodayDateString();
  const defaultRec = createDefaultRecord(today, 1, 'night');
  return { [today]: defaultRec };
}

export function saveAllRecords(records: Record<string, DailyRecord>): void {
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
  } catch (e) {
    console.error('Failed to save records', e);
  }
}
