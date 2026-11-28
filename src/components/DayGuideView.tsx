import React, { useState } from 'react';
import { 
  BookOpen, 
  Check, 
  AlertCircle, 
  HelpCircle, 
  Activity, 
  Coffee, 
  ShieldAlert, 
  ChevronRight,
  Info
} from 'lucide-react';
import { DAY_PLANS } from '../data/switchOnData';
import { DayDietPlan } from '../types/diet';

interface DayGuideViewProps {
  currentDay: number;
  onSelectDay: (day: number) => void;
}

export const DayGuideView: React.FC<DayGuideViewProps> = ({
  currentDay,
  onSelectDay,
}) => {
  const [selectedDay, setSelectedDay] = useState<number>(currentDay);
  const plan: DayDietPlan = DAY_PLANS[selectedDay] || DAY_PLANS[1];

  const handleDayClick = (d: number) => {
    setSelectedDay(d);
  };

  return (
    <div className="space-y-4 pb-20">
      
      {/* Top Title Banner */}
      <div className="bg-gradient-to-r from-teal-700 to-emerald-600 text-white rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-emerald-200" />
          <h2 className="font-extrabold text-base">스위치온 1일차~4주차 식단 가이드</h2>
        </div>
        <p className="mt-1 text-xs text-emerald-100 leading-relaxed">
          박용우 박사의 단계별 식단 수칙과 1일차·2일차 고비 극복법을 완벽하게 정리했습니다.
        </p>
      </div>

      {/* Day Selector Ribbon */}
      <div className="bg-white dark:bg-zinc-900 p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
            일차 선택 (1일차 ~ 28일차)
          </span>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
            {selectedDay <= 3 ? '1단계 쉐이크 전용' : selectedDay <= 7 ? '1단계 점심 식사' : '2~4단계'}
          </span>
        </div>

        {/* 1st Week Highlight Buttons */}
        <div className="grid grid-cols-7 gap-1.5 mb-2">
          {[1, 2, 3, 4, 5, 6, 7].map((d) => {
            const isSelected = selectedDay === d;
            const isToday = currentDay === d;
            return (
              <button
                key={d}
                onClick={() => handleDayClick(d)}
                className={`py-2 rounded-xl text-center flex flex-col items-center justify-center transition-all ${
                  isSelected
                    ? 'bg-emerald-600 text-white font-bold shadow-md shadow-emerald-600/30 ring-2 ring-emerald-500/30'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
              >
                <span className="text-[10px] opacity-80">{d <= 3 ? '단식' : '식사'}</span>
                <span className="text-sm font-extrabold">{d}일</span>
                {isToday && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>

        {/* 2nd ~ 4th Weeks Dropdown */}
        <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs">
          <span className="text-zinc-500 dark:text-zinc-400 text-[11px]">
            2주차~4주차 바로가기:
          </span>
          <div className="flex gap-1.5">
            <button
              onClick={() => handleDayClick(8)}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold ${
                selectedDay >= 8 && selectedDay <= 14
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300'
              }`}
            >
              2주차 (Day 8)
            </button>
            <button
              onClick={() => handleDayClick(15)}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold ${
                selectedDay >= 15 && selectedDay <= 21
                  ? 'bg-indigo-600 text-white'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300'
              }`}
            >
              3주차 (Day 15)
            </button>
            <button
              onClick={() => handleDayClick(22)}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold ${
                selectedDay >= 22
                  ? 'bg-purple-600 text-white'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300'
              }`}
            >
              4주차 (Day 22)
            </button>
          </div>
        </div>
      </div>

      {/* Special Comparison Card: 1일차 vs 2일차 Deep Dive */}
      {(selectedDay === 1 || selectedDay === 2 || selectedDay === 3) && (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <h3 className="font-extrabold text-sm text-amber-950 dark:text-amber-100">
              {selectedDay === 1 ? '1일차: 신체 변화 & 식단 핵심' : '2일차: 최대 고비 극복 가이드'}
            </h3>
          </div>

          <div className="text-xs text-amber-900 dark:text-amber-200 space-y-2 leading-relaxed">
            {selectedDay === 1 ? (
              <>
                <p>
                  <strong>신체 내부 상황:</strong> 몸에 저장되어 있던 간과 근육의 탄수화물(글리코겐)을 모두 고갈시키는 과정입니다. 탄수화물이 끊기면 뇌는 당황하여 탄수화물을 내놓으라고 신호를 보내므로 허기감이 강할 수 있습니다.
                </p>
                <p>
                  <strong>식단 처방:</strong> 일반 식사는 전면 중단하고 <strong>단백질 쉐이크만 4회(3~4시간 간격)</strong> 섭취합니다. 쉐이크를 통해 근육 손실을 막고 신진대사를 유지합니다.
                </p>
              </>
            ) : selectedDay === 2 ? (
              <>
                <p>
                  <strong>가장 큰 고비인 이유:</strong> 글리코겐이 바닥나고 몸이 지방을 에너지로 쓰는 '케톤체'를 막 생성하기 시작하는 과도기입니다. 두통, 어지럼증, 나른함, 기운 없음 등의 <strong>'탄수화물 금단 증상(Keto flu)'</strong>이 나타날 수 있습니다.
                </p>
                <p>
                  <strong>2일차 극복 솔루션:</strong> 물을 2L 이상 충분히 마시고, 천일염 소량이나 미온수를 드세요. 참기 힘들 정도의 허기에는 <strong>오이, 양배추, 두부 반모</strong>를 씹어 드시면 바로 진정됩니다!
                </p>
              </>
            ) : (
              <>
                <p>
                  <strong>지방 연소 엔진 풀가동:</strong> 3일차에 접어들면 탄수화물 금단 증상이 가라앉고 몸이 놀랍도록 가벼워집니다. 인슐린 저항성이 빠르게 개선되며 내일부터 시작되는 첫 점심 식사를 맞이할 준비가 끝납니다.
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {/* Selected Day Main Content */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
        
        {/* Header of selected day */}
        <div className="pb-3 border-b border-zinc-100 dark:border-zinc-800 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black bg-emerald-600 text-white px-2 py-0.5 rounded-md">
                DAY {selectedDay}
              </span>
              <span className="text-xs font-semibold text-zinc-500">
                {plan.phaseTitle}
              </span>
            </div>
            <h3 className="mt-1.5 font-bold text-base text-zinc-900 dark:text-white">
              {plan.mealTypeSummary}
            </h3>
          </div>
          {selectedDay !== currentDay && (
            <button
              onClick={() => onSelectDay(selectedDay)}
              className="text-xs font-bold px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800"
            >
              오늘로 지정
            </button>
          )}
        </div>

        {/* Must-Do Key Rules */}
        <div>
          <h4 className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 mb-2.5">
            <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
            오늘 반드시 지켜야 할 원칙
          </h4>
          <ul className="space-y-1.5">
            {plan.keyRules.map((rule, idx) => (
              <li
                key={idx}
                className="text-xs text-zinc-700 dark:text-zinc-300 flex items-start gap-2 bg-zinc-50 dark:bg-zinc-800/40 p-2.5 rounded-xl border border-zinc-100 dark:border-zinc-800"
              >
                <span className="w-4 h-4 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0 font-bold text-[10px] mt-0.5">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 4-Slot Meal Recommendation Breakdown */}
        <div>
          <h4 className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 mb-2.5">
            <Info className="w-4 h-4 text-teal-600" />
            시간대별 식단 구성표
          </h4>
          <div className="space-y-2">
            {plan.mealsDescription.map((meal, idx) => (
              <div
                key={idx}
                className="p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-200 dark:border-zinc-800"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    {meal.slot}
                  </span>
                  <span className="text-[11px] font-bold text-zinc-800 dark:text-zinc-200 bg-white dark:bg-zinc-700 px-2 py-0.5 rounded-md border border-zinc-200 dark:border-zinc-600">
                    {meal.recommendation}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {meal.details}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Emergency Snacks */}
        <div>
          <h4 className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 mb-2">
            <HelpCircle className="w-4 h-4 text-emerald-600" />
            배고플 때 먹을 수 있는 긴급 구제 식품
          </h4>
          <div className="grid grid-cols-2 gap-2">
            {plan.emergencySnacks.map((snack, idx) => (
              <div
                key={idx}
                className="p-2.5 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40 rounded-xl text-xs text-emerald-900 dark:text-emerald-200 font-medium"
              >
                ✓ {snack}
              </div>
            ))}
          </div>
        </div>

        {/* Shift Worker Tailored Advice */}
        <div className="p-3.5 bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950/30 dark:to-blue-950/30 border border-indigo-200 dark:border-indigo-800/50 rounded-xl space-y-1.5">
          <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-200 font-bold text-xs">
            <span>🌙</span>
            <span>교대근무자를 위한 맞춤 팁</span>
          </div>
          <p className="text-xs text-indigo-800 dark:text-indigo-300 leading-relaxed">
            {plan.shiftWorkerTip}
          </p>
        </div>

        {/* Workout & Caffeine Guidance */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
          <div className="p-3 bg-zinc-50 dark:bg-zinc-800/40 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-zinc-800 dark:text-zinc-200 mb-1">
              <Activity className="w-3.5 h-3.5 text-emerald-600" />
              <span>운동 권장 가이드</span>
            </div>
            <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed text-[11px]">
              {plan.exerciseTip}
            </p>
          </div>

          <div className="p-3 bg-zinc-50 dark:bg-zinc-800/40 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-zinc-800 dark:text-zinc-200 mb-1">
              <Coffee className="w-3.5 h-3.5 text-amber-600" />
              <span>카페인/커피 원칙</span>
            </div>
            <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed text-[11px]">
              {plan.caffeineRule}
            </p>
          </div>
        </div>

      </div>

    </div>
  );
};
