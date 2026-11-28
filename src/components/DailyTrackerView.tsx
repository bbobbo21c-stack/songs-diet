import React, { useState } from 'react';
import { 
  Scale, 
  Moon, 
  Droplet, 
  Dumbbell, 
  Sparkles, 
  Save, 
  Check, 
  HeartPulse, 
  Smile, 
  Frown,
  Meh,
  Timer,
  Play,
  CheckCircle2
} from 'lucide-react';
import { DailyRecord } from '../types/diet';
import { playNotificationChime } from '../utils/audio';

interface DailyTrackerViewProps {
  currentDay: number;
  record: DailyRecord;
  onUpdateRecord: (updated: Partial<DailyRecord>) => void;
}

export const DailyTrackerView: React.FC<DailyTrackerViewProps> = ({
  currentDay,
  record,
  onUpdateRecord,
}) => {
  const [weightInput, setWeightInput] = useState<string>(
    record.weightKg ? String(record.weightKg) : ''
  );
  const [bodyFatInput, setBodyFatInput] = useState<string>(
    record.bodyFatPercent ? String(record.bodyFatPercent) : ''
  );
  const [sleepInput, setSleepInput] = useState<string>(
    record.sleepHours ? String(record.sleepHours) : '7.5'
  );
  const [exerciseDuration, setExerciseDuration] = useState<number>(
    record.exercise?.durationMinutes || 30
  );
  const [exerciseType, setExerciseType] = useState<string>(
    record.exercise?.type || 'walking'
  );
  const [memoText, setMemoText] = useState<string>(record.memo || '');
  const [savedFeedback, setSavedFeedback] = useState(false);

  const handleSaveAll = () => {
    onUpdateRecord({
      weightKg: weightInput ? parseFloat(weightInput) : undefined,
      bodyFatPercent: bodyFatInput ? parseFloat(bodyFatInput) : undefined,
      sleepHours: sleepInput ? parseFloat(sleepInput) : undefined,
      exercise: {
        completed: exerciseDuration > 0,
        type: exerciseType as 'walking' | 'hiit' | 'strength' | 'stretching' | 'none',
        durationMinutes: exerciseDuration,
      },
      memo: memoText,
    });
    playNotificationChime();
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2000);
  };

  return (
    <div className="space-y-4 pb-20">
      
      {/* Title */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-xs flex items-center justify-between">
        <div>
          <h2 className="font-extrabold text-base text-zinc-900 dark:text-white">
            Day {currentDay} 신체 및 건강 기록
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            체중, 수면, 운동, 영양제 복용 기록을 저장하세요
          </p>
        </div>
        <button
          onClick={handleSaveAll}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all"
        >
          {savedFeedback ? (
            <>
              <Check className="w-4 h-4" />
              <span>저장됨!</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>기록 저장</span>
            </>
          )}
        </button>
      </div>

      {/* 14-Hour Fasting Summary Card */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Timer className="w-4 h-4 text-emerald-600" />
            <div>
              <h3 className="font-bold text-sm text-zinc-900 dark:text-white">
                14시간 야간 공복 상태
              </h3>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {record.fasting?.isFastingActive
                  ? '현재 공복 진행 중입니다. 홈 탭에서 실시간 타이머를 확인할 수 있습니다.'
                  : record.fasting?.totalFastingMinutes
                  ? `오늘 공복 완료: ${Math.floor(record.fasting.totalFastingMinutes / 60)}시간 ${record.fasting.totalFastingMinutes % 60}분 달성`
                  : '스위치온 다이어트 필수: 마지막 식사 후 공복 시작 버튼을 누르세요.'}
              </p>
            </div>
          </div>

          {record.fasting?.isFastingActive ? (
            <span className="shrink-0 px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-extrabold text-xs rounded-full border border-emerald-300 dark:border-emerald-800 animate-pulse flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              진행 중
            </span>
          ) : record.fasting?.totalFastingMinutes ? (
            <span className="shrink-0 px-2.5 py-1 bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-extrabold text-xs rounded-full border border-purple-300 dark:border-purple-800 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              달성 완료
            </span>
          ) : (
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
              }}
              className="shrink-0 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>공복 시작</span>
            </button>
          )}
        </div>
      </div>

      {/* Weight & Body Fat Card */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <Scale className="w-4 h-4 text-emerald-600" />
          <h3 className="font-bold text-sm text-zinc-900 dark:text-white">
            체중 및 체지방률 (아침 공복 측정 권장)
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
              체중 (kg)
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.1"
                placeholder="0.0"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-sm font-bold text-zinc-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2 text-xs text-zinc-400 font-bold">kg</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
              골격근량/체지방 (%)
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.1"
                placeholder="선택 사항"
                value={bodyFatInput}
                onChange={(e) => setBodyFatInput(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-sm font-bold text-zinc-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2 text-xs text-zinc-400 font-bold">%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Shift Worker Sleep Quality Log */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Moon className="w-4 h-4 text-indigo-500" />
            <h3 className="font-bold text-sm text-zinc-900 dark:text-white">
              수면 시간 및 숙면도 (교대근무 핵심)
            </h3>
          </div>
          <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold">
            목표: 7~8시간
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
              총 수면 시간 (시간)
            </label>
            <input
              type="number"
              step="0.5"
              value={sleepInput}
              onChange={(e) => setSleepInput(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-sm font-bold text-zinc-900 dark:text-white text-center focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
              수면의 질 (암막/숙면)
            </label>
            <div className="flex gap-1 justify-center py-1">
              {[1, 2, 3, 4, 5].map((star) => {
                const currentRating = record.sleepQuality || 4;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => onUpdateRecord({ sleepQuality: star })}
                    className={`text-lg transition-transform ${
                      star <= currentRating ? 'scale-110 text-amber-400' : 'text-zinc-300 dark:text-zinc-700'
                    }`}
                  >
                    ★
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-800/40 p-2 rounded-lg">
          💡 수면이 부족하면 식욕 억제 호르몬(렙틴)이 감소하고 코르티솔이 치솟아 체지방이 잘 빠지지 않습니다.
        </p>
      </div>

      {/* Hunger & Carb Craving Self-Assessment */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <HeartPulse className="w-4 h-4 text-rose-500" />
          <h3 className="font-bold text-sm text-zinc-900 dark:text-white">
            오늘의 컨디션 & 식욕 체크
          </h3>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
              <span>배고픔 정도:</span>
              <span className="font-bold text-emerald-600">
                {record.hungerScore === 1 ? '편안함 (1점)' : record.hungerScore === 3 ? '적당함 (3점)' : `${record.hungerScore || 2}점 (참을만함)`}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5 text-center">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onUpdateRecord({ hungerScore: s })}
                  className={`py-1.5 rounded-lg text-xs font-bold border transition-all ${
                    (record.hungerScore || 2) === s
                      ? 'bg-rose-500 text-white border-rose-500'
                      : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700'
                  }`}
                >
                  {s}점
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
              <span>탄수화물 갈망 (달달한 것, 빵/면 욕구):</span>
              <span className="font-bold text-amber-600">
                {(record.cravingScore || 2) >= 4 ? '강한 유혹 (오이 섭취 추천)' : `${record.cravingScore || 2}점`}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5 text-center">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onUpdateRecord({ cravingScore: s })}
                  className={`py-1.5 rounded-lg text-xs font-bold border transition-all ${
                    (record.cravingScore || 2) === s
                      ? 'bg-amber-500 text-white border-amber-500'
                      : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700'
                  }`}
                >
                  {s}점
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Exercise Tracker */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <Dumbbell className="w-4 h-4 text-emerald-600" />
          <h3 className="font-bold text-sm text-zinc-900 dark:text-white">
            운동 기록
          </h3>
        </div>

        <div className="grid grid-cols-4 gap-1.5 mb-3">
          {[
            { id: 'walking', label: '가벼운 산책' },
            { id: 'hiit', label: '인터벌 (HIIT)' },
            { id: 'strength', label: '근력 운동' },
            { id: 'stretching', label: '스트레칭' },
          ].map((type) => (
            <button
              key={type.id}
              type="button"
              onClick={() => setExerciseType(type.id)}
              className={`py-2 px-1 text-center rounded-xl text-xs font-bold border transition-colors ${
                exerciseType === type.id
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            운동 시간:
          </span>
          <div className="flex items-center gap-2">
            {[15, 30, 45, 60].map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => setExerciseDuration(mins)}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg border ${
                  exerciseDuration === mins
                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 border-emerald-400'
                    : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700'
                }`}
              >
                {mins}분
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Diary & Reflection Memo */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-xs">
        <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-2">
          오늘의 다이어트 일기 & 한줄 메모
        </label>
        <textarea
          rows={3}
          value={memoText}
          onChange={(e) => setMemoText(e.target.value)}
          placeholder="오늘 야간 근무 중 느낀 점, 쉐이크 맛, 몸의 변화 등을 자유롭게 기록하세요..."
          className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-xl p-3 text-xs text-zinc-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
        />
      </div>

    </div>
  );
};
