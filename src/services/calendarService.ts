import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  User, 
  signOut 
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { ShiftType } from '../types/diet';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

export const CALENDAR_SCOPES = [
  'https://www.googleapis.com/auth/calendar.events',
];

const provider = new GoogleAuthProvider();
CALENDAR_SCOPES.forEach(scope => provider.addScope(scope));

let isSigningIn = false;
let cachedAccessToken: string | null = null;

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user && cachedAccessToken) {
      if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Google Calendar access token not received');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error) {
    console.error('Google Sign In error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const logoutGoogle = async () => {
  await signOut(auth);
  cachedAccessToken = null;
};

export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: { dateTime?: string; date?: string };
  end: { dateTime?: string; date?: string };
}

/**
 * Fetch calendar events for a date range (e.g. today or upcoming 7 days)
 */
export async function fetchCalendarEvents(timeMin: Date, timeMax: Date): Promise<GoogleCalendarEvent[]> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('구글 캘린더 연동을 위해 먼저 로그인이 필요합니다.');
  }

  const params = new URLSearchParams({
    timeMin: timeMin.toISOString(),
    timeMax: timeMax.toISOString(),
    singleEvents: 'true',
    orderBy: 'startTime',
    maxResults: '50',
  });

  const response = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?${params}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`캘린더 일정 조회 실패: ${errorText}`);
  }

  const data = await response.json();
  return data.items || [];
}

/**
 * Analyze calendar events to detect if today or a given day is Day shift (07:30~19:00), Night shift (19:00~07:00), or Off
 */
export function analyzeShiftFromEvents(events: GoogleCalendarEvent[], targetDateStr: string): {
  shiftType: ShiftType;
  detectedEventTitle?: string;
  matchedTime?: string;
} {
  // Look for events on targetDateStr
  for (const event of events) {
    const startStr = event.start.dateTime || event.start.date || '';
    if (!startStr.startsWith(targetDateStr)) continue;

    const summary = (event.summary || '').toLowerCase();
    
    // Check titles for Night shift
    if (
      summary.includes('야간') || 
      summary.includes('night') || 
      summary.includes('당직') || 
      summary.includes('19시') || 
      summary.includes('19:00')
    ) {
      return { shiftType: 'night', detectedEventTitle: event.summary };
    }

    // Check titles for Day shift
    if (
      summary.includes('주간') || 
      summary.includes('day') || 
      summary.includes('07:30') || 
      summary.includes('7시30분') || 
      summary.includes('아침')
    ) {
      return { shiftType: 'day', detectedEventTitle: event.summary };
    }

    // Check titles for Off
    if (
      summary.includes('휴무') || 
      summary.includes('비번') || 
      summary.includes('off') || 
      summary.includes('휴가')
    ) {
      return { shiftType: 'off', detectedEventTitle: event.summary };
    }

    // Check start time in dateTime
    if (event.start.dateTime) {
      const startTime = new Date(event.start.dateTime);
      const hours = startTime.getHours();
      // If starts around 18:00 ~ 20:00 -> Night shift (19:00)
      if (hours >= 18 && hours <= 21) {
        return { shiftType: 'night', detectedEventTitle: event.summary, matchedTime: `${hours}시 시작` };
      }
      // If starts around 07:00 ~ 08:30 -> Day shift (07:30)
      if (hours >= 6 && hours <= 8) {
        return { shiftType: 'day', detectedEventTitle: event.summary, matchedTime: `${hours}시 시작` };
      }
    }
  }

  // Default fallback
  return { shiftType: 'day' };
}

/**
 * Add a diet event to Google Calendar (with reminders)
 */
export async function createCalendarEvent(eventData: {
  summary: string;
  description: string;
  startDateTime: string; // ISO
  endDateTime: string;   // ISO
}): Promise<GoogleCalendarEvent> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('Google Calendar access token missing');
  }

  const payload = {
    summary: eventData.summary,
    description: eventData.description,
    start: {
      dateTime: eventData.startDateTime,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Seoul',
    },
    end: {
      dateTime: eventData.endDateTime,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Seoul',
    },
    reminders: {
      useDefault: false,
      overrides: [
        { method: 'popup', minutes: 10 },
        { method: 'popup', minutes: 0 },
      ],
    },
    colorId: '2', // Green color in Google Calendar
  };

  const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`일정 등록 실패: ${errorText}`);
  }

  return await response.json();
}
