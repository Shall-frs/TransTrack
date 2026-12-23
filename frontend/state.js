import {
  INITIAL_CORRIDORS,
  INITIAL_FLEET,
  INITIAL_REPORTS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_DRIVER_HISTORY,
} from './data.js';

function deepClone(obj) {
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(obj);
    } catch {
      // Fallback ke JSON clone jika ada nilai yang tidak didukung structuredClone
    }
  }
  return JSON.parse(JSON.stringify(obj));
}

const STORAGE_KEY = 'transtrack_state_v1';
 d15401f (fix(frontend): export escapeHtml and complete state module)

export function escapeHtml(value = '') {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const state = {
  authenticated: false,
  authStep: 'start',
  authRole: 'passenger',
  currentUserId: null,
  role: 'passenger',
  tab: 'home',

  apiMode: 'demo',
  backendReachable: false,
  wsConnected: false,
  lastSyncAt: '-',

  bannerDismissed: false,
  plannerOrigin: 'Lokasi Anda (Cibiru, Bandung)',
  plannerDest: 'UNPAD Dipatiukur',
  plannerFilter: 'all',
  routeSearchQuery: '',

  selectedCorridorId: null,
  selectedHalteId: null,
  selectedFleetId: null,
  expandedStopId: null,

  mapFilterCorridor: 'ALL',
  showLiveBuses: true,


  // Data collections
  corridors: deepClone(CORRIDORS || []),
  fleet: deepClone(INITIAL_FLEET || []),
  reports: deepClone(INITIAL_REPORTS || []),
  announcements: deepClone(ADMIN_ANNOUNCEMENTS || []),
  driverHistory: deepClone(DRIVER_TRIP_HISTORY || []),
  driverNotifications: [], // Diisi dari GET /api/supir/notifikasi & /topic/notifikasi/{idAkun}
  accounts: deepClone(INITIAL_ACCOUNTS || []),

  savedRouteIds: ['K1'],
  savedStopIds: ['H-K1-1'],
  savedSubTab: 'routes',
 d15401f (fix(frontend): export escapeHtml and complete state module)

  reportSubTab: 'form',
  reportType: 'Keterlambatan',

  corridors: structuredClone(INITIAL_CORRIDORS || []),
  fleet: structuredClone(INITIAL_FLEET || []),
  reports: structuredClone(INITIAL_REPORTS || []),
  announcements: structuredClone(INITIAL_ANNOUNCEMENTS || []),
  driverHistory: structuredClone(INITIAL_DRIVER_HISTORY || []),

  passengerProfile: {
    name: 'Putri Nurfatimah',
    initials: 'PN',
    email: 'putrinurfatimah@gmail.com',
    phone: '0812-3456-7890',
    notificationsEnabled: true,
    locationEnabled: true,
    passwordUpdatedAt: null,
  },

  driverState: {
    name: 'Asep Supriatna',
    initials: 'AS',
    email: 'supir@transtrack.id',
    phone: '0813-2222-3333',
    driverId: 'SPR-014',
    fleetId: 'BRT-01',
    corridorId: 'K1',
    online: true,
    tripActive: false,
    tripSeconds: 0,
    currentStopIdx: 0,
    passengerCount: 12,
    roadCondition: 'Lancar',
    reportType: 'Kemacetan',
    shareLocation: true,
    adminNotif: true,
    lastGpsPush: '-',
  },

  adminState: {
    fleetFilter: 'ALL',
    fleetSearch: '',
    selectedAdminRouteId: 'K1',
    reportFilter: 'ALL',
    selectedReportId: 'LP-0128',
    accountSubTab: 'users',
  },
};

const listeners = new Set();


export function subscribe(fn) {
  if (typeof fn !== 'function') return () => {};
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function notify(reason = 'state') {
  listeners.forEach((fn) => {
    try {
      fn(state, reason);
    } catch (err) {
      console.error('State listener error:', err);
    }
  });
}

export function formatRp(amount) {
  const num = Number(amount);
  return 'Rp ' + (Number.isFinite(num) ? num : 0).toLocaleString('id-ID');
}

export function formatTimer(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;

export function subscribe(listener) {
  if (typeof listener === 'function') {
    listeners.add(listener);
  }
  return () => listeners.delete(listener);
}

export function notify(reason = 'update') {
  for (const listener of listeners) {
    try {
      listener(state, reason);
    } catch (err) {
      console.error('State listener error:', err);
    }
  }
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatTimer(totalSeconds = 0) {
  const sec = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const h = String(Math.floor(sec / 3600)).padStart(2, '0');
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
 d15401f (fix(frontend): export escapeHtml and complete state module)
}

export function saveStateToStorage(currentState = state) {
  try {
    const snapshot = {
      savedRouteIds: currentState.savedRouteIds,
      savedStopIds: currentState.savedStopIds,
      passengerProfile: currentState.passengerProfile,
      driverState: {
        name: currentState.driverState.name,
        initials: currentState.driverState.initials,
        email: currentState.driverState.email,
        phone: currentState.driverState.phone,
        driverId: currentState.driverState.driverId,
        shareLocation: currentState.driverState.shareLocation,
        adminNotif: currentState.driverState.adminNotif,
      },
      driverHistory: currentState.driverHistory,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch (err) {
    console.warn('Gagal menyimpan state ke localStorage:', err);
  }
}

export function loadStateFromStorage(targetState = state) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;

    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object') return;

    if (saved.passengerProfile && typeof saved.passengerProfile === 'object') {
      Object.assign(targetState.passengerProfile, saved.passengerProfile);
    }
    if (saved.driverState && typeof saved.driverState === 'object') {
      Object.assign(targetState.driverState, saved.driverState);
    }
    if (Array.isArray(saved.savedRouteIds)) targetState.savedRouteIds = saved.savedRouteIds;
    if (Array.isArray(saved.savedStopIds)) targetState.savedStopIds = saved.savedStopIds;
    if (Array.isArray(saved.reports) && saved.reports.length > 0) targetState.reports = saved.reports;
    if (Array.isArray(saved.fleet) && saved.fleet.length > 0) targetState.fleet = saved.fleet;
    if (Array.isArray(saved.corridors) && saved.corridors.length > 0) targetState.corridors = saved.corridors;
    if (Array.isArray(saved.driverHistory)) targetState.driverHistory = saved.driverHistory;
    if (typeof saved.role === 'string') targetState.role = saved.role;
    if (typeof saved.authRole === 'string') targetState.authRole = saved.authRole;

    // Reset ID identitas sesi agar selalu diisi dari respons login terbaru
    targetState.passengerProfile.idAkun = null;
    targetState.passengerProfile.idPengguna = null;
    targetState.driverState.idAkun = null;
    targetState.driverState.idSupir = null;
    targetState.adminState.idAkun = null;
    targetState.adminState.idAdmin = null;
    targetState.driverNotifications = [];

    // Selalu mulai dari layar auth saat refresh penuh
    targetState.authenticated = false;
    targetState.authStep = 'start';

    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.savedRouteIds)) targetState.savedRouteIds = parsed.savedRouteIds;
    if (Array.isArray(parsed.savedStopIds)) targetState.savedStopIds = parsed.savedStopIds;
    if (parsed.passengerProfile && typeof parsed.passengerProfile === 'object') {
      Object.assign(targetState.passengerProfile, parsed.passengerProfile);
    }
    if (parsed.driverState && typeof parsed.driverState === 'object') {
      Object.assign(targetState.driverState, parsed.driverState);
    }
    if (Array.isArray(parsed.driverHistory)) targetState.driverHistory = parsed.driverHistory;
 d15401f (fix(frontend): export escapeHtml and complete state module)
  } catch (err) {
    console.warn('Gagal memuat state dari localStorage:', err);
  }
}


export function clearLocalCache(targetState = state) {
  try {
    localStorage.removeItem(STORAGE_KEY);
    if (targetState) {
      targetState.driverNotifications = [];
    }
  } catch (err) {
    console.warn('Gagal menghapus cache localStorage:', err);
  }

export function clearLocalCache() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.warn('Gagal membersihkan cache lokal:', err);
  }
}
 d15401f (fix(frontend): export escapeHtml and complete state module)
