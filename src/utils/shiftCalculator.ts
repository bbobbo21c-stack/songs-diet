import { DayDietPlan, DayTimelineItem, ShiftPreset, ShiftType } from '../types/diet';

export const SHIFT_PRESETS: Record<ShiftType, ShiftPreset> = {
  day: {
    id: 'day',
    label: '주간 맞교대 (07:30 ~ 19:00)',
    shortLabel: '주간',
    icon: '☀️',
    description: '아침 7시 30분 출근 ~ 저녁 7시 퇴근',
    defaultWakeTime: '06:00',
    defaultBedTime: '22:30',
    eatingWindowHours: 10,
    fastingTargetHours: 14,
  },
  night: {
    id: 'night',
    label: '야간 맞교대 (19:00 ~ 07:00)',
    shortLabel: '야간',
    icon: '🌙',
    description: '저녁 7시 출근 ~ 익일 아침 7시 퇴근 (밤샘)',
    defaultWakeTime: '16:30',
    defaultBedTime: '08:30',
    eatingWindowHours: 10,
    fastingTargetHours: 14,
  },
  evening: {
    id: 'evening',
    label: '오후/중간 근무 (Evening)',
    shortLabel: '오후',
    icon: '🌆',
    description: '오후~늦은 밤 근무 (13:00~22:00 / 14:00~23:00)',
    defaultWakeTime: '09:30',
    defaultBedTime: '01:30',
    eatingWindowHours: 10,
    fastingTargetHours: 14,
  },
  duty: {
    id: 'duty',
    label: '24시간 당직 / 교대 (Duty)',
    shortLabel: '당직',
    icon: '⚡',
    description: '24시간 맞교대 또는 당직 근무',
    defaultWakeTime: '06:00',
    defaultBedTime: '00:00',
    eatingWindowHours: 10,
    fastingTargetHours: 14,
  },
  off: {
    id: 'off',
    label: '휴무 / 비번 (Off)',
    shortLabel: '휴무',
    icon: '🏖️',
    description: '생체 리듬 회복 및 휴식',
    defaultWakeTime: '08:30',
    defaultBedTime: '23:30',
    eatingWindowHours: 10,
    fastingTargetHours: 14,
  },
  custom: {
    id: 'custom',
    label: '직접 설정 (Custom)',
    shortLabel: '맞춤',
    icon: '⚙️',
    description: '기상 및 취침 시간 직접 입력',
    defaultWakeTime: '07:00',
    defaultBedTime: '23:00',
    eatingWindowHours: 10,
    fastingTargetHours: 14,
  },
};

/**
 * Add minutes to "HH:mm" time string, handling day wraparound
 */
export function addMinutesToTime(timeStr: string, minutesToAdd: number): string {
  const [hours, minutes] = timeStr.split(':').map(Number);
  const totalMinutes = (hours * 60 + minutes + minutesToAdd + 24 * 60) % (24 * 60);
  const newHours = Math.floor(totalMinutes / 60);
  const newMins = totalMinutes % 60;
  return `${String(newHours).padStart(2, '0')}:${String(newMins).padStart(2, '0')}`;
}

/**
 * Difference in minutes between two "HH:mm" times
 */
export function getMinutesBetween(startTime: string, endTime: string): number {
  const [h1, m1] = startTime.split(':').map(Number);
  const [h2, m2] = endTime.split(':').map(Number);
  let diff = (h2 * 60 + m2) - (h1 * 60 + m1);
  if (diff < 0) diff += 24 * 60;
  return diff;
}

/**
 * Format "HH:mm" to Korean friendly format like "오전 8:00" or "오후 6:30"
 */
export function formatKoreanTime(timeStr: string): string {
  if (!timeStr) return '';
  const [hours, minutes] = timeStr.split(':').map(Number);
  const ampm = hours < 12 ? '오전' : '오후';
  const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
  return `${ampm} ${displayHours}:${String(minutes).padStart(2, '0')}`;
}

/**
 * Calculate dynamic schedule timeline for the day based on user's shift and diet plan
 */
export function calculateScheduleTimeline(
  wakeTime: string,
  bedTime: string,
  shiftType: ShiftType,
  dietPlan: DayDietPlan
): DayTimelineItem[] {
  const items: DayTimelineItem[] = [];

  // Wake up event
  items.push({
    id: 'wake',
    type: 'fast_end',
    title: '기상 & 14시간 공복 종료',
    description: '미온수 1~2잔 음용 & 유산균 섭취 권장',
    scheduledTime: wakeTime,
    targetHoursFromWake: 0,
    allowedDetail: '미온수 300~500ml + 유산균 1포 (공복 장내 유익균 정착)',
  });

  // Calculate 4 intake slots distributed across 10 hours
  // Dr. Park's recommendation: Eating window starts ~1h to 1.5h after waking, finishes 3~4h before sleep.
  // 4 times spaced by approx 3 to 3.2 hours:
  // Slot 1: Wake + 1h 15m
  // Slot 2: Wake + 4h 15m (3h interval)
  // Slot 3: Wake + 7h 15m (3h interval)
  // Slot 4: Wake + 9h 45m (Last shake/meal ~2.5h later, leaving 14h fasting before next day's wake)
  
  const slot1Time = addMinutesToTime(wakeTime, 75); // +1h 15m
  const slot2Time = addMinutesToTime(wakeTime, 240); // +4h
  const slot3Time = addMinutesToTime(wakeTime, 420); // +7h
  const slot4Time = addMinutesToTime(wakeTime, 585); // +9h 45m

  // Fasting start is right after slot 4 or 10 hours after wake
  const fastStartTime = addMinutesToTime(wakeTime, 600); // 10h eating window closes

  const isPhase1Days1to3 = dietPlan.dayNumber <= 3;
  const isPhase1Days4to7 = dietPlan.dayNumber >= 4 && dietPlan.dayNumber <= 7;
  const isWeek2Plus = dietPlan.dayNumber >= 8;

  // SLOT 1 (아침 쉐이크)
  items.push({
    id: 'intake-1',
    type: 'shake',
    title: '1회차 쉐이크 (아침)',
    description: '단백질 쉐이크 1회분 (단백질 20g 이상)',
    scheduledTime: slot1Time,
    targetHoursFromWake: 1.25,
    allowedDetail: '물 또는 무가당 아몬드유 200ml + 단백질 파우더 (당류 2g 이하)',
  });

  // SLOT 2 (점심)
  if (isPhase1Days1to3) {
    items.push({
      id: 'intake-2',
      type: 'shake',
      title: '2회차 쉐이크 (점심)',
      description: '단백질 쉐이크 1회분 (식사 없음)',
      scheduledTime: slot2Time,
      targetHoursFromWake: 4,
      allowedDetail: '1~3일차는 식사 없이 쉐이크만! 극심한 공복감 시 오이/두부 반모 허용',
    });
  } else {
    items.push({
      id: 'intake-2',
      type: 'meal',
      title: '점심 저탄수화물 건강식',
      description: '잡곡밥 1/2공기 + 양질의 단백질 + 채소 충분히',
      scheduledTime: slot2Time,
      targetHoursFromWake: 4,
      allowedDetail: '현미/잡곡밥 반공기, 닭가슴살/생선/소고기살코기/두부, 쌈채소/해조류 듬뿍',
    });
  }

  // SLOT 3 (간식 or 쉐이크)
  items.push({
    id: 'intake-3',
    type: 'shake',
    title: isPhase1Days1to3 ? '3회차 쉐이크 (오후)' : '오후 쉐이크 & 영양제',
    description: '단백질 쉐이크 1회분 + 종합비타민/오메가3',
    scheduledTime: slot3Time,
    targetHoursFromWake: 7,
    allowedDetail: '단백질 쉐이크 + 종합비타민, 오메가3 섭취',
  });

  // SLOT 4 (저녁)
  if (isPhase1Days1to3 || isPhase1Days4to7) {
    items.push({
      id: 'intake-4',
      type: 'shake',
      title: `${isPhase1Days1to3 ? '4회차 쉐이크 (저녁)' : '저녁 쉐이크'} (오늘의 마지막 식사)`,
      description: '단백질 쉐이크 1회분 (취침 최소 3시간 전 완료)',
      scheduledTime: slot4Time,
      targetHoursFromWake: 9.75,
      allowedDetail: '저녁 쉐이크 완료 후 바로 14시간 공복 모드 진입',
    });
  } else {
    // Week 2 and above: Dinner can be low-carb or carb-free protein meal!
    items.push({
      id: 'intake-4',
      type: 'meal',
      title: '저녁 단백질+채소 식사 (탄수화물 제한)',
      description: '밥/면 없이 단백질(육류/해산물/두부)과 채소로만 식사',
      scheduledTime: slot4Time,
      targetHoursFromWake: 9.75,
      allowedDetail: '탄수화물 제로 식단! 소고기/연어/닭가슴살 샐러드 or 두부버섯볶음',
    });
  }

  // FASTING START EVENT
  items.push({
    id: 'fast-start',
    type: 'fast_start',
    title: '14시간 야간 공복 시작',
    description: '물·허브티만 섭취 가능 (음식물 일체 금지)',
    scheduledTime: fastStartTime,
    targetHoursFromWake: 10,
    allowedDetail: '내일 기상 시간까지 최소 14시간 동안 지방 연소 스위치가 켜집니다!',
  });

  // SLEEP EVENT
  items.push({
    id: 'sleep',
    type: 'sleep',
    title: shiftType === 'night' ? '암막 수면 (낮잠)' : '취침 (충분한 숙면)',
    description: '7~8시간 숙면은 렙틴 호르몬 회복의 핵심입니다',
    scheduledTime: bedTime,
    targetHoursFromWake: 16.5,
    allowedDetail: shiftType === 'night' ? '암막 커튼 및 귀마개 필수 착용! 스마트폰 끄기' : '조명 소등, 멜라토닌 분비 촉진',
  });

  return items;
}

/**
 * Check if the user is currently in the fasting window or eating window
 */
export function getFastingStatus(wakeTime: string, fastStartTime: string): {
  isFasting: boolean;
  statusLabel: string;
  badgeColor: string;
  detail: string;
} {
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const [wakeH, wakeM] = wakeTime.split(':').map(Number);
  const wakeMinutes = wakeH * 60 + wakeM;

  const [fastH, fastM] = fastStartTime.split(':').map(Number);
  const fastMinutes = fastH * 60 + fastM;

  let isInEatingWindow = false;

  if (fastMinutes >= wakeMinutes) {
    isInEatingWindow = currentMinutes >= wakeMinutes && currentMinutes < fastMinutes;
  } else {
    // Wraps past midnight (common for Night shift or late day)
    isInEatingWindow = currentMinutes >= wakeMinutes || currentMinutes < fastMinutes;
  }

  if (isInEatingWindow) {
    return {
      isFasting: false,
      statusLabel: '10시간 식사 가능 시간 (Eating Window)',
      badgeColor: 'emerald',
      detail: '식사 및 단백질 쉐이크를 규칙적인 간격으로 섭취하는 시간대입니다.',
    };
  } else {
    return {
      isFasting: true,
      statusLabel: '14시간 간헐적 단식 중 (Fasting Mode)',
      badgeColor: 'amber',
      detail: '현재 지방 대사 스위치가 켜져 체지방을 연소하는 중입니다! 물만 섭취하세요.',
    };
  }
}
