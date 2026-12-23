import { USER_LOCATION, getAllStops, getBusPosition } from './data.js';
import {
  state,
  subscribe,
  notify,
  formatTimer,
  escapeHtml,
  saveStateToStorage,
  loadStateFromStorage,
  clearLocalCache,
} from './state.js';
import {
  setApiBaseUrl,
  getToken,
  clearToken,
  isNetworkError,
  mapReportStatusToBackend,
  normalizeFleet,
  normalizeNotification,
  checkBackendHealth,
  loginApi,
  registerApi,
  logoutApi,
  fetchAllLiveData,
  createLaporanApi,
  pushDriverPositionApi,
  markDriverNotifReadApi,
  adminCreateFleetApi,
  adminCreateTrayekApi,
  adminUpdateTarifApi,
  adminUpdateLaporanStatusApi,
} from './api.js';
import { connectWebSocket, disconnectWebSocket } from './ws.js';
import {
  initMap,
  invalidateMapSize,
  renderMapCorridorsAndStops,
  renderMapBuses,
  panToStop,
  panToCorridor,
  panToBus,
  centerOnUser,
  fitAllCorridors,
} from './map.js';
import { renderAuthScreen } from './auth.js';
import { renderPassengerPanel } from './passenger.js';
import { renderDriverDashboard } from './driver.js';
import { renderAdminDashboard } from './admin.js';
import {
  openAboutModal,
  openEditProfileModal,
  openAddFleetModal,
  openAddRouteModal,
  openApiConfigModal,
  closeModal,
  showToast,
  openSecurityModal,
  openChangePasswordModal,
} from './modals.js';

const NAV_CONFIG = {
  passenger: [
    { id: 'home', label: 'Beranda', icon: 'home' },
    { id: 'routes', label: 'Rute', icon: 'route' },
    { id: 'saved', label: 'Tersimpan', icon: 'bookmark' },
    { id: 'profile', label: 'Profil', icon: 'user' },
  ],
  driver: [
    { id: 'driver-home', label: 'Beranda', icon: 'home' },
    { id: 'driver-trip', label: 'Perjalanan', icon: 'navigation' },
    { id: 'driver-history', label: 'Riwayat', icon: 'clock' },
    { id: 'driver-profile', label: 'Profil', icon: 'user' },
  ],
  admin: [
    { id: 'admin-home', label: 'Beranda', icon: 'home' },
    { id: 'admin-fleet', label: 'Armada', icon: 'bus' },
    { id: 'admin-routes', label: 'Rute', icon: 'route' },
    { id: 'admin-reports', label: 'Laporan', icon: 'inbox' },
    { id: 'admin-accounts', label: 'Profil', icon: 'user' },
  ],
};

let adminIdentity = { name: 'Admin TransTrack', initials: 'AD' };
let mapInitialized = false;
let gpsTickCounter = 0;

function updateApiStatusBadge() {
  const badge = document.getElementById('api-status-badge');
  const text = document.getElementById('api-status-text');
  if (!badge || !text) return;

  badge.classList.remove('demo', 'live', 'ws-live');
  badge.classList.add(state.apiMode);

  if (state.apiMode === 'ws-live') text.textContent = 'WS LIVE';
  else if (state.apiMode === 'live') text.textContent = 'LIVE API';
  else text.textContent = 'DEMO MODE';
}

function updateLiveBusCounter() {
  const countEl = document.getElementById('live-bus-count');
  if (!countEl) return;
  countEl.textContent = String(state.fleet.filter((b) => b.status === 'Aktif').length);
}

function formatNowTime() {
  return new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function reconcileSelections() {
  if (state.corridors.length > 0) {
    if (!state.corridors.some((c) => c.id === state.adminState.selectedAdminRouteId)) {
      state.adminState.selectedAdminRouteId = state.corridors[0].id;
    }
    if (!state.corridors.some((c) => c.id === state.driverState.corridorId)) {
      state.driverState.corridorId = state.corridors[0].id;
    }
  }
  if (state.reports.length > 0) {
    if (!state.reports.some((r) => r.id === state.adminState.selectedReportId)) {
      state.adminState.selectedReportId = state.reports[0].id;
    }
  } else {
    state.adminState.selectedReportId = '';
  }
}

async function syncBackendData(showFeedback = false) {
  if (!state.backendReachable) {
    if (showFeedback) showToast('Backend belum terdeteksi (Mode Demo).', 'warning');
    return false;
  }

  try {
    const live = await fetchAllLiveData(state.role);
    if (live.corridors) state.corridors = live.corridors;
    if (live.fleet) state.fleet = live.fleet;
    if (Array.isArray(live.reports)) state.reports = live.reports;
    if (Array.isArray(live.announcements)) state.announcements = live.announcements;

    state.lastSyncAt = formatNowTime();
    state.apiMode = state.wsConnected ? 'ws-live' : 'live';
    reconcileSelections();
    updateApiStatusBadge();
    notify('sync');

    if (showFeedback) showToast('Data berhasil disinkronkan dari backend.', 'success');
    return true;
  } catch (err) {
    if (isNetworkError(err)) {
      state.backendReachable = false;
      state.wsConnected = false;
      state.apiMode = 'demo';
      disconnectWebSocket();
      updateApiStatusBadge();
    }
    if (showFeedback) showToast(err?.message || 'Gagal sinkron data dari backend.', 'error');
    return false;
  }
}

function handleIncomingArmadaUpdate(payload) {
  const items = Array.isArray(payload) ? payload : [payload];
  let changed = false;

  for (const raw of items) {
    if (!raw || typeof raw !== 'object') continue;
    const norm = normalizeFleet(raw, state.corridors);
    const idx = state.fleet.findIndex(
      (f) =>
        (norm.backendId !== null && f.backendId === norm.backendId) ||
        f.code === norm.code
    );
    if (idx >= 0) {
      state.fleet[idx] = { ...state.fleet[idx], ...norm };
    } else {
      state.fleet.push(norm);
    }
    changed = true;
  }

  if (!changed) return;
  state.lastSyncAt = formatNowTime();
  updateLiveBusCounter();

  if (state.authenticated && state.role === 'passenger') {
    renderMapBuses();
    if (state.selectedFleetId) notify('ws-armada');
  } else if (state.authenticated && state.role === 'admin') {
    notify('ws-armada');
  }
}

function handleIncomingNotifikasi(payload) {
  if (!payload || typeof payload !== 'object') return;
  const norm = normalizeNotification(payload);
  const exists = state.announcements.some(
    (a) =>
      (norm.backendId !== null && a.backendId === norm.backendId) ||
      a.id === norm.id
  );
  if (!exists) {
    state.announcements.unshift(norm);
  }
  if (state.role === 'driver' && state.driverState.adminNotif) {
    showToast(`Pengumuman: ${norm.title}`, 'info');
  }
  if (state.authenticated) notify('ws-notif');
}

function startWebSocketSync() {
  if (!state.backendReachable) return;
  connectWebSocket({
    onArmadaUpdate: handleIncomingArmadaUpdate,
    onNotifikasi: handleIncomingNotifikasi,
    onStatusChange: (connected) => {
      state.wsConnected = connected;
      state.apiMode = connected ? 'ws-live' : state.backendReachable ? 'live' : 'demo';
      updateApiStatusBadge();
    },
  });
}

async function probeBackend(showFeedback = false) {
  const health = await checkBackendHealth();
  state.backendReachable = Boolean(health.reachable);

  if (!state.backendReachable) {
    state.wsConnected = false;
    state.apiMode = 'demo';
    disconnectWebSocket();
    updateApiStatusBadge();
    if (showFeedback) showToast('Backend belum terdeteksi — aktifkan server di port 8080.', 'warning');
    notify('probe');
    return false;
  }

  state.apiMode = state.wsConnected ? 'ws-live' : 'live';
  updateApiStatusBadge();

  if (!health.authRequired || getToken()) {
    await syncBackendData(false);
    if (state.authenticated) startWebSocketSync();
  } else {
    notify('probe');
  }

  if (showFeedback) {
    showToast(
      health.authRequired && !getToken()
        ? 'Backend terhubung! Silakan masuk untuk memuat data JWT.'
        : 'Backend terhubung dan data tersinkron.',
      'success'
    );
  }
  return true;
}

async function pushDriverGpsOnce(showFeedback = false) {
  const d = state.driverState;
  const corridor =
    state.corridors.find((c) => c.id === d.corridorId) || state.corridors[0] || null;
  const bus = state.fleet.find((f) => f.code === d.fleetId || f.id === d.fleetId) || null;
  const stop = corridor?.stops?.[Math.min(d.currentStopIdx, Math.max(0, (corridor?.stops?.length || 1) - 1))];

  let lat = USER_LOCATION.lat;
  let lng = USER_LOCATION.lng;
  if (stop && Number.isFinite(Number(stop.lat)) && Number.isFinite(Number(stop.lng))) {
    lat = Number(stop.lat);
    lng = Number(stop.lng);
  } else if (bus) {
    const pos = getBusPosition(bus, state.corridors);
    lat = pos.lat;
    lng = pos.lng;
  }

  const speedKmh = d.roadCondition === 'Macet' ? 12 : d.roadCondition === 'Padat' ? 24 : 38;
  d.lastGpsPush = formatNowTime();

  if (bus) {
    bus.lat = lat;
    bus.lng = lng;
    bus.isLiveGps = true;
    bus.passengers = d.passengerCount;
    bus.speedKmh = speedKmh;
    bus.status = d.online ? 'Aktif' : 'Nonaktif';
    bus.lastUpdated = d.lastGpsPush;
  }

  if (state.backendReachable && getToken() && bus?.backendId) {
    try {
      await pushDriverPositionApi({
        idArmada: bus.backendId,
        latitude: lat,
        longitude: lng,
        kecepatanKmh: speedKmh,
        jumlahPenumpang: d.passengerCount,
      });
      if (showFeedback) showToast(`GPS & okupansi (${d.passengerCount} org) terkirim ke backend.`, 'success');
    } catch (err) {
      if (showFeedback) showToast(err?.message || 'Gagal kirim GPS ke backend.', 'error');
    }
  } else if (showFeedback) {
    showToast('Posisi & okupansi diperbarui secara lokal (Demo).', 'info');
  }

  notify('driver-gps');
}

function renderNavigation() {
  const items = NAV_CONFIG[state.role] || NAV_CONFIG.passenger;
  const newReportCount = state.reports.filter((r) => r.status === 'Baru').length;

  const primaryNav = document.getElementById('primary-nav');
  const mobileNav = document.getElementById('mobile-nav');

  const buildTabHtml = (item, isMobile) => {
    const active = state.tab === item.id ? 'active' : '';
    const badge =
      !isMobile && item.id === 'admin-reports' && newReportCount > 0
        ? `<span class="badge-count">${newReportCount}</span>`
        : '';
    return `
      <button class="${isMobile ? 'mobile-nav-btn' : 'nav-tab'} ${active}" data-action="go-tab" data-tab="${item.id}">
        <i data-lucide="${item.icon}"></i>
        <span>${item.label}</span>
        ${badge}
      </button>
    `;
  };

  if (primaryNav) primaryNav.innerHTML = items.map((i) => buildTabHtml(i, false)).join('');
  if (mobileNav) mobileNav.innerHTML = items.map((i) => buildTabHtml(i, true)).join('');

  document.querySelectorAll('.role-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.role === state.role);
  });

  const avatarEl = document.getElementById('header-avatar');
  const nameEl = document.getElementById('header-user-name');
  const roleEl = document.getElementById('header-user-role');
  const roleBadgeEl = document.getElementById('header-role-badge');

  if (state.role === 'passenger') {
    avatarEl.textContent = state.passengerProfile.initials;
    nameEl.textContent = state.passengerProfile.name;
    roleEl.textContent = 'Penumpang';
    roleBadgeEl?.classList.add('hidden');
  } else if (state.role === 'driver') {
    avatarEl.textContent = state.driverState.initials;
    nameEl.textContent = state.driverState.name;
    roleEl.textContent = `Supir • ${state.driverState.fleetId}`;
    if (roleBadgeEl) {
      roleBadgeEl.textContent = 'SUPIR';
      roleBadgeEl.classList.remove('hidden');
    }
  } else {
    avatarEl.textContent = adminIdentity.initials;
    nameEl.textContent = adminIdentity.name;
    roleEl.textContent = 'Operator Bandung';
    if (roleBadgeEl) {
      roleBadgeEl.textContent = 'ADMIN';
      roleBadgeEl.classList.remove('hidden');
    }
  }

  updateApiStatusBadge();
}

function renderMapCorridorChips() {
  const container = document.getElementById('map-corridor-chips');
  if (!container) return;

  const allBtn = `
    <button class="map-corridor-pill ${state.mapFilterCorridor === 'ALL' ? 'active' : ''}" data-action="map-filter-corridor" data-id="ALL">
      Semua Koridor
    </button>
  `;
  const corridorBtns = state.corridors
    .map(
      (c) => `
      <button class="map-corridor-pill ${state.mapFilterCorridor === c.id ? 'active' : ''}" data-action="map-filter-corridor" data-id="${escapeHtml(c.id)}">
        <span class="swatch" style="background:${escapeHtml(c.color)}"></span>
        ${escapeHtml(c.code)}
      </button>
    `
    )
    .join('');

  container.innerHTML = allBtn + corridorBtns;
}

function ensureMapInitialized() {
  if (mapInitialized) return;
  mapInitialized = true;
  initMap({
    onSelectStop: (stopId, corridorId) => {
      if (state.role !== 'passenger') return;
      state.selectedHalteId = stopId;
      state.selectedCorridorId = corridorId;
      state.selectedFleetId = null;
      notify();
      panToStop(stopId);
    },
    onSelectBus: (fleetId) => {
      if (state.role !== 'passenger') return;
      state.selectedFleetId = fleetId;
      notify();
      panToBus(fleetId);
    },
    onSelectCorridor: (corridorId) => {
      if (state.role !== 'passenger') return;
      state.selectedCorridorId = corridorId;
      state.selectedHalteId = null;
      state.selectedFleetId = null;
      notify();
      panToCorridor(corridorId);
    },
  });
}

function syncAuthContainerClasses(authRoot) {
  if (!authRoot) return;
  authRoot.classList.remove(
    'auth-stage-active',
    'auth-step-start',
    'auth-step-choose-role',
    'auth-step-login',
    'auth-step-register',
    'auth-step-google-signin',
    'auth-step-forgot',
    'auth-step-otp',
    'auth-step-updatepw'
  );
  if (!state.authenticated) {
    authRoot.classList.add('auth-stage-active');
    if (state.authStep) {
      authRoot.classList.add(`auth-step-${state.authStep}`);
    }
  }
}

function decorateFloatingAuthCard(authRoot) {
  if (state.authenticated || state.authStep !== 'start' || !authRoot) return;

  const card =
    authRoot.querySelector('.auth-floating-card, .start-card, .auth-card') ||
    authRoot.firstElementChild;
  if (!card) return;

  card.classList.add('auth-floating-card');

  const heading = card.querySelector('h1, h2');
  if (heading && /transtrack/i.test(heading.textContent || '')) {
    heading.classList.add('auth-brand-title');
  }

  const subtitle = card.querySelector('p');
  if (subtitle) {
    subtitle.classList.add('auth-brand-subtitle');
  }

  const primaryBtn = card.querySelector('button[data-action="auth-go-step"], button.btn-primary, button');
  if (primaryBtn) {
    primaryBtn.classList.add('auth-btn-primary');
  }
}

function renderWorkspace() {
  const authRoot = document.getElementById('auth-root');
  const appShell = document.getElementById('app');

  if (!state.authenticated) {
    authRoot.classList.remove('hidden');
    appShell.classList.add('hidden');
    syncAuthContainerClasses(authRoot);
    authRoot.innerHTML = renderAuthScreen();
    decorateFloatingAuthCard(authRoot);
    if (window.lucide) window.lucide.createIcons();
    if (state.authStep === 'otp') {
      requestAnimationFrame(() => document.querySelector('.otp-box')?.focus());
    }
    return;
  }

  authRoot.classList.add('hidden');
  syncAuthContainerClasses(authRoot);
  appShell.classList.remove('hidden');

  const sidePanel = document.getElementById('side-panel');
  const mapSection = document.getElementById('map-section');
  const dashSection = document.getElementById('dashboard-section');

  if (state.role === 'passenger') {
    sidePanel.classList.remove('hidden');
    mapSection.classList.remove('hidden');
    dashSection.classList.add('hidden');
    sidePanel.innerHTML = renderPassengerPanel();
    ensureMapInitialized();
    renderMapCorridorChips();
    renderMapCorridorsAndStops();
    renderMapBuses();
    updateLiveBusCounter();
    invalidateMapSize();
  } else {
    sidePanel.classList.add('hidden');
    mapSection.classList.add('hidden');
    dashSection.classList.remove('hidden');
    dashSection.innerHTML =
      state.role === 'driver' ? renderDriverDashboard() : renderAdminDashboard();
  }

  renderNavigation();
  if (window.lucide) window.lucide.createIcons();
}

function enterRole(newRole) {
  state.authenticated = true;
  state.role = newRole;
  state.selectedCorridorId = null;
  state.selectedHalteId = null;
  state.selectedFleetId = null;
  state.expandedStopId = null;
  if (newRole === 'passenger') state.tab = 'home';
  if (newRole === 'driver') state.tab = 'driver-home';
  if (newRole === 'admin') state.tab = 'admin-home';
  reconcileSelections();
  notify();
}

function setAuthLoginNotice(message = '', type = 'error') {
  const el = document.getElementById('auth-login-notice');
  if (!el) return;
  if (!message) {
    el.textContent = '';
    el.className = 'auth-login-notice auth-login-notice--floating hidden';
    return;
  }
  el.textContent = message;
  el.className = `auth-login-notice auth-login-notice--floating is-${type}`;
}

function popupWarn(title, message, focusElement = null) {
  if (typeof window.showPopup === 'function') {
    window.showPopup({
      title,
      message,
      buttonText: 'Mengerti',
      type: 'warning',
      focusElement,
    });
  } else {
    showToast(`${title}: ${message}`, 'warning');
  }
}

function popupSuccess(title, message, onClose = null) {
  if (typeof window.showPopup === 'function') {
    window.showPopup({
      title,
      message,
      buttonText: 'Lanjutkan',
      type: 'success',
      onClose,
    });
  } else {
    showToast(message, 'success');
    onClose?.();
  }
}

document.addEventListener('click', async (e) => {
  const target = e.target.closest('[data-action]');
  if (!target) {
    if (e.target.id === 'modal-root') closeModal();
    return;
  }

  const action = target.dataset.action;
  if (['toggle-save-route', 'toggle-save-stop', 'admin-remove-stop'].includes(action)) {
    e.stopPropagation();
  }

  switch (action) {
    case 'open-api-config':
      openApiConfigModal();
      break;
    case 'clear-local-cache':
      clearLocalCache();
      disconnectWebSocket();
      closeModal();
      showToast('Cache lokal dibersihkan. Memuat ulang...', 'info');
      setTimeout(() => window.location.reload(), 400);
      break;
    case 'refresh-live-data':
      await probeBackend(true);
      break;

    case 'auth-go-step': {
      const nextStep = target.dataset.step;
      const applyStep = () => { state.authStep = nextStep; notify(); };
      window.navigateWithTransition ? window.navigateWithTransition(applyStep) : applyStep();
      break;
    }
    case 'auth-select-role': {
      const nextRole = target.dataset.role;
      const applyRole = () => {
        state.authRole = nextRole;
        state.authStep = 'login';
        closeModal();
        notify();
      };
      window.navigateWithTransition ? window.navigateWithTransition(applyRole) : applyRole();
      break;
    }
    case 'auth-set-register-role': {
      const nextRole = target.dataset.role === 'driver' ? 'driver' : 'passenger';
      const applyRegRole = () => {
        state.authRole = nextRole;
        state.authStep = 'register';
        notify();
      };
      window.navigateWithTransition ? window.navigateWithTransition(applyRegRole) : applyRegRole();
      break;
    }
    case 'auth-google-login': {
      const applyGoogleStep = () => {
        state.authStep = 'google-signin';
        notify();
      };
      window.navigateWithTransition ? window.navigateWithTransition(applyGoogleStep) : applyGoogleStep();
      break;
    }
    case 'auth-google-pick': {
      const name = target.dataset.name || 'Pengguna TransTrack';
      const initials = target.dataset.initials || 'TT';
      const email = target.dataset.email || '';
      Object.assign(state.passengerProfile, { name, initials, email });
      const finishGoogle = () => {
        enterRole('passenger');
        popupSuccess('Berhasil Masuk', `Masuk sebagai ${name} via Google (simulasi).`);
      };
      window.navigateWithTransition ? window.navigateWithTransition(finishGoogle) : finishGoogle();
      break;
    }
    case 'resend-otp':
      window.showPopup?.({
        title: 'Kode OTP Dikirim Ulang',
        message: 'Simulasi UI: kode OTP belum terhubung ke server email/SMS backend.',
        type: 'success',
        buttonText: 'Oke',
      });
      break;
    case 'auth-enter-role':
      enterRole(target.dataset.role);
      showToast('Masuk dalam Mode Demo TransTrack.', 'info');
      break;
    case 'logout':
      disconnectWebSocket();
      if (getToken()) await logoutApi();
      else clearToken();
      state.authenticated = false;
      state.authStep = 'start';
      state.currentUserId = null;
      state.wsConnected = false;
      state.driverState.tripActive = false;
      closeModal();
      showToast('Anda telah keluar dari akun.');
      notify();
      break;

    case 'go-role-home':
      enterRole(state.role);
      break;
    case 'go-role-profile':
      state.selectedCorridorId = null;
      state.selectedHalteId = null;
      state.selectedFleetId = null;
      state.tab = state.role === 'passenger' ? 'profile' : state.role === 'driver' ? 'driver-profile' : 'admin-accounts';
      notify();
      break;
    case 'go-tab':
      state.tab = target.dataset.tab;
      state.selectedCorridorId = null;
      state.selectedHalteId = null;
      state.selectedFleetId = null;
      state.expandedStopId = null;
      notify();
      break;
    case 'dismiss-banner':
      state.bannerDismissed = true;
      notify();
      break;

    case 'swap-planner': {
      const tmp = state.plannerOrigin;
      state.plannerOrigin = state.plannerDest;
      state.plannerDest = tmp === 'Lokasi Anda (Cibiru, Bandung)' ? 'UNPAD Dipatiukur' : tmp;
      notify();
      break;
    }
    case 'set-planner-filter':
      state.plannerFilter = target.dataset.value;
      notify();
      break;

    case 'open-corridor':
      state.selectedCorridorId = target.dataset.id;
      state.selectedHalteId = null;
      state.selectedFleetId = null;
      state.expandedStopId = null;
      notify();
      panToCorridor(target.dataset.id);
      break;
    case 'expand-stop':
      state.expandedStopId = state.expandedStopId === target.dataset.id ? null : target.dataset.id;
      notify();
      if (state.expandedStopId) panToStop(target.dataset.id);
      break;
    case 'open-halte':
      state.selectedHalteId = target.dataset.id;
      if (target.dataset.corridor) state.selectedCorridorId = target.dataset.corridor;
      state.selectedFleetId = null;
      notify();
      panToStop(target.dataset.id);
      break;
    case 'open-fleet':
      state.selectedFleetId = target.dataset.id;
      notify();
      panToBus(target.dataset.id);
      break;
    case 'focus-bus-map':
      panToBus(target.dataset.id);
      showToast('Peta difokuskan ke posisi bus live');
      break;
    case 'close-detail':
      state.selectedCorridorId = null;
      state.expandedStopId = null;
      notify();
      break;
    case 'close-halte':
      state.selectedHalteId = null;
      notify();
      break;
    case 'close-fleet':
      state.selectedFleetId = null;
      notify();
      break;
    case 'open-security-modal':
      openSecurityModal();
      break;
    case 'open-change-password':
      openChangePasswordModal();
      break;
    case 'modal-toggle-location': {
      const nextVal = !state.passengerProfile.locationEnabled;
      state.passengerProfile.locationEnabled = nextVal;
      target.classList.toggle('on', nextVal);
      saveStateToStorage(state);
      showToast(nextVal ? 'Izin akses lokasi diaktifkan' : 'Izin akses lokasi dimatikan');
      break;
    }

    case 'toggle-save-route': {
      const id = target.dataset.id;
      if (state.savedRouteIds.includes(id)) {
        state.savedRouteIds = state.savedRouteIds.filter((r) => r !== id);
        showToast('Rute dihapus dari Tersimpan');
      } else {
        state.savedRouteIds.push(id);
        showToast('Rute disimpan ke favorit', 'success');
      }
      notify();
      break;
    }
    case 'toggle-save-stop': {
      const id = target.dataset.id;
      if (state.savedStopIds.includes(id)) {
        state.savedStopIds = state.savedStopIds.filter((s) => s !== id);
        showToast('Halte dihapus dari Tersimpan');
      } else {
        state.savedStopIds.push(id);
        showToast('Halte disimpan ke favorit', 'success');
      }
      notify();
      break;
    }
    case 'set-saved-subtab':
      state.savedSubTab = target.dataset.value;
      notify();
      break;

    case 'toggle-password': {
      const inputId = target.dataset.target;
      const input = inputId ? document.getElementById(inputId) : target.previousElementSibling;
      if (!input) break;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      target.innerHTML = `<i data-lucide="${show ? 'eye-off' : 'eye'}"></i>`;
      target.setAttribute('aria-label', show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
      if (window.lucide) window.lucide.createIcons();
      break;
    }

    case 'go-report-with':
      state.selectedCorridorId = null;
      state.selectedHalteId = null;
      state.selectedFleetId = null;
      state.tab = 'report';
      state.reportSubTab = 'form';
      notify();
      break;
    case 'set-report-subtab':
      state.reportSubTab = target.dataset.value;
      notify();
      break;
    case 'set-report-type':
      state.reportType = target.dataset.value;
      notify();
      break;

    case 'toggle-passenger-notif':
      target.classList.toggle('on');
      state.passengerProfile.notificationsEnabled = !state.passengerProfile.notificationsEnabled;
      setTimeout(() => notify(), 320);
      break;
    case 'toggle-passenger-loc':
      target.classList.toggle('on');
      state.passengerProfile.locationEnabled = !state.passengerProfile.locationEnabled;
      setTimeout(() => notify(), 320);
      break;
    case 'open-edit-profile':
      openEditProfileModal();
      break;

    case 'map-filter-corridor':
      state.mapFilterCorridor = target.dataset.id;
      notify();
      if (target.dataset.id === 'ALL') fitAllCorridors();
      else panToCorridor(target.dataset.id);
      break;
    case 'map-center-user':
      centerOnUser();
      showToast('Peta dipusatkan ke Cibiru, Bandung');
      break;
    case 'map-fit-all':
      state.mapFilterCorridor = 'ALL';
      notify();
      fitAllCorridors();
      break;
    case 'toggle-live-buses':
      state.showLiveBuses = !state.showLiveBuses;
      document.getElementById('toggle-live-buses-btn')?.classList.toggle('active', state.showLiveBuses);
      renderMapBuses();
      break;

    case 'driver-toggle-online':
      state.driverState.online = !state.driverState.online;
      showToast(state.driverState.online ? 'Status Online — lokasi siap dibagikan' : 'Status Offline');
      notify();
      break;
    case 'driver-start-trip':
      state.driverState.tripActive = true;
      state.tab = 'driver-trip';
      gpsTickCounter = 0;
      showToast('Perjalanan dimulai! Lokasi armada aktif terlacak.', 'success');
      notify();
      break;
    case 'driver-arrive-stop': {
      const corridor = state.corridors.find((c) => c.id === state.driverState.corridorId) || state.corridors[0];
      if (corridor && state.driverState.currentStopIdx < corridor.stops.length - 1) {
        state.driverState.currentStopIdx += 1;
        showToast(`Tiba di ${corridor.stops[state.driverState.currentStopIdx].name}`, 'success');
        if (state.driverState.online && state.driverState.shareLocation) {
          await pushDriverGpsOnce(false);
        }
      } else {
        showToast('Sudah mencapai halte terakhir! Silakan akhiri perjalanan.');
      }
      notify();
      break;
    }
    case 'driver-pax-dec':
      state.driverState.passengerCount = Math.max(0, (state.driverState.passengerCount || 0) - 1);
      notify();
      break;
    case 'driver-pax-inc': {
      const bus = state.fleet.find((f) => f.code === state.driverState.fleetId || f.id === state.driverState.fleetId);
      const maxCap = bus?.capacity || 40;
      state.driverState.passengerCount = Math.min(maxCap, (state.driverState.passengerCount || 0) + 1);
      notify();
      break;
    }
    case 'driver-push-gps':
      await pushDriverGpsOnce(true);
      break;
    case 'driver-mark-notif-read': {
      const notifId = target.dataset.id;
      const ann = state.announcements.find((a) => String(a.id) === String(notifId));
      if (!ann) break;
      if (state.backendReachable && getToken() && ann.backendId) {
        try {
          await markDriverNotifReadApi(ann.backendId);
        } catch (err) {
          showToast(err?.message || 'Gagal memperbarui status notifikasi di backend.', 'warning');
          break;
        }
      }
      ann.statusKirim = 'DIBACA';
      showToast('Notifikasi ditandai dibaca.', 'success');
      notify();
      break;
    }
    case 'driver-end-trip': {
      const corridor = state.corridors.find((c) => c.id === state.driverState.corridorId) || state.corridors[0];
      const mins = Math.max(1, Math.round(state.driverState.tripSeconds / 60) || 1);
      state.driverHistory.unshift({
        id: 'TRP-' + (state.driverHistory.length + 1),
        route: corridor ? corridor.name : '-',
        date: 'Baru saja',
        duration: `${mins} Menit`,
        condition: state.driverState.roadCondition,
        passengers: state.driverState.passengerCount,
      });
      state.driverState.tripActive = false;
      state.driverState.tripSeconds = 0;
      state.driverState.currentStopIdx = 0;
      state.tab = 'driver-history';
      showToast('Perjalanan berhasil diakhiri & tersimpan di riwayat lokal!', 'success');
      notify();
      break;
    }
    case 'driver-set-condition':
      state.driverState.roadCondition = target.dataset.value;
      showToast(`Kondisi jalan diperbarui: ${target.dataset.value}`);
      notify();
      break;
    case 'driver-set-report-type':
      state.driverState.reportType = target.dataset.value;
      notify();
      break;
    case 'driver-toggle-share':
      state.driverState.shareLocation = !state.driverState.shareLocation;
      notify();
      break;
    case 'driver-toggle-notif':
      state.driverState.adminNotif = !state.driverState.adminNotif;
      notify();
      break;

    case 'admin-fleet-filter':
      state.adminState.fleetFilter = target.dataset.value;
      notify();
      break;
    case 'admin-cycle-fleet-status': {
      const bus = state.fleet.find((f) => f.id === target.dataset.id);
      if (bus) {
        const order = ['Aktif', 'Servis', 'Nonaktif'];
        bus.status = order[(order.indexOf(bus.status) + 1) % order.length];
        showToast(
          state.backendReachable
            ? `Status ${bus.code} jadi ${bus.status} (lokal — endpoint PUT armada belum tersedia).`
            : `Status ${bus.code} diubah menjadi ${bus.status}`,
          'success'
        );
        notify();
      }
      break;
    }
    case 'admin-delete-fleet':
      state.fleet = state.fleet.filter((f) => f.id !== target.dataset.id);
      showToast(
        state.backendReachable
          ? `Armada ${target.dataset.id} dihapus lokal (endpoint DELETE armada belum tersedia).`
          : `Armada ${target.dataset.id} dihapus dari daftar`,
        'warning'
      );
      notify();
      break;
    case 'admin-select-route':
      state.adminState.selectedAdminRouteId = target.dataset.id;
      notify();
      break;
    case 'admin-remove-stop': {
      const c = state.corridors.find((r) => r.id === target.dataset.route);
      if (c && c.stops.length > 2) {
        c.stops = c.stops.filter((s) => s.id !== target.dataset.stop);
        showToast(
          state.backendReachable
            ? 'Halte dihapus secara lokal (endpoint DELETE halte belum tersedia).'
            : 'Halte dihapus dari koridor'
        );
        notify();
      } else {
        showToast('Minimal harus ada 2 halte per koridor', 'error');
      }
      break;
    }
    case 'admin-open-report':
      state.tab = 'admin-reports';
      state.adminState.selectedReportId = target.dataset.id;
      notify();
      break;
    case 'admin-select-report':
      state.adminState.selectedReportId = target.dataset.id;
      notify();
      break;
    case 'admin-report-filter':
      state.adminState.reportFilter = target.dataset.value;
      notify();
      break;
    case 'admin-update-report': {
      const rep = state.reports.find((r) => r.id === target.dataset.id);
      const nextStatusUi = target.dataset.status;
      const note = document.getElementById('admin-report-note')?.value?.trim() || '';
      if (!rep) break;

      if (state.backendReachable && getToken() && rep.backendId) {
        try {
          await adminUpdateLaporanStatusApi(
            rep.backendId,
            mapReportStatusToBackend(nextStatusUi),
            note || `Status diperbarui menjadi ${nextStatusUi} oleh Admin`
          );
          await syncBackendData(false);
          showToast(`Laporan ${rep.id} diperbarui ke ${nextStatusUi} di database.`, 'success');
          break;
        } catch (err) {
          showToast(err?.message || 'Gagal memperbarui status laporan di backend.', 'error');
          break;
        }
      }

      rep.status = nextStatusUi;
      rep.statusDb = mapReportStatusToBackend(nextStatusUi);
      if (note) rep.adminNote = note;
      rep.history.push({
        status: nextStatusUi,
        note: note || `Status diperbarui menjadi ${nextStatusUi} oleh Admin`,
        time: 'Baru saja',
      });
      showToast(`Laporan ${rep.id} ditandai ${rep.status}`, 'success');
      notify();
      break;
    }
    case 'admin-account-subtab':
      state.adminState.accountSubTab = target.dataset.value;
      notify();
      break;

    case 'open-about':
      openAboutModal();
      break;
    case 'open-add-fleet':
      openAddFleetModal();
      break;
    case 'open-add-route':
      openAddRouteModal();
      break;
    case 'close-modal':
      closeModal();
      break;
  }
});

document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset.change === 'planner-origin') {
    state.plannerOrigin = el.value;
    notify();
  } else if (el.dataset.change === 'planner-dest') {
    state.plannerDest = el.value;
    notify();
  }
});

document.addEventListener('input', (e) => {
  const otpBox = e.target.closest('.otp-box');
  if (otpBox) {
    otpBox.value = otpBox.value.replace(/\D/g, '').slice(0, 1);
    const boxes = [...document.querySelectorAll('.otp-box')];
    const idx = boxes.indexOf(otpBox);
    if (otpBox.value && idx < boxes.length - 1) boxes[idx + 1].focus();
    const hidden = document.getElementById('otp-input');
    if (hidden) hidden.value = boxes.map((b) => b.value).join('');
    return;
  }

  const el = e.target;
  if (el.id === 'auth-identifier' || el.id === 'auth-password') {
    setAuthLoginNotice('');
    return;
  }

  if (el.dataset.input === 'route-search') {
    state.routeSearchQuery = el.value;
    const pos = el.selectionStart;
    notify();
    const restored = document.getElementById('route-search-input');
    if (restored) {
      restored.focus();
      restored.setSelectionRange(pos, pos);
    }
  } else if (el.dataset.input === 'admin-fleet-search') {
    state.adminState.fleetSearch = el.value;
    const pos = el.selectionStart;
    notify();
    const restored = document.querySelector('[data-input="admin-fleet-search"]');
    if (restored) {
      restored.focus();
      restored.setSelectionRange(pos, pos);
    }
  } else if (el.id === 'map-quick-search') {
    handleQuickSearch(el.value);
  }
});

document.addEventListener('keydown', (e) => {
  const box = e.target.closest('.otp-box');
  if (!box) return;
  const boxes = [...document.querySelectorAll('.otp-box')];
  const idx = boxes.indexOf(box);
  if (e.key === 'Backspace' && !box.value && idx > 0) {
    boxes[idx - 1].focus();
  }
});

document.addEventListener('paste', (e) => {
  const box = e.target.closest('.otp-box');
  if (!box) return;
  const text = (e.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 6);
  if (!text) return;
  e.preventDefault();
  const boxes = [...document.querySelectorAll('.otp-box')];
  text.split('').forEach((ch, i) => {
    if (boxes[i]) boxes[i].value = ch;
  });
  const hidden = document.getElementById('otp-input');
  if (hidden) hidden.value = boxes.map((b) => b.value).join('');
  boxes[Math.min(text.length, boxes.length) - 1]?.focus();
});

function handleQuickSearch(query) {
  const dropdown = document.getElementById('map-quick-results');
  if (!dropdown) return;
  const q = query.trim().toLowerCase();
  if (!q) {
    dropdown.classList.add('hidden');
    dropdown.innerHTML = '';
    return;
  }

  const matchedCorridors = state.corridors.filter(
    (c) => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)
  );
  const matchedStops = getAllStops(state.corridors)
    .filter((s) => s.name.toLowerCase().includes(q))
    .slice(0, 6);

  const items = [
    ...matchedCorridors.map(
      (c) => `
      <button class="quick-result-item" data-action="open-corridor" data-id="${escapeHtml(c.id)}">
        <span><strong>${escapeHtml(c.code)}</strong> — ${escapeHtml(c.name)}</span>
        <span class="tag-pill blue">Koridor</span>
      </button>
    `
    ),
    ...matchedStops.map(
      (s) => `
      <button class="quick-result-item" data-action="open-halte" data-id="${escapeHtml(s.id)}" data-corridor="${escapeHtml(s.corridorId)}">
        <span>${escapeHtml(s.name)}</span>
        <span class="tag-pill green">${escapeHtml(s.corridorCode)}</span>
      </button>
    `
    ),
  ];

  dropdown.innerHTML = items.length
    ? items.join('')
    : '<div style="padding:12px 14px;font-size:12.5px;color:var(--tt-text-muted)">Tidak ditemukan hasil di Bandung.</div>';
  dropdown.classList.remove('hidden');
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('.map-search-quick')) {
    document.getElementById('map-quick-results')?.classList.add('hidden');
  }
});

document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const id = form?.id;
  if (!id) return;

  if (id === 'api-config-form') {
    const urlInput = form.querySelector('#api-base-url-input');
    setApiBaseUrl(urlInput?.value || '');
    disconnectWebSocket();
    closeModal();
    await probeBackend(true);
    return;
  }

  if (id === 'auth-login-form') {
    const identifierEl = form.querySelector('#auth-identifier');
    const passwordEl = form.querySelector('#auth-password');
    const targetRole = state.authRole || 'passenger';
    const rawId = (identifierEl?.value || '').trim();
    const rawPass = (passwordEl?.value || '').trim();

    setAuthLoginNotice('');

    if (!rawId) {
      setAuthLoginNotice(
        targetRole === 'driver' ? 'ID supir belum dimasukkan.' : 'Email atau ID belum dimasukkan.'
      );
      identifierEl?.focus();
      return;
    }

    if (!state.backendReachable && targetRole !== 'driver') {
      const check = typeof window.validateEmailOrPhone === 'function'
        ? window.validateEmailOrPhone(rawId)
        : { valid: true };
      if (!check.valid) {
        setAuthLoginNotice(check.message || check.title || 'Format email atau no. HP tidak valid.');
        identifierEl?.focus();
        return;
      }
    }

    if (!rawPass) {
      setAuthLoginNotice('Kata sandi belum dimasukkan.');
      passwordEl?.focus();
      return;
    }

    if (rawPass.length < 6) {
      setAuthLoginNotice('Kata sandi minimal 6 karakter.');
      passwordEl?.focus();
      return;
    }

    if (state.backendReachable) {
      try {
        const res = await loginApi(rawId, rawPass);
        state.currentUserId = res.user.id;
        if (res.role === 'passenger') {
          Object.assign(state.passengerProfile, {
            name: res.user.name,
            initials: res.user.initials,
            email: res.user.email,
            phone: res.user.phone,
          });
        } else if (res.role === 'driver') {
          Object.assign(state.driverState, {
            name: res.user.name,
            initials: res.user.initials,
            email: res.user.email,
            phone: res.user.phone,
          });
        } else {
          adminIdentity = { name: res.user.name, initials: res.user.initials };
        }

        const finishLive = async () => {
          enterRole(res.role);
          await syncBackendData(false);
          startWebSocketSync();
          popupSuccess('Berhasil Masuk', `Terhubung ke database sebagai ${res.user.name} (${res.role}).`);
        };
        window.navigateWithTransition ? window.navigateWithTransition(finishLive) : finishLive();
      } catch (err) {
        if (isNetworkError(err)) {
          state.backendReachable = false;
          state.apiMode = 'demo';
          updateApiStatusBadge();
          setAuthLoginNotice(
            'Backend tidak terjangkau. Koneksi ke server terputus; coba lagi atau aktifkan server port 8080.',
            'warning'
          );
        } else {
          setAuthLoginNotice(
            err?.message || 'Login gagal. Periksa kembali email/ID dan kata sandi.'
          );
        }
      }
      return;
    }

    const finishDemo = () => {
      enterRole(targetRole);
      popupSuccess('Berhasil Masuk (Demo)', `Selamat datang di TransTrack Mode Demo (${targetRole}).`);
    };
    window.navigateWithTransition ? window.navigateWithTransition(finishDemo) : finishDemo();
    return;
  }

  if (id === 'auth-register-form') {
    const regRole = (form.querySelector('#reg-role')?.value || state.authRole || 'passenger') === 'driver'
      ? 'driver'
      : 'passenger';
    const driverIdInput = (form.querySelector('#reg-driver-id')?.value || '').trim();
    const nameEl = form.querySelector('#reg-name');
    const emailEl = form.querySelector('#reg-email');
    const phoneEl = form.querySelector('#reg-phone');
    const pass1El = form.querySelector('#reg-pass');
    const pass2El = form.querySelector('#reg-pass2');

    const email = (emailEl?.value || '').trim();
    const noHp = (phoneEl?.value || '').trim();
    const nama = (nameEl?.value || '').trim() || (email.includes('@') ? email.split('@')[0] : email) || 'Pengguna TransTrack';
    const p1 = pass1El?.value || '';
    const p2 = pass2El?.value || '';

    const check = typeof window.validateEmailOrPhone === 'function'
      ? window.validateEmailOrPhone(email)
      : { valid: Boolean(email) };
    if (!check.valid) {
      popupWarn(check.title || 'Email / No. Telp Tidak Valid', check.message || 'Masukkan email atau no. HP aktif.', emailEl);
      return;
    }
    if (p1.length < 8 || !/[A-Za-z]/.test(p1) || !/\d/.test(p1)) {
      popupWarn(
        'Kata Sandi Belum Memenuhi Syarat',
        'Gunakan minimal 8 karakter dengan kombinasi huruf dan angka.',
        pass1El
      );
      return;
    }
    if (p1 !== p2) {
      popupWarn('Sandi Tidak Sama', 'Konfirmasi kata sandi harus sama.', pass2El);
      return;
    }

    const initials = nama.split(/\s+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'TT';

    const saveLocalProfile = () => {
      if (regRole === 'driver') {
        Object.assign(state.driverState, {
          name: nama,
          initials,
          email,
          phone: noHp || state.driverState.phone,
          driverId: driverIdInput || state.driverState.driverId,
        });
      } else {
        Object.assign(state.passengerProfile, {
          name: nama,
          initials,
          email,
          phone: noHp || state.passengerProfile.phone,
        });
      }
      state.authRole = regRole;
    };

    if (state.backendReachable) {
      try {
        const res = await registerApi({ nama, email, noHp, password: p1 });
        saveLocalProfile();
        if (res.token) {
          enterRole(regRole);
          await syncBackendData(false);
          startWebSocketSync();
          popupSuccess('Akun Terdaftar', 'Akun baru berhasil disimpan ke database dan langsung masuk.');
        } else {
          state.authStep = 'login';
          notify();
          popupSuccess('Akun Terdaftar', 'Akun berhasil dibuat di database. Silakan masuk dengan email & sandi baru.');
        }
      } catch (err) {
        popupWarn('Registrasi Gagal', err?.message || 'Periksa kembali data atau backend.');
      }
      return;
    }

    saveLocalProfile();
    enterRole(regRole);
    popupSuccess('Akun Dibuat (Demo)', 'Tersimpan sementara di browser (backend belum aktif).');
    return;
  }

  if (id === 'auth-forgot-form') {
    const emailEl = form.querySelector('#forgot-email');
    const check = typeof window.validateEmailOrPhone === 'function'
      ? window.validateEmailOrPhone(emailEl?.value)
      : { valid: Boolean(emailEl?.value?.trim()) };
    if (!check.valid) {
      popupWarn(check.title || 'Data Belum Valid', check.message || 'Masukkan email atau no. telp terdaftar.', emailEl);
      return;
    }
    state.authStep = 'otp';
    notify();
    popupSuccess('Simulasi OTP Dikirim', 'Masukkan 4–6 digit angka untuk melanjutkan simulasi reset sandi.');
    return;
  }

  if (id === 'auth-otp-form') {
    const otpEl = form.querySelector('#otp-input');
    if (!/^\d{4,6}$/.test((otpEl?.value || '').trim())) {
      popupWarn('Kode OTP Tidak Valid', 'Masukkan 4–6 digit angka OTP.', otpEl);
      return;
    }
    state.authStep = 'updatepw';
    notify();
    popupSuccess('OTP Terverifikasi', 'Silakan atur kata sandi baru (simulasi).');
    return;
  }

  if (id === 'auth-updatepw-form') {
    const pw1El = form.querySelector('#new-pw');
    const pw2El = form.querySelector('#new-pw2');
    const pw = pw1El?.value || '';
    const hasLetterAndNumber = /[A-Za-z]/.test(pw) && /\d/.test(pw);

    if (pw.length < 8 || !hasLetterAndNumber) {
      popupWarn(
        'Kata Sandi Belum Memenuhi Syarat',
        'Gunakan minimal 8 karakter dengan kombinasi huruf dan angka.',
        pw1El
      );
      return;
    }
    if (pw !== pw2El?.value) {
      popupWarn('Sandi Tidak Sama', 'Konfirmasi kata sandi baru tidak cocok.', pw2El);
      return;
    }
    state.authStep = 'login';
    notify();
    popupSuccess('Simulasi Selesai', 'Silakan kembali masuk ke akun Anda.');
    return;
  }

  if (id === 'passenger-report-form') {
    const fleetCode = document.getElementById('report-fleet').value;
    const desc = document.getElementById('report-desc').value.trim();
    const bus = state.fleet.find((f) => f.code === fleetCode);

    if (state.backendReachable && getToken()) {
      try {
        await createLaporanApi({
          idArmada: bus?.backendId ?? null,
          kodeArmada: fleetCode,
          kategoriMasalah: state.reportType,
          deskripsi: desc,
        });
        await syncBackendData(false);
        state.reportSubTab = 'history';
        showToast('Laporan berhasil disimpan ke database!', 'success');
        notify();
        return;
      } catch (err) {
        showToast(err?.message || 'Gagal mengirim laporan ke backend.', 'error');
        return;
      }
    }

    const newId = 'LP-0' + (128 + state.reports.length);
    state.reports.unshift({
      id: newId,
      type: state.reportType,
      fleetCode,
      routeLabel: bus ? `${bus.routeName} - ${bus.corridorId}` : fleetCode,
      reporter: state.passengerProfile.name,
      reporterRole: 'Pengguna',
      createdAt: 'Baru saja',
      description: desc,
      status: 'Baru',
      statusDb: 'PENDING',
      adminNote: '',
      history: [{ status: 'Baru', note: 'Laporan dibuat oleh pengguna', time: 'Baru saja' }],
    });
    state.reportSubTab = 'history';
    showToast(`Laporan ${newId} berhasil disimpan (Demo)!`, 'success');
    notify();
    return;
  }

  if (id === 'driver-report-form') {
    const desc = document.getElementById('driver-report-desc').value.trim();
    const bus = state.fleet.find((f) => f.code === state.driverState.fleetId);
    const corridor = state.corridors.find((c) => c.id === state.driverState.corridorId);

    if (state.backendReachable && getToken()) {
      try {
        await createLaporanApi({
          idArmada: bus?.backendId ?? null,
          kodeArmada: state.driverState.fleetId,
          kategoriMasalah: state.driverState.reportType,
          deskripsi: desc,
        });
        await syncBackendData(false);
        showToast('Laporan kendala supir terkirim ke database!', 'success');
        notify();
        return;
      } catch (err) {
        showToast(err?.message || 'Gagal mengirim laporan supir.', 'error');
        return;
      }
    }

    const newId = 'LP-0' + (128 + state.reports.length);
    state.reports.unshift({
      id: newId,
      type: state.driverState.reportType,
      fleetCode: state.driverState.fleetId,
      routeLabel: corridor ? `${corridor.name} - ${corridor.code}` : state.driverState.fleetId,
      reporter: state.driverState.name,
      reporterRole: 'Supir',
      createdAt: 'Baru saja',
      description: desc,
      status: 'Baru',
      statusDb: 'PENDING',
      adminNote: '',
      history: [{ status: 'Baru', note: 'Laporan dibuat oleh supir', time: 'Baru saja' }],
    });
    showToast(`Laporan kendala ${newId} disimpan (Demo)!`, 'success');
    notify();
    return;
  }

  if (id === 'edit-profile-form') {
    const newName = document.getElementById('edit-name').value.trim();
    state.passengerProfile.name = newName;
    state.passengerProfile.email = document.getElementById('edit-email').value.trim();
    state.passengerProfile.phone = document.getElementById('edit-phone').value.trim();
    state.passengerProfile.initials = newName
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'TT';
    closeModal();
    showToast('Profil diperbarui secara lokal.', 'success');
    notify();
    return;
  }

  if (id === 'add-fleet-form') {
    const code = document.getElementById('new-fleet-code').value.trim().toUpperCase();
    const plate = document.getElementById('new-fleet-plate').value.trim().toUpperCase();
    const corridorId = document.getElementById('new-fleet-corridor').value;
    const driver = document.getElementById('new-fleet-driver').value.trim();
    const capacity = Number(document.getElementById('new-fleet-capacity').value);
    const corridor = state.corridors.find((c) => c.id === corridorId);

    if (state.backendReachable && getToken()) {
      try {
        await adminCreateFleetApi({
          kodeArmada: code,
          kode_armada: code,
          platNomor: plate,
          plat_nomor: plate,
          idTrayek: corridor?.backendId ?? null,
          id_trayek: corridor?.backendId ?? null,
          kodeTrayek: corridor?.code ?? corridorId,
          kapasitasMaksimal: capacity,
          kapasitas_maksimal: capacity,
          statusGps: 'ONLINE',
          status_gps: 'ONLINE',
          namaSupir: driver,
        });
        await syncBackendData(false);
        closeModal();
        showToast(`Armada ${code} berhasil ditambahkan ke database!`, 'success');
        return;
      } catch (err) {
        showToast(err?.message || 'Gagal menambah armada ke backend.', 'error');
        return;
      }
    }

    state.fleet.unshift({
      id: code,
      backendId: null,
      code,
      badge: corridor ? corridor.code : 'R1',
      corridorId,
      routeName: corridor ? corridor.name : corridorId,
      plate,
      driver,
      driverId: 'SPR-0' + (18 + state.fleet.length),
      capacity,
      passengers: 0,
      occupancy: 'Lancar',
      status: 'Aktif',
      busType: 'BUS BRT',
      facilities: ['Kursi Prioritas', 'AC', 'CCTV'],
      etaMin: 4,
      punctuality: 'Tepat Waktu',
      isLiveGps: false,
      progress: 0.15,
      direction: 1,
      speed: 0.007,
    });
    closeModal();
    showToast(`Armada ${code} ditambahkan (Demo)!`, 'success');
    notify();
    return;
  }

  if (id === 'add-route-form') {
    const code = document.getElementById('new-route-code').value.trim().toUpperCase();
    const name = document.getElementById('new-route-name').value.trim();
    const fare = Number(document.getElementById('new-route-fare').value);
    const parts = name.split('-').map((s) => s.trim());
    const titikAwal = parts[0] || name;
    const titikAkhir = parts.length > 1 ? parts[parts.length - 1] : name;

    if (state.backendReachable && getToken()) {
      try {
        await adminCreateTrayekApi({
          kodeTrayek: code,
          kode_trayek: code,
          namaTrayek: name,
          nama_trayek: name,
          titikAwal,
          titik_awal: titikAwal,
          titikAkhir,
          titik_akhir: titikAkhir,
          tarifUmum: fare,
          nominal: fare,
        });
        await syncBackendData(false);
        state.adminState.selectedAdminRouteId = code;
        closeModal();
        showToast(`Trayek ${code} berhasil ditambahkan ke database!`, 'success');
        notify();
        return;
      } catch (err) {
        showToast(err?.message || 'Gagal menambah trayek ke backend.', 'error');
        return;
      }
    }

    state.corridors.push({
      id: code,
      backendId: null,
      code,
      name,
      direction: `Ke ${titikAkhir}`,
      color: '#2563EB',
      fare,
      hours: '05.00 - 21.00',
      frequencyMin: 8,
      recommended: false,
      fastest: false,
      stops: [
        { id: `H-${code}-1`, code: `${code}-1`, name: `Halte Awal ${titikAwal}`, lat: -6.915, lng: 107.615, kmFromStart: 0, etaMin: 0 },
        { id: `H-${code}-2`, code: `${code}-2`, name: `Halte Akhir ${titikAkhir}`, lat: -6.932, lng: 107.655, kmFromStart: 5.0, etaMin: 18 },
      ],
    });
    state.adminState.selectedAdminRouteId = code;
    closeModal();
    showToast(`Trayek ${code} ditambahkan (Demo)!`, 'success');
    notify();
    return;
  }

  if (id === 'admin-update-fare-form') {
    const c = state.corridors.find((r) => r.id === state.adminState.selectedAdminRouteId);
    const fare = Number(document.getElementById('admin-fare-input').value);
    if (!c) return;

    if (state.backendReachable && getToken() && c.backendId) {
      try {
        await adminUpdateTarifApi({
          idTrayek: c.backendId,
          id_trayek: c.backendId,
          kategoriPenumpang: 'UMUM',
          kategori_penumpang: 'UMUM',
          nominal: fare,
        });
        c.fare = fare;
        await syncBackendData(false);
        showToast(`Tarif ${c.code} diperbarui di database!`, 'success');
        return;
      } catch (err) {
        showToast(err?.message || 'Gagal memperbarui tarif di backend.', 'error');
        return;
      }
    }

    c.fare = fare;
    showToast(`Tarif ${c.code} diperbarui (Demo)!`, 'success');
    notify();
    return;
  }

  if (id === 'admin-add-stop-form') {
    const c = state.corridors.find((r) => r.id === state.adminState.selectedAdminRouteId);
    const name = document.getElementById('admin-new-stop-name').value.trim();
    if (c && name) {
      const last = c.stops[c.stops.length - 1];
      c.stops.push({
        id: `H-${c.code}-${Date.now()}`,
        code: `${c.code}-${c.stops.length + 1}`,
        name,
        lat: last ? last.lat + 0.005 : -6.92,
        lng: last ? last.lng + 0.005 : 107.63,
        kmFromStart: Number(((last ? last.kmFromStart : 0) + 1.4).toFixed(1)),
        etaMin: (last ? last.etaMin : 0) + 5,
      });
      showToast(
        state.backendReachable
          ? `Halte "${name}" ditambah lokal (endpoint POST halte belum tersedia).`
          : `Halte "${name}" ditambahkan ke ${c.code}`,
        'success'
      );
      notify();
    }
    return;
  }

  if (id === 'change-password-form') {
    const currentPw = document.getElementById('current-pw')?.value || '';
    const newPw = document.getElementById('new-password')?.value || '';
    const confirmPw = document.getElementById('confirm-password')?.value || '';

    if (!currentPw) {
      popupWarn('Data Belum Lengkap', 'Masukkan kata sandi saat ini.', document.getElementById('current-pw'));
      return;
    }
    if (newPw.length < 8 || !/[A-Za-z]/.test(newPw) || !/\d/.test(newPw)) {
      popupWarn(
        'Sandi Belum Memenuhi Syarat',
        'Gunakan minimal 8 karakter dengan kombinasi huruf dan angka.',
        document.getElementById('new-password')
      );
      return;
    }
    if (newPw !== confirmPw) {
      popupWarn('Sandi Tidak Sama', 'Konfirmasi kata sandi baru tidak cocok.', document.getElementById('confirm-password'));
      return;
    }

    state.passengerProfile.passwordUpdatedAt = new Date().toISOString();
    saveStateToStorage(state);
    openSecurityModal();
    popupSuccess('Kata Sandi Diperbarui (Lokal)', 'Endpoint ubah sandi belum tersedia di backend; tersimpan lokal sementara.');
  }
});

setInterval(() => {
  for (const bus of state.fleet) {
    if (bus.status !== 'Aktif' || bus.isLiveGps || !bus.speed) continue;
    bus.progress += bus.speed * bus.direction;
    if (bus.progress >= 0.98) {
      bus.progress = 0.98;
      bus.direction = -1;
    } else if (bus.progress <= 0.02) {
      bus.progress = 0.02;
      bus.direction = 1;
    }
  }
  if (state.authenticated && state.role === 'passenger') {
    renderMapBuses();
    updateLiveBusCounter();
  }

  if (state.driverState.tripActive) {
    state.driverState.tripSeconds += 1;
    const timerEl = document.getElementById('driver-trip-timer');
    if (timerEl) timerEl.textContent = formatTimer(state.driverState.tripSeconds);

    gpsTickCounter += 1;
    if (
      gpsTickCounter >= 10 &&
      state.driverState.online &&
      state.driverState.shareLocation &&
      state.backendReachable &&
      getToken()
    ) {
      gpsTickCounter = 0;
      pushDriverGpsOnce(false);
    }
  }
}, 1000);

subscribe(() => {
  saveStateToStorage(state);
  renderWorkspace();
});

window.addEventListener('DOMContentLoaded', async () => {
  loadStateFromStorage(state);
  renderWorkspace();
  await probeBackend(false);
});