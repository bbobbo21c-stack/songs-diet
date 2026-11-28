import React, { useState, useMemo } from 'react';
import { 
  Search, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  SlidersHorizontal, 
  HelpCircle,
  Sparkles
} from 'lucide-react';
import { FOOD_DATABASE, SHAKE_BUYING_CHECKLIST } from '../data/switchOnData';
import { FoodItem } from '../types/diet';

export const FoodGuideView: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'allowed' | 'conditional' | 'forbidden'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'food_dict' | 'shake_guide' | 'science'>('food_dict');

  // Filtered food list
  const filteredFoods = useMemo(() => {
    return FOOD_DATABASE.filter((food) => {
      // Search text match
      const matchesSearch = 
        food.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        food.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        food.switchOnTip.toLowerCase().includes(searchQuery.toLowerCase());

      // Status match
      const matchesStatus = statusFilter === 'all' || food.status === statusFilter;

      // Category match
      const matchesCategory = categoryFilter === 'all' || food.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [searchQuery, statusFilter, categoryFilter]);

  const categories = [
    { id: 'all', label: '전체' },
    { id: 'protein', label: '단백질' },
    { id: 'vegetable', label: '채소·해조류' },
    { id: 'carb', label: '탄수화물' },
    { id: 'snack_drink', label: '간식·음료' },
    { id: 'fat', label: '기름·양념' },
  ];

  return (
    <div className="space-y-4 pb-20">
      
      {/* Top Segmented Control */}
      <div className="flex bg-zinc-200 dark:bg-zinc-800 p-1 rounded-xl">
        <button
          onClick={() => setActiveTab('food_dict')}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
            activeTab === 'food_dict'
              ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
          }`}
        >
          허용·금기 식품사전
        </button>
        <button
          onClick={() => setActiveTab('shake_guide')}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
            activeTab === 'shake_guide'
              ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
          }`}
        >
          단백질 쉐이크 선택법
        </button>
        <button
          onClick={() => setActiveTab('science')}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
            activeTab === 'science'
              ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
          }`}
        >
          원리 & 왜 금지인가?
        </button>
      </div>

      {activeTab === 'food_dict' && (
        <>
          {/* Search Box */}
          <div className="bg-white dark:bg-zinc-900 p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="음식 이름 검색 (예: 커피, 바나나, 삼겹살, 계란, 두부)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl pl-9 pr-3 py-2 text-xs font-medium text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-2.5 text-xs text-zinc-400 hover:text-zinc-600"
                >
                  지우기
                </button>
              )}
            </div>

            {/* Status Pills */}
            <div className="flex gap-1.5">
              <button
                onClick={() => setStatusFilter('all')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  statusFilter === 'all'
                    ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                }`}
              >
                전체 ({FOOD_DATABASE.length})
              </button>
              <button
                onClick={() => setStatusFilter('allowed')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  statusFilter === 'allowed'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                }`}
              >
                허용 (초록)
              </button>
              <button
                onClick={() => setStatusFilter('conditional')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  statusFilter === 'conditional'
                    ? 'bg-amber-600 text-white'
                    : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                }`}
              >
                조건부 (노랑)
              </button>
              <button
                onClick={() => setStatusFilter('forbidden')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  statusFilter === 'forbidden'
                    ? 'bg-rose-600 text-white'
                    : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                }`}
              >
                금기 (빨강)
              </button>
            </div>

            {/* Category Filter Horizontal Scroll */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 pt-1 no-scrollbar text-xs">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`px-3 py-1 rounded-full whitespace-nowrap font-medium transition-colors ${
                    categoryFilter === cat.id
                      ? 'bg-emerald-600 text-white font-bold'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Food Cards Grid */}
          <div className="space-y-2.5">
            {filteredFoods.length === 0 ? (
              <div className="p-8 text-center text-zinc-400 text-xs bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                검색된 음식이 없습니다. 다른 키워드로 검색해보세요.
              </div>
            ) : (
              filteredFoods.map((food) => {
                let badgeBg = 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800';
                let IconComponent = CheckCircle;
                let statusLabel = '허용';

                if (food.status === 'conditional') {
                  badgeBg = 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800';
                  IconComponent = AlertTriangle;
                  statusLabel = '조건부';
                } else if (food.status === 'forbidden') {
                  badgeBg = 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-800';
                  IconComponent = XCircle;
                  statusLabel = '절대 금기';
                }

                return (
                  <div
                    key={food.id}
                    className="p-3.5 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-sm text-zinc-900 dark:text-white">
                            {food.name}
                          </h4>
                          <span className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2 py-0.5 rounded-full border ${badgeBg}`}>
                            <IconComponent className="w-3 h-3" />
                            {statusLabel}
                          </span>
                        </div>
                        <span className="text-[11px] text-zinc-500 font-medium block mt-0.5">
                          {food.allowedPhases}
                        </span>
                      </div>
                    </div>

                    {food.conditionNote && (
                      <div className="mt-2 text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 p-2 rounded-lg border border-amber-200/60 dark:border-amber-800/40">
                        ⚠️ {food.conditionNote}
                      </div>
                    )}

                    <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {food.description}
                    </p>

                    <div className="mt-2 pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs text-emerald-700 dark:text-emerald-300 font-medium flex items-start gap-1">
                      <span className="font-bold shrink-0">박용우 팁:</span>
                      <span className="leading-relaxed">{food.switchOnTip}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}

      {/* Tab: Shake Buying Guide */}
      {activeTab === 'shake_guide' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-xs">
            <h3 className="font-extrabold text-sm text-zinc-900 dark:text-white mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              박용우 박사의 단백질 쉐이크 선정 5대 기준
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-4 leading-relaxed">
              다이어트용 단백질 파우더는 영양 성분표를 반드시 확인하고 골라야 합니다. 당류나 탄수화물이 많은 제품은 오히려 인슐린을 분비시켜 다이어트를 망칩니다.
            </p>

            <div className="space-y-2.5">
              {SHAKE_BUYING_CHECKLIST.map((chk, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-zinc-50 dark:bg-zinc-800/40 rounded-xl border border-zinc-200 dark:border-zinc-700/60"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-zinc-900 dark:text-white">
                      {chk.item}
                    </span>
                    <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md border border-emerald-300 dark:border-emerald-800">
                      {chk.target}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    {chk.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-4 rounded-2xl text-xs text-emerald-900 dark:text-emerald-200 space-y-2">
            <h4 className="font-bold">💡 쉐이크 맛있고 편하게 타먹는 법</h4>
            <ul className="space-y-1 list-disc list-inside text-emerald-800 dark:text-emerald-300">
              <li>우유는 유당(젖당)이 있어 1주차에는 피하고 <strong>물 또는 무가당 아몬드유(언스위트), 무가당 두유</strong>를 사용하세요.</li>
              <li>찬물에 잘 안 녹는다면 미온수를 조금 먼저 넣고 흔든 뒤 찬물을 섞으세요.</li>
              <li>야간 근무 시에는 보틀에 파우더만 미리 담아 출근 후 정수기 물을 채워 흔들어 드시면 아주 편리합니다.</li>
            </ul>
          </div>
        </div>
      )}

      {/* Tab: The Medical Science behind the Rules */}
      {activeTab === 'science' && (
        <div className="space-y-3">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-2">
            <h3 className="font-bold text-sm text-rose-600 flex items-center gap-1.5">
              <span>🚫</span>
              왜 과일은 몸에 좋은데 4주간 금지일까요?
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              과일에 든 <strong>과당(Fructose)</strong>은 포도당과 달리 인슐린의 통제를 받지 않고 간으로 직행합니다. 간에서 즉시 지방으로 합성되어 <strong>지방간과 내장지방</strong>을 만듭니다. 스위치온 기간에는 간의 글리코겐과 지방을 비워야 하므로, 3주차 소량의 베리류 외에는 모든 과일을 엄격히 차단합니다.
            </p>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-2">
            <h3 className="font-bold text-sm text-rose-600 flex items-center gap-1.5">
              <span>🚫</span>
              술은 왜 단 한 잔도 안 될까요?
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              알코올은 인체에 들어오는 순간 1급 독극물로 인식됩니다. 간은 모든 신진대사(지방 분해, 글리코겐 연소)를 전면 올스톱하고 <strong>48시간 동안 알코올 해독에만 매달립니다.</strong> 따라서 술을 마시면 지난 며칠간 쌓아 올린 케톤 대사 스위치가 완전히 꺼집니다.
            </p>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-2">
            <h3 className="font-bold text-sm text-emerald-600 flex items-center gap-1.5">
              <span>✨</span>
              14시간 공복이 왜 교대근무자에게 더 중요할까요?
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              불규칙한 교대근무는 생체 시계를 교란시킵니다. 이때 <strong>14시간 동안 위장을 완전히 비워주는 규칙적인 공복 시간</strong>을 제공하면, 신체는 낮밤이 바뀌더라도 자가포식(Autophagy)과 지방 연소 리듬을 되찾아 대사증후군 위험을 극적으로 낮춥니다.
            </p>
          </div>
        </div>
      )}

    </div>
  );
};
