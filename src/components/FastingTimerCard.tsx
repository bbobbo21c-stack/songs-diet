import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Timer,
  Play,
  Square,
  Clock,
  Flame,
  CheckCircle2,
  RotateCcw,
  Edit3,
  AlertTriangle,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Droplet,
  Info,
  X
} from 'lucide-react';
import { DailyRecord } from '../types/diet';
import { formatKoreanTime } from '../utils/shiftCalculator';
import { playNotificationChime, playSuccessFanfare } from '../utils/audio';
import { triggerAppNotification } from '../utils/notifications';

interface FastingTimerCardProps {
  record: DailyRecord;
  suggestedFastStartTime: string; // e.g. "20:00"
  onUpdateRecord: (updated: Partial<DailyRecord>) => void;
  soundEnabled?: boolean;
}

export const FastingTimerCard: React.FC<FastingTimerCardProps> = ({
  record,
  suggestedFastStartTime,
  onUpdateRecord,
  soundEnabled = true,
}) => {
  const fasting = record.fasting || {
    isFastingActive: false,
    targetHours: 14,
  };

  const isFastingActive = !!fasting.isFastingActive;
  const targetHours = fasting.targetHours || 14;
  const startTimeIso = fasting.fastingStartTime;

  // Real-time ticking state
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [isEditingStartTime, setIsEditingStartTime] = useState<boolean>(false);
  const [customStartTimeInput, setCustomStartTimeInput] = useState<string>('');
  const [showStopConfirmModal, setShowStopConfirmModal] = useState<boolean>(false);
  const [showCancelConfirmModal, setShowCancelConfirmModal] = useState<boolean>(false);
  const [showStartOptionsModal, setShowStartOptionsModal] = useState<boolean>(false);
  const [showMetabolicInfo, setShowMetabolicInfo] = useState<boolean>(true);

  // Recalculate elapsed time every second while fasting
  useEffect(() => {
    if (!isFastingActive || !startTimeIso) {
      setElapsedMs(0);
      return;
    }

    const calculateElapsed = () => {
      const startMs = new Date(startTimeIso).getTime();
      const nowMs = Date.now();
      setElapsedMs(Math.max(0, nowMs - startMs));
    };

    calculateElapsed();
    const interval = setInterval(calculateElapsed, 1000);
    return () => clearInterval(interval);
  }, [isFastingActive, startTimeIso]);

  // Derived time values
  const targetMs = targetHours * 3600 * 1000;
  const isTargetReached = elapsedMs >= targetMs;
  const progressPercent = Math.min(100, Math.round((elapsedMs / targetMs) * 100));

  const elapsedHours = Math.floor(elapsedMs / (1000 * 60 * 60));
  const elapsedMinutes = Math.floor((elapsedMs % (1000 * 60 * 60)) / (1000 * 60));
  const elapsedSeconds = Math.floor((elapsedMs % (1000 * 60)) / 1000);

  const remainingMs = Math.max(0, targetMs - elapsedMs);
  const remainingHours = Math.floor(remainingMs / (1000 * 60 * 60));
  const remainingMinutes = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));
  const remainingSeconds = Math.floor((remainingMs % (1000 * 60)) / 1000);

  // Target planned end date/time
  const targetEndTimeObj = startTimeIso
    ? new Date(new Date(startTimeIso).getTime() + targetMs)
    : null;

  const formattedStartTime = startTimeIso
    ? new Date(startTimeIso).toLocaleTimeString('ko-KR', {
        month: 'numeric',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  const formattedTargetEndTime = targetEndTimeObj
    ? targetEndTimeObj.toLocaleTimeString('ko-KR', {
        month: 'numeric',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  // Determine current metabolic stage based on elapsed hours
  const getMetabolicStage = () => {
    if (elapsedHours < 4) {
      return {
        stageNum: 1,
        title: '혈당 안정 및 소화 완료 단계',
        badge: '인슐린 저하',
        color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800',
        description: '섭취한 음식이 소화되며 혈중 포도당과 인슐린 수치가 서서히 내려갑니다.',
      };
    }
    if (elapsedHours < 10) {
      return {
        stageNum: 2,
        title: '글리코겐 소진 및 지방 분해 시동',
        badge: '글리코겐 소진',
        color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800',
        description: '간에 저장된 글리코겐을 모두 사용하며 지방을 에너지원으로 쓰기 시작합니다.',
      };
    }
    if (elapsedHours < 14) {
      return {
        stageNum: 3,
        title: '체지방 연소 가속기 (지방 대사 ON!)',
        badge: '🔥 지방 대사 활성화',
        color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800',
        description: '인슐린 저항성이 개선되며 체지방이 집중적으로 연소되는 황금 시간대입니다!',
      };
    }
    return {
      stageNum: 4,
      title: '14시간 공복 달성 & 오토파지(자가포식) 활성화',
      badge: '🎉 목표 달성 & 세포 재생',
      color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/40 border-purple-300 dark:border-purple-800',
      description: '목표 14시간을 돌파했습니다! 손상된 미토콘드리아와 세포를 청소하는 오토파지가 가동 중입니다.',
    };
  };

  const currentMetabolicStage = getMetabolicStage();

  // Start Fasting Handler
  const handleStartFasting = (customTimeIso?: string, customTargetHours?: number) => {
    const startIso = customTimeIso || new Date().toISOString();
    const target = customTargetHours || targetHours;

    onUpdateRecord({
      fasting: {
        isFastingActive: true,
        fastingStartTime: startIso,
        targetHours: target,
        fastingEndTime: undefined,
      },
    });

    if (soundEnabled) {
      playNotificationChime();
    }

    triggerAppNotification('⏳ 공복 타이머 시작!', {
      body: `목표 ${target}시간 공복이 시작되었습니다. 지방 대사 스위치가 켜집니다!`,
      playSound: soundEnabled,
    });

    setShowStartOptionsModal(false);
  };

  // Change Target Hours Handler
  const handleSetTargetHours = (hours: number) => {
    onUpdateRecord({
      fasting: {
        ...fasting,
        targetHours: hours,
      },
    });
    if (soundEnabled) playNotificationChime();
  };

  // End Fasting Handler
  const handleConfirmEndFasting = () => {
    const endIso = new Date().toISOString();
    const startMs = startTimeIso ? new Date(startTimeIso).getTime() : Date.now();
    const totalMinutes = Math.max(1, Math.round((Date.now() - startMs) / 60000));

    onUpdateRecord({
      fasting: {
        isFastingActive: false,
        fastingStartTime: startTimeIso,
        fastingEndTime: endIso,
        targetHours: targetHours,
        totalFastingMinutes: totalMinutes,
      },
    });

    setShowStopConfirmModal(false);

    if (isTargetReached) {
      if (soundEnabled) playSuccessFanfare();
      confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.6 },
      });
      triggerAppNotification('🎉 공복 완료 성공!', {
        body: `${elapsedHours}시간 ${elapsedMinutes}분 공복을 성공적으로 마쳤습니다! 첫 식사는 단백질 위주로 섭취하세요.`,
        playSound: soundEnabled,
      });
    } else {
      if (soundEnabled) playNotificationChime();
    }
  };

  // Cancel Fasting (Reset without saving)
  const handleCancelFasting = () => {
    onUpdateRecord({
      fasting: {
        isFastingActive: false,
        fastingStartTime: undefined,
        fastingEndTime: undefined,
        targetHours: targetHours,
      },
    });
    setShowCancelConfirmModal(false);
  };

  // Save Modified Start Time
  const handleSaveModifiedStartTime = () => {
    if (!customStartTimeInput) return;

    // customStartTimeInput in HH:mm
    const [h, m] = customStartTimeInput.split(':').map(Number);
    const newStart = new Date();
    newStart.setHours(h, m, 0, 0);

    // If selected time is in future compared to now, assume it was yesterday
    if (newStart.getTime() > Date.now()) {
      newStart.setDate(newStart.getDate() - 1);
    }

    onUpdateRecord({
      fasting: {
        ...fasting,
        fastingStartTime: newStart.toISOString(),
      },
    });

    setIsEditingStartTime(false);
    if (soundEnabled) playNotificationChime();
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-sm relative overflow-hidden transition-all">
      {/* Background subtle glowing pattern when active */}
      {isFastingActive && (
        <div className="absolute -right-8 -top-8 w-40 h-40 bg-emerald-500/10 dark:bg-emerald-500/15 rounded-full blur-2xl pointer-events-none" />
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-3 relative z-10">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-xl transition-colors ${
            isFastingActive
              ? isTargetReached
                ? 'bg-purple-600 text-white shadow-sm'
                : 'bg-emerald-600 text-white shadow-sm'
              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300'
          }`}>
            <Timer className={`w-4 h-4 ${isFastingActive ? 'animate-pulse' : ''}`} />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-extrabold text-sm text-zinc-900 dark:text-white">
                {targetHours}시간 공복 타이머
              </h3>
              {isFastingActive ? (
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                  isTargetReached
                    ? 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-300 dark:border-purple-800'
                    : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                }`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-current animate-ping" />
                  {isTargetReached ? '목표 달성 완료' : '공복 진행 중'}
                </span>
              ) : (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
                  대기 중
                </span>
              )}
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              스위치온 다이어트 필수: 마지막 식사 후 최소 14시간 공복
            </p>
          </div>
        </div>

        {/* Target hours switcher dropdown or buttons */}
        <div className="flex items-center gap-1">
          {[14, 16, 24].map((hrs) => (
            <button
              key={hrs}
              onClick={() => handleSetTargetHours(hrs)}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all ${
                targetHours === hrs
                  ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-xs'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
              title={`${hrs}시간 목표 설정`}
            >
              {hrs}h
            </button>
          ))}
        </div>
      </div>

      {/* ACTIVE FASTING VIEW */}
      {isFastingActive ? (
        <div className="space-y-3.5 relative z-10">
          
          {/* Main Elapsed Big Digital Timer */}
          <div className={`p-4 rounded-2xl border text-center relative overflow-hidden transition-all ${
            isTargetReached
              ? 'bg-gradient-to-b from-purple-50 to-indigo-50 dark:from-purple-950/40 dark:to-indigo-950/30 border-purple-200 dark:border-purple-800/80 shadow-sm'
              : 'bg-gradient-to-b from-emerald-50/60 to-zinc-50 dark:from-emerald-950/30 dark:to-zinc-900 border-emerald-200 dark:border-emerald-800/60 shadow-xs'
          }`}>
            <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 flex items-center justify-center gap-1.5 mb-1">
              <Flame className={`w-3.5 h-3.5 ${isTargetReached ? 'text-purple-600' : 'text-emerald-600'}`} />
              <span>현재 공복 유지 시간</span>
            </div>

            {/* Giant Clock Display */}
            <div className="font-mono font-black text-3xl tracking-tight text-zinc-900 dark:text-white flex items-center justify-center gap-1">
              <span className="w-12 text-right">{String(elapsedHours).padStart(2, '0')}</span>
              <span className="text-zinc-400 font-normal">:</span>
              <span className="w-12 text-center">{String(elapsedMinutes).padStart(2, '0')}</span>
              <span className="text-zinc-400 font-normal">:</span>
              <span className="w-12 text-left text-emerald-600 dark:text-emerald-400">
                {String(elapsedSeconds).padStart(2, '0')}
              </span>
            </div>

            {/* Remaining or Overachieved message */}
            <div className="mt-2 text-xs font-bold">
              {isTargetReached ? (
                <span className="text-purple-700 dark:text-purple-300 flex items-center justify-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    목표 {targetHours}시간 돌파! (+{elapsedHours - targetHours}시간 {elapsedMinutes}분 추가 연소 중)
                  </span>
                </span>
              ) : (
                <span className="text-emerald-700 dark:text-emerald-300">
                  목표까지 {remainingHours}시간 {remainingMinutes}분 남음
                </span>
              )}
            </div>

            {/* Progress Bar */}
            <div className="mt-3 w-full bg-zinc-200/80 dark:bg-zinc-800 rounded-full h-2.5 overflow-hidden">
              <div
                className={`h-2.5 rounded-full transition-all duration-500 ${
                  isTargetReached
                    ? 'bg-gradient-to-r from-purple-500 to-indigo-500'
                    : 'bg-gradient-to-r from-emerald-500 to-teal-400'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Timestamps footer */}
            <div className="mt-2.5 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
              <div className="flex items-center gap-1">
                <span>시작:</span>
                <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                  {formattedStartTime}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <span>{isTargetReached ? '달성 시점:' : '달성 예정:'}</span>
                <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                  {formattedTargetEndTime}
                </span>
              </div>
            </div>
          </div>

          {/* Current Metabolic Switch Stage */}
          <div className={`p-3 rounded-xl border transition-all ${currentMetabolicStage.color}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-black px-1.5 py-0.5 rounded bg-white/70 dark:bg-black/30">
                  STAGE {currentMetabolicStage.stageNum}
                </span>
                <span className="font-extrabold text-xs">
                  {currentMetabolicStage.title}
                </span>
              </div>
              <span className="text-[10px] font-bold">
                {currentMetabolicStage.badge}
              </span>
            </div>
            <p className="mt-1 text-[11px] opacity-90 leading-relaxed font-medium">
              {currentMetabolicStage.description}
            </p>
          </div>

          {/* Fasting Tips Accordion */}
          <div className="bg-zinc-50 dark:bg-zinc-800/40 rounded-xl p-2.5 border border-zinc-200 dark:border-zinc-800 text-[11px]">
            <button
              onClick={() => setShowMetabolicInfo(!showMetabolicInfo)}
              className="w-full flex items-center justify-between text-zinc-700 dark:text-zinc-300 font-bold"
            >
              <div className="flex items-center gap-1.5">
                <Droplet className="w-3.5 h-3.5 text-cyan-500" />
                <span>공복 중 섭취 가이드 (스위치온 수칙)</span>
              </div>
              {showMetabolicInfo ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            {showMetabolicInfo && (
              <div className="mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-700/60 text-zinc-600 dark:text-zinc-400 space-y-1">
                <p>• <b>허용 식품:</b> 물, 탄산수, 카페인 없는 허브티, 미온수</p>
                <p>• <b>주의:</b> 제로 음료(인공감미료)도 뇌와 인슐린을 자극할 수 있어 금지합니다.</p>
                <p>• <b>블랙커피:</b> 오전 기상 후 1잔만 가능 (취침 전 단식 중에는 카페인 금지)</p>
              </div>
            )}
          </div>

          {/* Action Buttons: Stop, Edit Time, Cancel */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            <button
              onClick={() => setShowStopConfirmModal(true)}
              className={`col-span-2 py-2.5 px-3 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer ${
                isTargetReached
                  ? 'bg-purple-600 hover:bg-purple-700 text-white ring-2 ring-purple-400/50'
                  : 'bg-zinc-900 hover:bg-black dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900'
              }`}
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>{isTargetReached ? '공복 성공 종료하기 🎉' : '공복 종료하기'}</span>
            </button>

            <button
              onClick={() => {
                // Initialize custom time input with start time's HH:mm
                if (startTimeIso) {
                  const d = new Date(startTimeIso);
                  const hh = String(d.getHours()).padStart(2, '0');
                  const mm = String(d.getMinutes()).padStart(2, '0');
                  setCustomStartTimeInput(`${hh}:${mm}`);
                }
                setIsEditingStartTime(true);
              }}
              className="py-2.5 px-2 rounded-xl font-bold text-xs bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center gap-1 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>시간 수정</span>
            </button>
          </div>

          {/* Cancel Fast link */}
          <div className="text-center pt-1">
            <button
              onClick={() => setShowCancelConfirmModal(true)}
              className="text-[11px] text-zinc-400 hover:text-rose-500 transition-colors"
            >
              공복 타이머 취소 (기록하지 않고 리셋)
            </button>
          </div>

        </div>
      ) : (
        /* INACTIVE / READY VIEW */
        <div className="space-y-3.5 relative z-10">
          
          <div className="p-3.5 bg-zinc-50 dark:bg-zinc-800/40 rounded-xl border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-bold text-zinc-700 dark:text-zinc-300">
                오늘의 권장 공복 시작:
              </span>
              <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                {formatKoreanTime(suggestedFastStartTime)}
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
              마지막 저녁 쉐이크(또는 식사)를 마친 직후 공복 시작 버튼을 누르세요. 내일 기상 시간까지 14시간 동안 지방 연소가 진행됩니다.
            </p>
          </div>

          {/* Previously logged fast today info */}
          {fasting.fastingEndTime && fasting.totalFastingMinutes && (
            <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  오늘 공복 완료: <b>{Math.floor(fasting.totalFastingMinutes / 60)}시간 {fasting.totalFastingMinutes % 60}분</b> 달성!
                </span>
              </div>
              <span className="text-[10px] text-emerald-600 font-bold">기록 저장됨</span>
            </div>
          )}

          {/* Big Start Button */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleStartFasting()}
              className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all active:scale-[0.99] cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>지금 공복 시작하기 (Start Fasting)</span>
            </button>

            <button
              type="button"
              onClick={() => setShowStartOptionsModal(true)}
              className="py-3 px-3 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 font-bold text-xs border border-zinc-200 dark:border-zinc-700 flex items-center justify-center gap-1 cursor-pointer"
              title="시작 시간 옵션"
            >
              <Clock className="w-4 h-4" />
              <span className="hidden sm:inline">시간 선택</span>
            </button>
          </div>

          {/* Quick preset chips */}
          <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-0.5">
            <span>💡 늦게 켰다면?</span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handleStartFasting(new Date(Date.now() - 30 * 60000).toISOString())}
                className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
              >
                30분 전 시작
              </button>
              <span>·</span>
              <button
                onClick={() => handleStartFasting(new Date(Date.now() - 60 * 60000).toISOString())}
                className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
              >
                1시간 전 시작
              </button>
            </div>
          </div>

        </div>
      )}

      {/* MODAL: Start Time Options (When user wants to start earlier or pick time) */}
      {showStartOptionsModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-5 w-full max-w-sm border border-zinc-200 dark:border-zinc-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-sm text-zinc-900 dark:text-white flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-600" />
                <span>공복 시작 시간 선택</span>
              </h4>
              <button
                onClick={() => setShowStartOptionsModal(false)}
                className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              식사를 마친 시점에 맞춰 공복 시작 시간을 선택하세요:
            </p>

            <div className="space-y-2">
              <button
                onClick={() => handleStartFasting(new Date().toISOString())}
                className="w-full p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:border-emerald-500 text-left flex items-center justify-between transition-colors bg-zinc-50 dark:bg-zinc-800"
              >
                <div>
                  <span className="text-xs font-bold block text-zinc-900 dark:text-white">지금 바로 시작</span>
                  <span className="text-[10px] text-zinc-500">방금 식사를 마침</span>
                </div>
                <Play className="w-3.5 h-3.5 text-emerald-600" />
              </button>

              <button
                onClick={() => handleStartFasting(new Date(Date.now() - 30 * 60000).toISOString())}
                className="w-full p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:border-emerald-500 text-left flex items-center justify-between transition-colors bg-zinc-50 dark:bg-zinc-800"
              >
                <div>
                  <span className="text-xs font-bold block text-zinc-900 dark:text-white">30분 전 시작</span>
                  <span className="text-[10px] text-zinc-500">30분 전에 마지막 쉐이크 완료</span>
                </div>
                <span className="text-xs font-mono text-zinc-400">-30m</span>
              </button>

              <button
                onClick={() => handleStartFasting(new Date(Date.now() - 60 * 60000).toISOString())}
                className="w-full p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:border-emerald-500 text-left flex items-center justify-between transition-colors bg-zinc-50 dark:bg-zinc-800"
              >
                <div>
                  <span className="text-xs font-bold block text-zinc-900 dark:text-white">1시간 전 시작</span>
                  <span className="text-[10px] text-zinc-500">1시간 전에 식사 완료</span>
                </div>
                <span className="text-xs font-mono text-zinc-400">-60m</span>
              </button>

              {/* Direct recommended shift time */}
              <button
                onClick={() => {
                  const [h, m] = suggestedFastStartTime.split(':').map(Number);
                  const d = new Date();
                  d.setHours(h, m, 0, 0);
                  if (d.getTime() > Date.now()) {
                    d.setDate(d.getDate() - 1);
                  }
                  handleStartFasting(d.toISOString());
                }}
                className="w-full p-2.5 rounded-xl border border-emerald-300 dark:border-emerald-800 hover:border-emerald-500 text-left flex items-center justify-between transition-colors bg-emerald-50 dark:bg-emerald-950/40"
              >
                <div>
                  <span className="text-xs font-bold block text-emerald-900 dark:text-emerald-200">
                    스케줄 권장 시간 ({suggestedFastStartTime})
                  </span>
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-400">
                    오늘 교대 스케줄표 기준
                  </span>
                </div>
                <span className="text-xs font-bold text-emerald-600">권장</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Edit Start Time (When Active) */}
      {isEditingStartTime && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-5 w-full max-w-sm border border-zinc-200 dark:border-zinc-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-sm text-zinc-900 dark:text-white flex items-center gap-1.5">
                <Edit3 className="w-4 h-4 text-emerald-600" />
                <span>공복 시작 시간 수정</span>
              </h4>
              <button
                onClick={() => setIsEditingStartTime(false)}
                className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              실제 마지막 식사 완료 시간을 입력하시면 경과 시간이 즉시 재계산됩니다:
            </p>

            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                시작 시각 (HH:mm)
              </label>
              <input
                type="time"
                value={customStartTimeInput}
                onChange={(e) => setCustomStartTimeInput(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-base font-bold text-center text-zinc-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setIsEditingStartTime(false)}
                className="flex-1 py-2 rounded-xl text-xs font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200"
              >
                취소
              </button>
              <button
                onClick={handleSaveModifiedStartTime}
                className="flex-1 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                변경 저장
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Confirm End Fasting */}
      {showStopConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-5 w-full max-w-sm border border-zinc-200 dark:border-zinc-800 shadow-xl space-y-4">
            <div className="flex items-center gap-2 text-amber-600">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h4 className="font-extrabold text-sm text-zinc-900 dark:text-white">
                {isTargetReached ? '공복 달성 완료' : '공복을 조기 종료할까요?'}
              </h4>
            </div>

            {isTargetReached ? (
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                🎉 축하합니다! 목표 <b>{targetHours}시간</b>을 넘겨 총 <b>{elapsedHours}시간 {elapsedMinutes}분</b> 동안 공복을 유지하셨습니다.
                <br /><br />
                첫 식사나 쉐이크를 섭취하기 전에 미온수 한 잔과 유산균을 먼저 챙겨주세요!
              </p>
            ) : (
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                현재 공복 유지 시간은 <b>{elapsedHours}시간 {elapsedMinutes}분</b>입니다.
                목표 {targetHours}시간까지 <b>{remainingHours}시간 {remainingMinutes}분</b> 남았습니다.
                <br /><br />
                스위치온 다이어트는 14시간 공복 상태에서 체지방 분해가 가장 왕성하게 일어납니다. 지금 종료하시겠습니까?
              </p>
            )}

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setShowStopConfirmModal(false)}
                className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 transition-colors"
              >
                {isTargetReached ? '더 유지하기' : '계속 공복 유지'}
              </button>
              <button
                onClick={handleConfirmEndFasting}
                className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
              >
                공복 종료 및 기록
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Cancel Fasting Confirmation */}
      {showCancelConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-5 w-full max-w-sm border border-zinc-200 dark:border-zinc-800 shadow-xl space-y-4">
            <h4 className="font-extrabold text-sm text-zinc-900 dark:text-white">
              공복 타이머 취소
            </h4>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              현재 진행 중인 공복 타이머를 기록에 남기지 않고 초기 상태로 되돌립니다. 실수로 누르셨을 때 사용하세요.
            </p>
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setShowCancelConfirmModal(false)}
                className="flex-1 py-2 rounded-xl text-xs font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
              >
                돌아가기
              </button>
              <button
                onClick={handleCancelFasting}
                className="flex-1 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white"
              >
                타이머 취소
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
