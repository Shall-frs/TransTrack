import {
  CORRIDORS,
  INITIAL_FLEET,
  INITIAL_REPORTS,
  ADMIN_ANNOUNCEMENTS,
  DRIVER_TRIP_HISTORY,
  INITIAL_ACCOUNTS,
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

export function escapeHtml(value = '') {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const state = {
  // Authentication & Start Screen
  authenticated: false,
  authStep: 'start', // 'start' | 'choose-role' | 'login' | 'register' | 'forgot'
  authRole: 'passenger', // 'passenger' | 'driver' | 'admin'

  role: 'passenger', // 'passenger' | 'driver' | 'admin'
  // Passenger tabs: 'home' | 'routes' | 'saved' | 'profile' (+ subview 'report')
  // Driver tabs: 'driver-home' | 'driver-trip' | 'driver-history' | 'driver-profile' (+ subview 'driver-report')
  // Admin tabs: 'admin-home' | 'admin-fleet' | 'admin-routes' | 'admin-reports' | 'admin-accounts'
  tab: 'home',

  // Passenger detail subviews
  selectedCorridorId: null,
  expandedStopId: null,
  selectedHalteId: null,
  selectedFleetId: null,
  savedSubTab: 'routes', // 'routes' | 'stops'
  reportSubTab: 'form', // 'form' | 'history'
  reportType: 'Armada Telat',

  // Route planner
  plannerOrigin: 'Lokasi Anda (Cibiru, Bandung)',
  plannerDest: 'Kebon Kalapa',
  plannerFilter: 'fastest', // 'fastest' | 'least-walk' | 'cheapest'
  routeSearchQuery: '',

  // Map state
  mapFilterCorridor: 'ALL',
  showLiveBuses: true,
  bannerDismissed: false,

  // Data collections
  corridors: deepClone(CORRIDORS || []),
  fleet: deepClone(INITIAL_FLEET || []),
  reports: deepClone(INITIAL_REPORTS || []),
  announcements: deepClone(ADMIN_ANNOUNCEMENTS || []),
  driverHistory: deepClone(DRIVER_TRIP_HISTORY || []),
  driverNotifications: [], // Diisi dari GET /api/supir/notifikasi & /topic/notifikasi/{idAkun}
  accounts: deepClone(INITIAL_ACCOUNTS || []),

  // Saved bookmarks
  savedRouteIds: ['R1', 'R5'],
  savedStopIds: ['H-SUMMARECON', 'H-ALMASOEM'],

  // Passenger profile
  passengerProfile: {
    idAkun: null,
    idPengguna: null,
    name: 'Putri Nurfatimah',
    initials: 'PN',
    email: 'putrinurfatimah@student.upi.edu',
    phone: '+62 8123-4567-8901',
    preference: 'Tercepat: jalan kaki maks. 300 m',
    notificationsEnabled: true,
    locationEnabled: true,
  },

  // Driver state
  driverState: {
    idAkun: null,
    idSupir: null,
    name: 'Guntur D. K. W. D. P',
    initials: 'GD',
    email: 'gunturdkwdp@transtrack.id',
    driverId: 'SPR-014',
    fleetId: 'TT-04',
    corridorId: 'R1',
    phone: '+62 8123-4567-8901',
    sim: '17267-28811-92461',
    online: true,
    tripActive: false,
    tripSeconds: 0,
    currentStopIdx: 1, // 0..stops.length-1
    roadCondition: 'Lancar', // 'Lancar' | 'Padat' | 'Macet'
    shareLocation: true,
    adminNotif: true,
    reportType: 'Kendaraan Bermasalah',
  },

  // Admin UI state
  adminState: {
    idAkun: null,
    idAdmin: null,
    fleetFilter: 'Semua', // 'Semua' | 'Aktif' | 'Standby' | 'Servis' | 'Nonaktif'
    fleetSearch: '',
    reportFilter: 'Semua', // 'Semua' | 'Baru' | 'Diproses' | 'Selesai' | 'Ditolak'
    selectedReportId: 'LP-0127', // Diisi ulang dari idLaporan backend saat fetch
    selectedAdminRouteId: 'R1',
    accountSubTab: 'drivers', // 'drivers' | 'passengers'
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
}

const STORAGE_KEY = 'transtrack_erpeel_v2';

export function saveStateToStorage(targetState = state) {
  try {
    const payload = {
      role: targetState.role,
      authRole: targetState.authRole,
      passengerProfile: targetState.passengerProfile,
      savedRouteIds: targetState.savedRouteIds,
      savedStopIds: targetState.savedStopIds,
      reports: targetState.reports,
      fleet: targetState.fleet,
      corridors: targetState.corridors,
      driverHistory: targetState.driverHistory,
      driverState: targetState.driverState,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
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
}
