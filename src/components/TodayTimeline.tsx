import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { 
  CheckCircle2, 
  Circle, 
  Droplet, 
  Flame, 
  Sparkles, 
  ArrowRight, 
  Coffee,
  AlertTriangle,
  RotateCcw,
  Volume2,
  Calendar,
  Timer,
  Play
} from 'lucide-react';
import { DailyRecord, DayDietPlan, ShiftType } from '../types/diet';
import { calculateScheduleTimeline, formatKoreanTime, getFastingStatus, SHIFT_PRESETS } from '../utils/shiftCalculator';
import { playNotificationChime, playWaterDropSound, playSuccessFanfare } from '../utils/audio';
import { triggerAppNotification } from '../utils/notifications';
import { FastingTimerCard } from './FastingTimerCard';

interface TodayTimelineProps {
  currentDay: number;
  dietPlan: DayDietPlan;
  record: DailyRecord;
  shiftType: ShiftType;
  wakeTime: string;
  bedTime: string;
  onUpdateRecord: (updated: Partial<DailyRecord>) => void;
  onNavigateToGuide: () => void;
  onOpenShiftModal: () => void;
  onOpenCalendarModal: () => void;
}

export const TodayTimeline: React.FC<TodayTimelineProps> = ({
  currentDay,
  dietPlan,
  record,
  shiftType,
  wakeTime,
  bedTime,
  onUpdateRecord,
  onNavigateToGuide,
  onOpenShiftModal,
  onOpenCalendarModal,
}) => {
  const [currentTimeStr, setCurrentTimeStr] = useState<string>('');

  // Update real-time clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTimeStr(
        now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const timelineItems = calculateScheduleTimeline(wakeTime, bedTime, shiftType, dietPlan);
  const fastStartTime = timelineItems.find((item) => item.type === 'fast_start')?.scheduledTime || '20:00';
  const fastingStatus = getFastingStatus(wakeTime, fastStartTime);

  // Toggle shake / meal intake completion
  const handleToggleIntake = (slotIdx: number) => {
    const newShakeLogs = [...(record.shakeLogs || [])];
    const currentCompleted = !!newShakeLogs[slotIdx]?.completed;
    const nowTime = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false });

    newShakeLogs[slotIdx] = {
      slotIndex: slotIdx,
      time: !currentCompleted ? nowTime : '',
      completed: !currentCompleted,
      brandOrType: newShakeLogs[slotIdx]?.brandOrType || '단백질 쉐이크 1회분',
    };

    onUpdateRecord({ shakeLogs: newShakeLogs });

    if (!currentCompleted) {
      playNotificationChime();
      
      // Check if all 4 are completed
      const allDone = [0, 1, 2, 3].every(idx => (idx === slotIdx ? true : newShakeLogs[idx]?.completed));
      if (allDone) {
        playSuccessFanfare();
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      }
    }
  };

  // Water intake handlers
  const handleAddWater = (amount: number) => {
    const current = record.waterMl || 0;
    const nextAmount = Math.max(0, current + amount);
    onUpdateRecord({ waterMl: nextAmount });
    playWaterDropSound();

    if (current < 2000 && nextAmount >= 2000) {
      playSuccessFanfare();
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
      });
    }
  };

  // Notification simulation
  const handleTestAlert = (title: string, detail: string) => {
    triggerAppNotification(title, {
      body: detail,
      playSound: true,
    });
  };

  const preset = SHIFT_PRESETS[shiftType] || SHIFT_PRESETS.night;
  const completedIntakes = [0, 1, 2, 3].filter(idx => record.shakeLogs?.[idx]?.completed).length;
  const waterProgress = Math.min(100, Math.round(((record.waterMl || 0) / 2000) * 100));

  return (
    <div className="space-y-4 pb-20">
      
      {/* Shift Mode Banner */}
      <div className="bg-gradient-to-r from-zinc-900 to-zinc-800 text-white rounded-2xl p-4 shadow-md border border-zinc-700/60 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-3 -translate-y-3 opacity-15 text-8xl pointer-events-none select-none">
          {preset.icon}
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">{preset.icon}</span>
              <span className="font-extrabold text-sm tracking-tight text-emerald-400">
                {preset.label}
              </span>
            </div>
            <button
              onClick={onOpenShiftModal}
              className="text-[11px] font-semibold bg-white/10 hover:bg-white/20 text-white px-2.5 py-1 rounded-lg transition-colors border border-white/20"
            >
              시간 변경
            </button>
          </div>

          <div className="mt-2.5 flex items-baseline justify-between text-xs text-zinc-300">
            <div>
              생체 기상 <span className="font-bold text-white text-sm">{wakeTime}</span>
              <span className="mx-1.5 text-zinc-500">|</span>
              취침 <span className="font-bold text-white text-sm">{bedTime}</span>
            </div>
            <div className="text-[11px] text-zinc-400 font-mono">
              현재 {currentTimeStr}
            </div>
          </div>

          {/* Fasting / Eating Status Card */}
          <div className="mt-3 pt-3 border-t border-zinc-700/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full animate-pulse ${
                record.fasting?.isFastingActive
                  ? 'bg-emerald-400'
                  : fastingStatus.isFasting
                  ? 'bg-amber-400'
                  : 'bg-emerald-400'
              }`} />
              <span className="text-xs font-bold text-white">
                {record.fasting?.isFastingActive ? '🔥 14시간 공복 타이머 가동 중' : fastingStatus.statusLabel}
              </span>
            </div>
            <span className="text-[11px] font-medium text-emerald-300">
              {completedIntakes}/4 회 완료
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Fasting Timer Card */}
      <FastingTimerCard
        record={record}
        suggestedFastStartTime={fastStartTime}
        onUpdateRecord={onUpdateRecord}
      />

      {/* Google Calendar Shift Sync Card */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/40 border border-blue-200 dark:border-blue-800/60 rounded-2xl p-3.5 flex items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-blue-600 text-white rounded-xl shadow-xs">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-xs text-blue-950 dark:text-blue-100">
                Google 캘린더 교대근무 연동
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">
                연결됨
              </span>
            </div>
            <p className="text-[11px] text-blue-800 dark:text-blue-300 font-medium line-clamp-1 mt-0.5">
              주간(07:30~19:00) / 야간(19:00~07:00) 일정을 읽고 식단 알림을 등록합니다
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenCalendarModal}
          className="shrink-0 px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
        >
          캘린더 열기
        </button>
      </div>

      {/* Today's Focus Card (Day 1 vs Day 2 etc.) */}
      <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-extrabold bg-emerald-600 text-white px-2 py-0.5 rounded-md">
                DAY {currentDay}
              </span>
              <h3 className="font-bold text-sm text-emerald-950 dark:text-emerald-100">
                {dietPlan.phaseTitle}
              </h3>
            </div>
            <p className="mt-1.5 text-xs text-emerald-800 dark:text-emerald-300 font-medium leading-relaxed">
              {dietPlan.dailyFocus}
            </p>
          </div>
          <button
            onClick={onNavigateToGuide}
            className="shrink-0 flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:text-emerald-800 bg-white dark:bg-zinc-800 px-2.5 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-700 shadow-xs"
          >
            <span>상세 식단</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Phase Caution Pill */}
        <div className="mt-3 pt-2.5 border-t border-emerald-200/60 dark:border-emerald-800/40 flex items-center gap-2 text-[11px] text-emerald-900 dark:text-emerald-200">
          <Coffee className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>{dietPlan.caffeineRule}</span>
        </div>
      </div>

      {/* Dynamic 4-Slot Schedule Timeline */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-emerald-600" />
            <h3 className="font-bold text-sm text-zinc-900 dark:text-white">
              오늘의 맞춤 식사·쉐이크 시간표
            </h3>
          </div>
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
            3~4시간 간격 자동 배정
          </span>
        </div>

        <div className="space-y-3">
          {[0, 1, 2, 3].map((slotIdx) => {
            const item = timelineItems[slotIdx + 1]; // Offset past wake event
            if (!item) return null;

            const isDone = !!record.shakeLogs?.[slotIdx]?.completed;
            const logTime = record.shakeLogs?.[slotIdx]?.time;

            return (
              <div
                key={slotIdx}
                className={`p-3.5 rounded-xl border transition-all flex items-start justify-between gap-3 ${
                  isDone
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/80 shadow-xs'
                    : 'bg-zinc-50 dark:bg-zinc-800/40 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300'
                }`}
              >
                {/* Left: Time & Information */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-zinc-200 dark:bg-zinc-700 text-zinc-800 dark:text-zinc-200">
                      {formatKoreanTime(item.scheduledTime)}
                    </span>
                    <span className="font-bold text-xs text-zinc-900 dark:text-white truncate">
                      {item.title}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 font-medium">
                    {item.description}
                  </p>

                  <div className="mt-1.5 text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Tip:</span>
                    <span className="line-clamp-1">{item.allowedDetail}</span>
                  </div>

                  {isDone && logTime && (
                    <div className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                      <span>✓</span>
                      <span>{logTime} 섭취 완료</span>
                    </div>
                  )}

                  {/* Prompt to start fasting right after last dinner/shake */}
                  {slotIdx === 3 && isDone && !record.fasting?.isFastingActive && (
                    <div className="mt-2.5 pt-2 border-t border-emerald-200 dark:border-emerald-800/60 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                        <Timer className="w-3.5 h-3.5" />
                        <span>마지막 식사 완료! 14시간 공복 시작할까요?</span>
                      </span>
                      <button
                        onClick={() => {
                          onUpdateRecord({
                            fasting: {
                              isFastingActive: true,
                              fastingStartTime: new Date().toISOString(),
                              targetHours: 14,
                            },
                          });
                          playNotificationChime();
                          triggerAppNotification('⏳ 14시간 공복 시작!', {
                            body: '마지막 식사 후 공복 타이머가 시작되었습니다!',
                            playSound: true,
                          });
                        }}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-extrabold shadow-xs transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>공복 시작</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Right: Actions */}
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <button
                    onClick={() => handleToggleIntake(slotIdx)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs ${
                      isDone
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 hover:border-emerald-500'
                    }`}
                  >
                    {isDone ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>완료됨</span>
                      </>
                    ) : (
                      <>
                        <Circle className="w-4 h-4 text-zinc-400" />
                        <span>기록하기</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleTestAlert(item.title, `${item.description} - 지금 섭취할 시간입니다!`)}
                    className="p-1 text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 rounded transition-colors"
                    title="알림 테스트"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* 14-Hour Fasting Milestone */}
        <div className={`mt-3 p-3 rounded-xl border flex items-center justify-between text-xs transition-all ${
          record.fasting?.isFastingActive
            ? 'bg-purple-50 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800 text-purple-900 dark:text-purple-200'
            : 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/40 text-amber-900 dark:text-amber-200'
        }`}>
          <div className="flex items-center gap-2.5">
            <span className="text-xl">
              {record.fasting?.isFastingActive ? '🔥' : '⏳'}
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xs">
                  {record.fasting?.isFastingActive
                    ? '14시간 공복 진행 중 (타이머 가동 중)'
                    : `14시간 야간 공복 권장: ${formatKoreanTime(fastStartTime)}`}
                </span>
                {record.fasting?.isFastingActive && (
                  <span className="text-[10px] font-bold px-1.5 py-0.2 bg-purple-200 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded-full animate-pulse">
                    ON
                  </span>
                )}
              </div>
              <p className="text-[11px] opacity-80 mt-0.5">
                {record.fasting?.isFastingActive
                  ? '체지방 연소와 자가포식이 활발히 진행 중입니다. 물·허브티만 섭취하세요.'
                  : '마지막 쉐이크 후 공복을 유지해야 체지방이 최대치로 연소됩니다.'}
              </p>
            </div>
          </div>

          {!record.fasting?.isFastingActive && (
            <button
              onClick={() => {
                onUpdateRecord({
                  fasting: {
                    isFastingActive: true,
                    fastingStartTime: new Date().toISOString(),
                    targetHours: 14,
                  },
                });
                playNotificationChime();
                triggerAppNotification('⏳ 14시간 공복 시작!', {
                  body: '14시간 공복 타이머가 시작되었습니다!',
                  playSound: true,
                });
              }}
              className="shrink-0 px-2.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-xs shadow-xs transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>시작하기</span>
            </button>
          )}
        </div>
      </div>

      {/* Water Intake Tracker (2000ml goal) */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Droplet className="w-4 h-4 text-cyan-500 fill-cyan-500" />
            <h3 className="font-bold text-sm text-zinc-900 dark:text-white">
              물 섭취 기록 (목표: 2,000ml 이상)
            </h3>
          </div>
          <span className="font-extrabold text-sm text-cyan-600 dark:text-cyan-400">
            {record.waterMl || 0} / 2,000 ml
          </span>
        </div>

        {/* Progress bar */}
        <div className="mt-3 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-2.5 overflow-hidden">
          <div
            className="bg-gradient-to-r from-cyan-500 to-teal-400 h-2.5 rounded-full transition-all duration-300"
            style={{ width: `${waterProgress}%` }}
          />
        </div>

        {/* Quick add water buttons */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handleAddWater(250)}
              className="px-3 py-1.5 rounded-lg bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300 text-xs font-bold border border-cyan-200 dark:border-cyan-800 hover:bg-cyan-100 transition-colors"
            >
              +250ml (1컵)
            </button>
            <button
              onClick={() => handleAddWater(500)}
              className="px-3 py-1.5 rounded-lg bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300 text-xs font-bold border border-cyan-200 dark:border-cyan-800 hover:bg-cyan-100 transition-colors"
            >
              +500ml (텀블러)
            </button>
          </div>

          <button
            onClick={() => onUpdateRecord({ waterMl: 0 })}
            className="p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-lg"
            title="물 기록 리셋"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Probiotic & Essential Supplements Quick Check */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-500" />
            <h3 className="font-bold text-sm text-zinc-900 dark:text-white">
              필수 영양제 & 습관 체크
            </h3>
          </div>
          <span className="text-[11px] text-zinc-400">장내 세균총 리셋</span>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-3">
          <button
            onClick={() => {
              const current = record.supplements?.probiotics;
              onUpdateRecord({
                supplements: {
                  ...record.supplements,
                  probiotics: !current,
                },
              });
              if (!current) playNotificationChime();
            }}
            className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition-colors ${
              record.supplements?.probiotics
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-900 dark:text-emerald-200'
                : 'bg-zinc-50 dark:bg-zinc-800/40 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <div>
              <span className="text-xs font-bold block">유산균 (필수)</span>
              <span className="text-[10px] text-zinc-500">기상 직후 공복 1포</span>
            </div>
            {record.supplements?.probiotics ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <Circle className="w-4 h-4 text-zinc-300" />
            )}
          </button>

          <button
            onClick={() => {
              const current = record.supplements?.multivitamin;
              onUpdateRecord({
                supplements: {
                  ...record.supplements,
                  multivitamin: !current,
                },
              });
              if (!current) playNotificationChime();
            }}
            className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition-colors ${
              record.supplements?.multivitamin
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-900 dark:text-emerald-200'
                : 'bg-zinc-50 dark:bg-zinc-800/40 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <div>
              <span className="text-xs font-bold block">종합비타민/오메가3</span>
              <span className="text-[10px] text-zinc-500">오후 쉐이크 섭취 시</span>
            </div>
            {record.supplements?.multivitamin ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <Circle className="w-4 h-4 text-zinc-300" />
            )}
          </button>
        </div>
      </div>

    </div>
  );
};
