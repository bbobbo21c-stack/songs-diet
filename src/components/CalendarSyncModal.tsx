import React, { useState, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, 
  X, 
  Check, 
  RefreshCw, 
  Clock, 
  ShieldCheck, 
  AlertCircle, 
  ArrowRight,
  LogOut,
  Send
} from 'lucide-react';
import { 
  googleSignIn, 
  getAccessToken, 
  logoutGoogle, 
  fetchCalendarEvents, 
  createCalendarEvent, 
  analyzeShiftFromEvents, 
  GoogleCalendarEvent,
  auth
} from '../services/calendarService';
import { User, onAuthStateChanged } from 'firebase/auth';
import { ShiftType } from '../types/diet';
import { calculateScheduleTimeline, formatKoreanTime, SHIFT_PRESETS } from '../utils/shiftCalculator';
import { DAY_PLANS } from '../data/switchOnData';
import { playNotificationChime, playSuccessFanfare } from '../utils/audio';

interface CalendarSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentDay: number;
  currentShift: ShiftType;
  onApplyDetectedShift: (shift: ShiftType, wake: string, bed: string) => void;
}

export const CalendarSyncModal: React.FC<CalendarSyncModalProps> = ({
  isOpen,
  onClose,
  currentDay,
  currentShift,
  onApplyDetectedShift,
}) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [events, setEvents] = useState<GoogleCalendarEvent[]>([]);
  const [detectedShift, setDetectedShift] = useState<{ shiftType: ShiftType; title?: string } | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  
  // Write events confirmation modal state
  const [isConfirmingSync, setIsConfirmingSync] = useState(false);
  const [syncDaysCount, setSyncDaysCount] = useState<number>(3); // default 3 days
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncSuccessCount, setSyncSuccessCount] = useState<number | null>(null);

  // Monitor auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        const token = await getAccessToken();
        if (token) {
          loadEvents();
        }
      }
    });
    return () => unsubscribe();
  }, []);

  if (!isOpen) return null;

  const handleSignIn = async () => {
    setIsLoading(true);
    setStatusMessage('');
    try {
      const result = await googleSignIn();
      if (result) {
        setCurrentUser(result.user);
        playNotificationChime();
        await loadEvents();
      }
    } catch (err: unknown) {
      console.error(err);
      const message = err instanceof Error ? err.message : '로그인에 실패했습니다.';
      setStatusMessage(`구글 로그인 실패: ${message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await logoutGoogle();
    setCurrentUser(null);
    setEvents([]);
    setDetectedShift(null);
    setStatusMessage('로그아웃되었습니다.');
  };

  const loadEvents = async () => {
    setIsLoading(true);
    setStatusMessage('');
    try {
      const today = new Date();
      const minDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0);
      const maxDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 7, 23, 59, 59);

      const items = await fetchCalendarEvents(minDate, maxDate);
      setEvents(items);

      // Analyze shift for today
      const todayStr = today.toISOString().split('T')[0];
      const analysis = analyzeShiftFromEvents(items, todayStr);
      setDetectedShift({
        shiftType: analysis.shiftType,
        title: analysis.detectedEventTitle || analysis.matchedTime,
      });

      setStatusMessage(`구글 캘린더에서 총 ${items.length}개의 일정을 확인했습니다.`);
    } catch (err: unknown) {
      console.error(err);
      const message = err instanceof Error ? err.message : '캘린더 일정을 불러오지 못했습니다.';
      setStatusMessage(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyShift = () => {
    if (!detectedShift) return;
    const preset = SHIFT_PRESETS[detectedShift.shiftType];
    onApplyDetectedShift(detectedShift.shiftType, preset.defaultWakeTime, preset.defaultBedTime);
    playSuccessFanfare();
    setStatusMessage(`캘린더 일정에 따라 "${preset.label}" 스케줄이 적용되었습니다!`);
  };

  // Perform user-confirmed calendar event writing
  const handleExecuteCalendarSync = async () => {
    setIsSyncing(true);
    setStatusMessage('');
    try {
      const today = new Date();
      let createdCount = 0;

      for (let dayOffset = 0; dayOffset < syncDaysCount; dayOffset++) {
        const targetDate = new Date();
        targetDate.setDate(today.getDate() + dayOffset);
        const dateStr = targetDate.toISOString().split('T')[0];
        
        const dietDay = Math.min(28, currentDay + dayOffset);
        const dayPlan = DAY_PLANS[dietDay] || DAY_PLANS[1];
        
        // Determine shift for that day
        const analysis = analyzeShiftFromEvents(events, dateStr);
        const targetShiftType = analysis.shiftType || currentShift;
        const preset = SHIFT_PRESETS[targetShiftType];

        const timeline = calculateScheduleTimeline(
          preset.defaultWakeTime,
          preset.defaultBedTime,
          targetShiftType,
          dayPlan
        );

        // Filter intake and fasting events to push
        const itemsToCreate = timeline.filter(t => t.type === 'shake' || t.type === 'meal' || t.type === 'fast_start');

        for (const item of itemsToCreate) {
          const [hours, minutes] = item.scheduledTime.split(':').map(Number);
          
          const eventStart = new Date(targetDate);
          eventStart.setHours(hours, minutes, 0, 0);

          const eventEnd = new Date(eventStart);
          eventEnd.setMinutes(eventEnd.getMinutes() + 30); // 30 min duration

          let emoji = '🥛';
          if (item.type === 'meal') emoji = '🥗';
          if (item.type === 'fast_start') emoji = '⏳';

          const summary = `[스위치온 Day ${dietDay}] ${emoji} ${item.title}`;
          const description = `${item.description}\n\n- 상세: ${item.allowedDetail}\n- 교대근무: ${preset.label}\n- 규칙: 물 2L 이상, 14시간 공복 철저 준수!`;

          await createCalendarEvent({
            summary,
            description,
            startDateTime: eventStart.toISOString(),
            endDateTime: eventEnd.toISOString(),
          });
          createdCount++;
        }
      }

      setSyncSuccessCount(createdCount);
      setIsConfirmingSync(false);
      playSuccessFanfare();
      await loadEvents();
    } catch (err: unknown) {
      console.error(err);
      const message = err instanceof Error ? err.message : '캘린더 일정 작성 중 오류가 발생했습니다.';
      setStatusMessage(`캘린더 등록 실패: ${message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-t-2xl sm:rounded-2xl p-5 border border-zinc-200 dark:border-zinc-800 max-h-[92vh] overflow-y-auto shadow-2xl">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-xl">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-base text-zinc-900 dark:text-white">
                Google 캘린더 교대근무 연동
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                캘린더 일정 감지 및 스위치온 알림 자동 작성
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

        {/* Not Logged In State: Official Google Sign-In Button */}
        {!currentUser ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center text-3xl">
              📅
            </div>
            <div className="space-y-1 px-4">
              <h3 className="font-bold text-sm text-zinc-900 dark:text-white">
                Google 캘린더 계정을 연결하세요
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                구글 캘린더에 등록된 주간(07:30~19:00) 및 야간(19:00~07:00) 근무 일정을 읽어와 최적의 쉐이크 시간표를 계산하고, 알림 일정을 캘린더에 자동 작성합니다.
              </p>
            </div>

            <div className="pt-2 flex justify-center">
              {/* Official Google Material Sign-In Button */}
              <button
                type="button"
                onClick={handleSignIn}
                disabled={isLoading}
                className="flex items-center gap-3 px-5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-100 text-xs font-bold shadow-xs transition-all disabled:opacity-50 cursor-pointer"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                </svg>
                <span>{isLoading ? '연결 중...' : 'Google 계정으로 계속하기'}</span>
              </button>
            </div>
          </div>
        ) : (
          /* Logged In State */
          <div className="mt-4 space-y-4">
            
            {/* User Account Info Bar */}
            <div className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl border border-zinc-200 dark:border-zinc-700/60">
              <div className="flex items-center gap-2.5">
                {currentUser.photoURL ? (
                  <img src={currentUser.photoURL} alt="User" className="w-8 h-8 rounded-full" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
                    {currentUser.displayName?.[0] || 'U'}
                  </div>
                )}
                <div>
                  <div className="font-bold text-xs text-zinc-900 dark:text-white">
                    {currentUser.displayName || '구글 사용자'}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {currentUser.email}
                  </div>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="p-1.5 text-zinc-400 hover:text-rose-500 transition-colors"
                title="로그아웃"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

            {/* Shift Detection Result Card */}
            {detectedShift && (
              <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    오늘의 캘린더 근무 일정 분석 결과
                  </span>
                  <span className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300 bg-white dark:bg-zinc-800 px-2 py-0.5 rounded-md border border-emerald-300 dark:border-emerald-700">
                    {SHIFT_PRESETS[detectedShift.shiftType]?.shortLabel} 감지됨
                  </span>
                </div>

                <p className="text-xs text-emerald-800 dark:text-emerald-300">
                  {detectedShift.title ? (
                    <>발견된 일정: <strong>"{detectedShift.title}"</strong></>
                  ) : (
                    <>등록된 근무에 맞춰 <strong>{SHIFT_PRESETS[detectedShift.shiftType]?.label}</strong>로 판별되었습니다.</>
                  )}
                </p>

                <button
                  type="button"
                  onClick={handleApplyShift}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>이 교대근무 스케줄 앱에 즉시 적용하기</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Calendar Events List */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                  최근 7일간 캘린더 일정 ({events.length}개)
                </span>
                <button
                  onClick={loadEvents}
                  disabled={isLoading}
                  className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold flex items-center gap-1 hover:underline"
                >
                  <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
                  새로고침
                </button>
              </div>

              <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                {events.length === 0 ? (
                  <div className="text-center py-4 text-xs text-zinc-400">
                    등록된 일정이 없습니다.
                  </div>
                ) : (
                  events.slice(0, 8).map((evt) => {
                    const start = evt.start.dateTime || evt.start.date || '';
                    const dateDisplay = start.slice(5, 10);
                    const timeDisplay = start.length > 10 ? start.slice(11, 16) : '종일';
                    return (
                      <div
                        key={evt.id}
                        className="p-2 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 text-xs flex items-center justify-between"
                      >
                        <span className="font-medium text-zinc-800 dark:text-zinc-200 truncate pr-2">
                          {evt.summary}
                        </span>
                        <span className="text-[10px] text-zinc-500 font-mono shrink-0">
                          {dateDisplay} {timeDisplay}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Sync to Google Calendar Action Button */}
            <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setIsConfirmingSync(true)}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>내 Google 캘린더에 스위치온 식단 일정 작성하기</span>
              </button>
              <p className="text-[11px] text-center text-zinc-400 mt-1">
                사용자의 확인 후 쉐이크 시간 및 공복 시작 알림 일정을 캘린더에 추가합니다.
              </p>
            </div>

            {/* Success message */}
            {syncSuccessCount !== null && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 rounded-xl text-xs flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>성공적으로 {syncSuccessCount}개의 스위치온 일정이 구글 캘린더에 작성되었습니다!</span>
              </div>
            )}

            {statusMessage && (
              <p className="text-[11px] text-center text-zinc-500 dark:text-zinc-400">
                {statusMessage}
              </p>
            )}

          </div>
        )}

        {/* Confirmation Modal before writing to Google Calendar (MANDATORY per Workspace Skill) */}
        {isConfirmingSync && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <div className="w-full max-w-sm bg-white dark:bg-zinc-900 rounded-2xl p-5 border border-zinc-200 dark:border-zinc-800 shadow-2xl space-y-4">
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <h3 className="font-bold text-sm text-zinc-900 dark:text-white">
                  Google 캘린더 일정 작성 확인
                </h3>
              </div>

              <div className="text-xs text-zinc-600 dark:text-zinc-300 space-y-2 leading-relaxed">
                <p>
                  사용자의 Google 캘린더에 다음 내용의 스위치온 다이어트 일정을 자동으로 등록합니다:
                </p>
                <div className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs space-y-1">
                  <div>• <strong>1회차~4회차 쉐이크 & 점심 식단 일정</strong></div>
                  <div>• <strong>14시간 야간 공복 시작 알림</strong></div>
                  <div>• <strong>근무 형태:</strong> {SHIFT_PRESETS[currentShift]?.label}</div>
                  <div>• <strong>팝업 알림:</strong> 10분 전 및 정시 알림</div>
                </div>

                <div className="pt-1">
                  <label className="block text-[11px] font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    등록할 기간 선택:
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[1, 3, 7].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setSyncDaysCount(num)}
                        className={`py-1.5 text-xs font-bold rounded-lg border transition-colors ${
                          syncDaysCount === num
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
                        }`}
                      >
                        {num === 1 ? '오늘 1일' : `${num}일간`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsConfirmingSync(false)}
                  disabled={isSyncing}
                  className="flex-1 py-2 text-xs font-bold rounded-xl border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={handleExecuteCalendarSync}
                  disabled={isSyncing}
                  className="flex-1 py-2 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-md flex items-center justify-center gap-1.5"
                >
                  {isSyncing ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>작성 중...</span>
                    </>
                  ) : (
                    <span>동의 및 일정 작성</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
