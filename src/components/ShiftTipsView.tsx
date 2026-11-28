import React, { useState } from 'react';
import { 
  Moon, 
  Sun, 
  HelpCircle, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  ShieldCheck, 
  Clock, 
  Utensils 
} from 'lucide-react';
import { SHIFT_WORK_TIPS } from '../data/switchOnData';

export const ShiftTipsView: React.FC = () => {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: '야간 근무 시 구내식당에 라면이나 밥만 나오는데 어떡하죠?',
      a: '야간 근무 중 가장 실패하기 쉬운 원인이 구내식당 메뉴(컵라면, 튀김, 볶음밥)입니다. 스위치온 기간에는 반드시 텀블러에 단백질 파우더를 챙겨가거나, 삶은 계란 2~3개와 오이, 연두부를 미리 준비해 가세요. 1~3일차에는 쉐이크만 드시고, 4일차 이후 점심 대체 식사 때 구내식당을 이용한다면 밥은 1/2공기 이하로 덜고 국물은 건더기만, 고기/생선/나물 위주로 식판을 채우세요.',
    },
    {
      q: '주간에서 야간으로 바뀌는 날, 14시간 공복은 어떻게 유지하나요?',
      a: '주간 근무 후 다음날 야간으로 들어갈 때(예: 낮 근무 후 다음날 저녁 출근), 주간 근무 날 저녁 7시에 마지막 쉐이크를 드시고 공복에 들어갑니다. 다음날 오전 9시에 바로 먹지 마시고 공복을 14~16시간 유지한 뒤 낮 11시~12시에 첫 식사나 쉐이크를 시작해 야간 패턴으로 스무스하게 이어가세요. 공복 시간이 2~3시간 늘어나는 것은 지방 연소에 오히려 이롭습니다!',
    },
    {
      q: '새벽 3시에 배가 너무 고파서 집중이 안 되고 손이 떨려요.',
      a: '체온이 떨어지면서 저혈당처럼 느껴지는 "가짜 허기"입니다. 먼저 미온수나 따뜻한 루이보스티를 1~2잔 천천히 마셔 위를 채우세요. 그래도 힘들다면 미리 준비한 오이 스틱 1개 또는 두부 1/4모(소금 약간)를 씹어 드세요. 칼로리와 당류가 거의 없어 지방 연소 스위치를 끄지 않고 위기를 넘길 수 있습니다.',
    },
    {
      q: '퇴근 후 아침에 잠이 안 오는데 무언가 먹어도 되나요?',
      a: '절대 금물입니다! 야간 퇴근 직후 아침에 음식을 먹고 잠들면 인슐린이 분비된 상태에서 체온이 올라가 깊은 잠(서파 수면)을 방해하고, 섭취한 칼로리가 고스란히 내장지방으로 저장됩니다. 퇴근 후에는 미온수 한 잔만 마시고 암막 커튼을 치고 바로 주무셔야 합니다.',
    },
    {
      q: '24시간 당직 근무자는 쉐이크를 어떻게 배치하나요?',
      a: '당직 근무일에는 24시간 동안 4회의 섭취를 균등하게 분배하되, 야간 시간대(자정~새벽 6시)에는 가급적 섭취를 중단하고 10~12시간의 최소 공복을 지키려고 노력하세요. 단식 목표 시간을 탄력적으로 12~14시간으로 설정하시는 것을 추천합니다.',
    },
  ];

  return (
    <div className="space-y-4 pb-20">
      
      {/* Title Header */}
      <div className="bg-gradient-to-r from-zinc-900 to-indigo-950 text-white rounded-2xl p-4 shadow-sm border border-zinc-700/50">
        <div className="flex items-center gap-2">
          <Moon className="w-5 h-5 text-indigo-400" />
          <h2 className="font-extrabold text-base">교대근무자 스위치온 생존 백서</h2>
        </div>
        <p className="mt-1 text-xs text-zinc-300 leading-relaxed">
          불규칙한 교대근무 환경에서도 대사 스위치를 지켜내는 박용우 박사의 핵심 원칙
        </p>
      </div>

      {/* 6 Core Shift Survival Tips */}
      <div className="space-y-3">
        {SHIFT_WORK_TIPS.map((tip, idx) => (
          <div
            key={idx}
            className="p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                {tip.tag}
              </span>
              <span className="text-xs font-mono font-bold text-zinc-400">
                TIP #{idx + 1}
              </span>
            </div>

            <h3 className="font-bold text-sm text-zinc-900 dark:text-white mt-1">
              {tip.title}
            </h3>

            <p className="mt-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {tip.summary}
            </p>

            <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {tip.content}
            </p>
          </div>
        ))}
      </div>

      {/* Visual Shift Eating Timeline Comparison */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-3">
        <h3 className="font-extrabold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
          <Clock className="w-4 h-4 text-emerald-600" />
          주간 vs 야간 식사 타임테이블 한눈에 비교
        </h3>

        {/* Day shift row */}
        <div className="p-3 bg-amber-50/50 dark:bg-amber-950/20 rounded-xl border border-amber-200 dark:border-amber-800/40 text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-200">
            <Sun className="w-4 h-4 text-amber-600" />
            <span>주간 맞교대 (아침 07:30 ~ 저녁 19:00)</span>
          </div>
          <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
            • 06:00 기상 & 유산균 → 07:00 1회차 쉐이크 (출근 전) → 11:30 2회차 (점심) → 15:30 3회차 (오후) → 18:45 4회차 (퇴근 직전) → 19:00 이후 14시간 공복 시작 → 22:30 취침
          </p>
        </div>

        {/* Night shift row */}
        <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-xl border border-indigo-200 dark:border-indigo-800/40 text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-indigo-900 dark:text-indigo-200">
            <Moon className="w-4 h-4 text-indigo-600" />
            <span>야간 맞교대 (저녁 19:00 ~ 익일 아침 07:00)</span>
          </div>
          <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
            • 16:30 기상 & 유산균 → 17:30 1회차 쉐이크 (출근 전) → 21:30 2회차 (야간 전반) → 01:00 3회차 (휴게) → 04:30 4회차 (야간 후반 식사 완료) → 05:00 14시간 공복 시작 → 07:00 퇴근(물만) → 08:30 암막 취침
          </p>
        </div>
      </div>

      {/* Shift Worker FAQs Accordion */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-3">
        <h3 className="font-extrabold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-indigo-600" />
          교대근무자 단골 질문 FAQ
        </h3>

        <div className="space-y-2">
          {faqs.map((faq, idx) => {
            const isExpanded = expandedFaq === idx;
            return (
              <div
                key={idx}
                className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpandedFaq(isExpanded ? null : idx)}
                  className="w-full p-3 text-left font-bold text-xs flex items-center justify-between bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-900 dark:text-white transition-colors"
                >
                  <span className="flex-1 pr-2">Q. {faq.q}</span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-zinc-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
                  )}
                </button>
                {isExpanded && (
                  <div className="p-3 bg-white dark:bg-zinc-900 text-xs text-zinc-600 dark:text-zinc-400 border-t border-zinc-200 dark:border-zinc-800 leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
