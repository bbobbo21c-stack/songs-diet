import React, { useState } from 'react';
import { X, Clock, Check, BellRing, Sparkles, AlertCircle } from 'lucide-react';
import { ShiftType } from '../types/diet';
import { SHIFT_PRESETS, addMinutesToTime, formatKoreanTime } from '../utils/shiftCalculator';
import { playNotificationChime } from '../utils/audio';
import { requestNotificationPermission } from '../utils/notifications';

interface ShiftSchedulerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentShift: ShiftType;
  wakeTime: string;
  bedTime: string;
  onSaveShiftConfig: (shiftType: ShiftType, wake: string, bed: string) => void;
}

export const ShiftSchedulerModal: React.FC<ShiftSchedulerModalProps> = ({
  isOpen,
  onClose,
  currentShift,
  wakeTime,
  bedTime,
  onSaveShiftConfig,
}) => {
  const [selectedShift, setSelectedShift] = useState<ShiftType>(currentShift);
  const [tempWake, setTempWake] = useState(wakeTime);
  const [tempBed, setTempBed] = useState(bedTime);
  const [notifStatus, setNotifStatus] = useState<string>('');

  if (!isOpen) return null;

  const handleSelectPreset = (shiftKey: ShiftType) => {
    setSelectedShift(shiftKey);
    const preset = SHIFT_PRESETS[shiftKey];
    setTempWake(preset.defaultWakeTime);
    setTempBed(preset.defaultBedTime);
  };

  const handleApply = () => {
    onSaveShiftConfig(selectedShift, tempWake, tempBed);
    playNotificationChime();
    onClose();
  };

  const handleRequestNotification = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      setNotifStatus('알림 권한이 허용되었습니다! 쉐이크 시간에 알려드립니다.');
      playNotificationChime();
    } else {
      setNotifStatus('알림 권한이 차단되었거나 지원되지 않습니다.');
    }
  };

  // Calculate preview eating window
  const eatingWindowStart = addMinutesToTime(tempWake, 60);
  const eatingWindowEnd = addMinutesToTime(tempWake, 600);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-t-2xl sm:rounded-2xl p-5 border border-zinc-200 dark:border-zinc-800 max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in slide-in-from-bottom duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 rounded-xl">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-zinc-900 dark:text-white">교대근무 스케줄 설정</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                기상 시간에 맞춰 14시간 공복과 쉐이크 시간이 자동 계산됩니다
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shift Presets Grid */}
        <div className="mt-4">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            근무 형태 선택
          </label>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {Object.entries(SHIFT_PRESETS).map(([key, preset]) => {
              const isSelected = selectedShift === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectPreset(key as ShiftType)}
                  className={`p-3 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 ring-2 ring-emerald-500/20 shadow-xs'
                      : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/40 text-zinc-800 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xl">{preset.icon}</span>
                    {isSelected && (
                      <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <div className="mt-2">
                    <div className="font-bold text-xs">{preset.shortLabel}</div>
                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 line-clamp-1">
                      기상 {preset.defaultWakeTime}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Wake & Sleep Time Adjusters */}
        <div className="mt-4 p-3.5 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
              세부 시간 조정
            </span>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium">
              <Sparkles className="w-3 h-3" />
              자동 최적화 적용
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                기상 시간 (생체 아침)
              </label>
              <input
                type="time"
                value={tempWake}
                onChange={(e) => setTempWake(e.target.value)}
                className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-zinc-900 dark:text-white text-center focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                취침 시간
              </label>
              <input
                type="time"
                value={tempBed}
                onChange={(e) => setTempBed(e.target.value)}
                className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-zinc-900 dark:text-white text-center focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Computed Window Preview */}
          <div className="p-2.5 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs space-y-1">
            <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
              <span>식사 가능 시간 (10시간):</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                {formatKoreanTime(eatingWindowStart)} ~ {formatKoreanTime(eatingWindowEnd)}
              </span>
            </div>
            <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
              <span>14시간 공복 시간:</span>
              <span className="font-bold text-amber-600 dark:text-amber-400">
                {formatKoreanTime(eatingWindowEnd)} ~ 다음날 {formatKoreanTime(tempWake)}
              </span>
            </div>
          </div>
        </div>

        {/* Shift Worker Tip Box */}
        <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-xl text-xs text-amber-900 dark:text-amber-200 flex gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
          <p className="leading-relaxed text-[11px]">
            {selectedShift === 'night' 
              ? '야간근무 팁: 새벽 3시 30분 전까지 마지막 식사나 쉐이크를 끝내고, 퇴근 후 아침에는 물만 드신 뒤 암막 커튼을 치고 바로 주무시면 자연스럽게 14시간 단식이 완성됩니다!'
              : '주야간 교대 시에는 단식 시간을 14~16시간으로 유연하게 조절하며 새 기상 시간에 맞춰 식사 창을 시작하세요.'}
          </p>
        </div>

        {/* Browser Notification Button */}
        <div className="mt-3">
          <button
            type="button"
            onClick={handleRequestNotification}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors"
          >
            <BellRing className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            브라우저 알림 권한 허용 및 알림음 테스트
          </button>
          {notifStatus && (
            <p className="text-[11px] text-center text-emerald-600 dark:text-emerald-400 mt-1 font-medium">
              {notifStatus}
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-sm font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            취소
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-md shadow-emerald-600/20"
          >
            스케줄 적용하기
          </button>
        </div>
      </div>
    </div>
  );
};
