export type ShiftType = 'day' | 'evening' | 'night' | 'duty' | 'off' | 'custom';

export interface ShiftPreset {
  id: ShiftType;
  label: string;
  shortLabel: string;
  icon: string;
  description: string;
  defaultWakeTime: string; // "06:30"
  defaultBedTime: string;  // "23:00"
  eatingWindowHours: number; // usually 10
  fastingTargetHours: number; // 14 or 24
}

export interface DayTimelineItem {
  id: string;
  type: 'shake' | 'meal' | 'water' | 'probiotic' | 'fast_start' | 'fast_end' | 'sleep';
  title: string;
  description: string;
  scheduledTime: string; // "HH:mm"
  targetHoursFromWake: number;
  isCompleted?: boolean;
  notes?: string;
  allowedDetail?: string;
}

export interface DayDietPlan {
  dayNumber: number; // 1 ~ 28
  weekNumber: number; // 1 ~ 4
  phase: number; // 1 ~ 4
  phaseTitle: string;
  dailyFocus: string;
  shakeCount: number;
  mealCount: number;
  mealTypeSummary: string; // e.g., "단백질 쉐이크 4회 (식사 없음)"
  keyRules: string[];
  mealsDescription: {
    slot: string; // "아침", "점심", "간식", "저녁"
    recommendation: string;
    details: string;
  }[];
  emergencySnacks: string[]; // 배고플 때 먹을 수 있는 식품
  shiftWorkerTip: string;
  exerciseTip: string;
  caffeineRule: string;
}

export interface FoodItem {
  id: string;
  name: string;
  category: 'protein' | 'vegetable' | 'carb' | 'snack_drink' | 'condiment' | 'fat';
  status: 'allowed' | 'conditional' | 'forbidden';
  conditionNote?: string;
  allowedPhases: string; // "전 단계", "4일차부터", "2주차부터", "3주차부터", "절대 금지"
  description: string;
  switchOnTip: string;
}

export interface DailyRecord {
  date: string; // "YYYY-MM-DD"
  dayNumber: number; // 1 ~ 28
  shiftType: ShiftType;
  customShiftName?: string;
  wakeTime: string; // "HH:mm"
  bedTime: string;  // "HH:mm"
  
  // Checklist
  shakeLogs: {
    slotIndex: number;
    time: string;
    completed: boolean;
    brandOrType?: string;
  }[];
  mealLogs: {
    slotIndex: number;
    time: string;
    completed: boolean;
    menuDescription?: string;
  }[];
  waterMl: number; // Goal: 2000ml+
  supplements: {
    probiotics: boolean; // 유산균 (필수)
    multivitamin: boolean;
    omega3: boolean;
    vitaminD: boolean;
    magnesium: boolean;
  };
  
  // Fasting Tracker
  fasting: {
    isFastingActive: boolean;
    fastingStartTime?: string; // ISO string
    fastingEndTime?: string;   // ISO string
    targetHours: number;       // default 14 or 24
    totalFastingMinutes?: number;
  };
  
  // Body & Health
  weightKg?: number;
  bodyFatPercent?: number;
  sleepHours?: number;
  sleepQuality?: number; // 1~5
  hungerScore?: number; // 1 (안배고픔) ~ 5 (매우배고픔)
  cravingScore?: number; // 1~5
  conditionScore?: number; // 1~5
  
  // Workout
  exercise: {
    completed: boolean;
    type: 'walking' | 'hiit' | 'strength' | 'stretching' | 'none';
    durationMinutes: number;
    notes?: string;
  };

  memo?: string;
}

export interface UserDietProfile {
  startDate: string; // "YYYY-MM-DD"
  currentDay: number; // 1 ~ 28
  startingWeightKg: number;
  targetWeightKg: number;
  heightCm?: number;
  defaultShiftType: ShiftType;
  shiftCycle?: string[]; // e.g. ["day", "day", "night", "night", "off", "off"]
  enableSoundAlerts: boolean;
  enableBrowserNotifications: boolean;
  activeFasting?: {
    isActive: boolean;
    startTime: string; // ISO string
    targetHours: number;
    startDate: string; // "YYYY-MM-DD"
  };
}
