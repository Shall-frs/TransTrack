// TransTrack REST API Integration Layer
// Pusat konfigurasi endpoint, JWT auth, normalisasi field (camelCase/snake_case),
// dan pemetaan enum agar sinkron dengan transtrack_db.sql (PostgreSQL + Spring Boot).
//
// CATATAN: Jika ada path atau nama field DTO yang berbeda di API_CONTRACT.md lokal,
// cukup sesuaikan objek ENDPOINTS atau fungsi normalizer di file ini saja.

const DEFAULT_BASE_URL = 'https://stands-lobby-cutting-smithsonian.trycloudflare.com';
const STORAGE_API_BASE = 'transtrack_api_base';
const STORAGE_JWT = 'transtrack_jwt';

export const API_CONFIG = {
  get BASE_URL() {
    const saved = localStorage.getItem(STORAGE_API_BASE);
    return (saved || window.TRANSTRACK_API_URL || DEFAULT_BASE_URL).replace(/\/+$/, '');
  },
  get WS_URL() {
    return window.TRANSTRACK_WS_URL || `${this.BASE_URL}/ws`;
  },
  TIMEOUT_MS: 4500,
  ENDPOINTS: {
    auth: {
      login: '/api/auth/login',
      register: '/api/auth/register',
      logout: '/api/auth/logout',
    },
    transport: {
      trayek: '/api/transport/trayek',
      halte: '/api/transport/halte',
      rekomendasi: '/api/transport/rute/rekomendasi',
    },
    monitoring: {
      armada: '/api/monitoring/armada',
    },
    laporan: {
      create: '/api/laporan',
      saya: '/api/laporan/saya',
    },
    supir: {
      posisi: '/api/supir/posisi',
      notifikasi: '/api/supir/notifikasi',
    },
    admin: {
      trayek: '/api/admin/trayek',
      tarif: '/api/admin/tarif',
      armada: '/api/admin/armada',
      laporan: '/api/admin/laporan',
    },
    ws: {
      topicArmada: '/topic/armada',
      topicNotifikasi: '/topic/notifikasi',
    },
  },
};

export function setApiBaseUrl(url) {
  const clean = String(url || '').trim().replace(/\/+$/, '');
  if (!clean) {
    localStorage.removeItem(STORAGE_API_BASE);
  } else {
    localStorage.setItem(STORAGE_API_BASE, clean);
  }
}

export function getToken() {
  return localStorage.getItem(STORAGE_JWT) || '';
}

export function setToken(token) {
  if (token) localStorage.setItem(STORAGE_JWT, token);
}

export function clearToken() {
  localStorage.removeItem(STORAGE_JWT);
}

function authHeaders(extra = {}) {
  const headers = { 'Content-Type': 'application/json', ...extra };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export function isNetworkError(err) {
  return Boolean(err && (err.isNetworkError || err.name === 'AbortError' || err instanceof TypeError));
}

export async function apiRequest(path, { method = 'GET', body = null, skipAuth = false, timeoutMs = API_CONFIG.TIMEOUT_MS } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const url = `${API_CONFIG.BASE_URL}${path}`;

  try {
    const headers = skipAuth ? { 'Content-Type': 'application/json' } : authHeaders();
    const res = await fetch(url, {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const contentType = res.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const data = isJson ? await res.json().catch(() => null) : await res.text().catch(() => null);

    if (!res.ok) {
      const msg =
        (data && (data.message || data.error || data.pesan)) ||
        (typeof data === 'string' && data.trim()) ||
        `HTTP ${res.status} saat mengakses ${path}`;
      const err = new Error(msg);
      err.status = res.status;
      err.payload = data;
      err.isNetworkError = false;
      throw err;
    }
    return data;
  } catch (err) {
    if (err && (err.name === 'AbortError' || err instanceof TypeError)) {
      const netErr = new Error(`Tidak dapat terhubung ke backend (${API_CONFIG.BASE_URL})`);
      netErr.isNetworkError = true;
      netErr.cause = err;
      throw netErr;
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

// === Helper: ekstrak array jika response dibungkus { data: [...] } ===
function unwrapList(res) {
  if (Array.isArray(res)) return res;
  if (res && Array.isArray(res.data)) return res.data;
  if (res && Array.isArray(res.content)) return res.content;
  if (res && Array.isArray(res.result)) return res.result;
  return [];
}

function unwrapObj(res) {
  if (res && typeof res === 'object' && res.data && typeof res.data === 'object' && !Array.isArray(res.data)) {
    return res.data;
  }
  return res || {};
}

// === Enum Mappers (Sinkron dengan CHECK Constraint transtrack_db.sql) ===
export function mapRoleFromBackend(roleRaw) {
  const r = String(roleRaw || '').toUpperCase();
  if (r === 'ADMIN') return 'admin';
  if (r === 'SUPIR' || r === 'DRIVER') return 'driver';
  return 'passenger';
}

export function mapRoleToBackend(role) {
  if (role === 'admin') return 'ADMIN';
  if (role === 'driver') return 'SUPIR';
  return 'PENGGUNA';
}

export function mapReportStatusFromBackend(statusRaw) {
  const s = String(statusRaw || '').toUpperCase();
  if (s === 'CLOSED' || s === 'SELESAI') return 'Selesai';
  if (s === 'DITINDAKLANJUTI') return 'Ditindaklanjuti';
  if (s === 'UNDER_REVIEW' || s === 'DIPROSES') return 'Diproses';
  return 'Baru'; // PENDING
}

export function mapReportStatusToBackend(statusUi) {
  const s = String(statusUi || '').toUpperCase();
  if (s === 'SELESAI' || s === 'CLOSED') return 'CLOSED';
  if (s === 'DITINDAKLANJUTI') return 'DITINDAKLANJUTI';
  if (s === 'DIPROSES' || s === 'UNDER_REVIEW') return 'UNDER_REVIEW';
  return 'PENDING';
}

export function computeOccupancy(jumlahPenumpang, kapasitasMaksimal) {
  const cap = Number(kapasitasMaksimal || 40);
  const count = Number(jumlahPenumpang || 0);
  if (cap <= 0) return 'Normal';
  const ratio = count / cap;
  if (ratio >= 0.8) return 'Padat';
  if (ratio >= 0.45) return 'Normal';
  return 'Lancar';
}

export function mapFleetStatusFromBackend(statusGps) {
  const s = String(statusGps || '').toUpperCase();
  if (s === 'OFFLINE' || s === 'NONAKTIF') return 'Nonaktif';
  if (s === 'SERVIS' || s === 'MAINTENANCE') return 'Servis';
  return 'Aktif'; // ONLINE
}

export function mapFleetStatusToBackend(statusUi) {
  return statusUi === 'Aktif' ? 'ONLINE' : 'OFFLINE';
}

// === Palette deterministik untuk trayek dari DB ===
const CORRIDOR_COLORS = ['#0056A3', '#0F766E', '#F2B01E', '#C62828', '#2563EB', '#7C3AED', '#059669', '#D97706'];

function buildInitials(name) {
  const parts = String(name || 'User').trim().split(/\s+/).filter(Boolean);
  return parts.map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'TT';
}

// === Normalizers (toleran terhadap snake_case & camelCase DTO) ===
export function normalizeStop(raw, idx = 0, corridorCode = 'R') {
  return {
    id: String(raw.idHalte ?? raw.id_halte ?? raw.id ?? `H-${corridorCode}-${idx + 1}`),
    backendId: raw.idHalte ?? raw.id_halte ?? raw.id ?? null,
    code: String(raw.kodeHalte ?? raw.kode_halte ?? raw.code ?? `${corridorCode}-${idx + 1}`),
    name: raw.namaHalte ?? raw.nama_halte ?? raw.name ?? `Halte ${idx + 1}`,
    address: raw.alamat ?? 'Kawasan Bandung Raya',
    lat: Number(raw.latitude ?? raw.lat ?? -6.9218),
    lng: Number(raw.longitude ?? raw.lng ?? 107.6071),
    kmFromStart: Number(raw.kmFromStart ?? (idx * 1.4).toFixed(1)),
    etaMin: Number(raw.etaMin ?? idx * 4),
    urutan: Number(raw.urutanHalte ?? raw.urutan_halte ?? idx + 1),
  };
}

export function normalizeCorridor(raw, idx = 0, fallbackStops = []) {
  const code = String(raw.kodeTrayek ?? raw.kode_trayek ?? raw.code ?? `T-${idx + 1}`);
  const id = String(raw.kodeTrayek ?? raw.kode_trayek ?? raw.idTrayek ?? raw.id_trayek ?? code);
  const backendId = raw.idTrayek ?? raw.id_trayek ?? null;
  const nama = raw.namaTrayek ?? raw.nama_trayek ?? raw.name ?? code;
  const titikAwal = raw.titikAwal ?? raw.titik_awal ?? '';
  const titikAkhir = raw.titikAkhir ?? raw.titik_akhir ?? '';
  const fareRaw = raw.tarifUmum ?? raw.nominal ?? raw.tarif ?? raw.fare ?? 4900;

  let stops = [];
  if (Array.isArray(raw.stops) && raw.stops.length > 0) {
    stops = raw.stops.map((s, i) => normalizeStop(s, i, code));
  } else if (Array.isArray(raw.halte) && raw.halte.length > 0) {
    stops = raw.halte.map((s, i) => normalizeStop(s, i, code));
  } else if (Array.isArray(raw.daftarHalte) && raw.daftarHalte.length > 0) {
    stops = raw.daftarHalte.map((s, i) => normalizeStop(s, i, code));
  } else if (fallbackStops.length > 0) {
    stops = fallbackStops.map((s, i) => normalizeStop(s, i, code));
  } else {
    // Minimal 2 titik agar polyline tetap bisa dirender jika endpoint trayek tidak menyertakan daftar halte
    stops = [
      { id: `H-${code}-START`, code: `${code}-1`, name: titikAwal || `Awal ${code}`, lat: -6.9218, lng: 107.6071, kmFromStart: 0, etaMin: 0 },
      { id: `H-${code}-END`, code: `${code}-2`, name: titikAkhir || `Akhir ${code}`, lat: -6.9350, lng: 107.6550, kmFromStart: 5.5, etaMin: 20 },
    ];
  }

  return {
    id,
    backendId,
    code,
    name: nama,
    direction: titikAkhir ? `Ke ${titikAkhir}` : (raw.direction || ''),
    color: raw.color || CORRIDOR_COLORS[idx % CORRIDOR_COLORS.length],
    fare: Number(fareRaw) || 4900,
    hours: raw.hours || '05.00 - 21.00',
    frequencyMin: Number(raw.frequencyMin || 10),
    isAktif: raw.isAktif ?? raw.is_aktif ?? true,
    recommended: Boolean(raw.recommended ?? idx < 2),
    fastest: Boolean(raw.fastest ?? idx === 0),
    stops,
  };
}

export function normalizeFleet(raw, corridors = []) {
  const code = String(raw.kodeArmada ?? raw.kode_armada ?? raw.code ?? raw.id ?? 'ARM-01');
  const backendId = raw.idArmada ?? raw.id_armada ?? null;
  const trayekKode = raw.kodeTrayek ?? raw.kode_trayek ?? raw.corridorId ?? '';
  const trayekId = raw.idTrayek ?? raw.id_trayek ?? null;

  const matchedCorridor =
    corridors.find((c) => c.code === trayekKode || c.id === trayekKode) ||
    corridors.find((c) => trayekId !== null && String(c.backendId) === String(trayekId)) ||
    null;

  const kapasitas = Number(raw.kapasitasMaksimal ?? raw.kapasitas_maksimal ?? raw.capacity ?? 40);
  const penumpang = Number(raw.jumlahPenumpang ?? raw.jumlah_penumpang ?? raw.passengers ?? 0);
  const lat = raw.latitude ?? raw.lat;
  const lng = raw.longitude ?? raw.lng;
  const hasGps = lat !== undefined && lat !== null && lng !== undefined && lng !== null && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng));
  const statusGps = raw.statusGps ?? raw.status_gps ?? (raw.status === 'Aktif' ? 'ONLINE' : 'OFFLINE');
  const kecepatan = Number(raw.kecepatanKmh ?? raw.kecepatan_kmh ?? 0);

  return {
    id: code,
    backendId,
    code,
    badge: matchedCorridor ? matchedCorridor.code : (trayekKode || code.slice(0, 4)),
    corridorId: matchedCorridor ? matchedCorridor.id : (trayekKode || (corridors[0]?.id ?? 'R1')),
    routeName: raw.namaTrayek ?? raw.nama_trayek ?? raw.routeName ?? matchedCorridor?.name ?? trayekKode ?? '-',
    plate: raw.platNomor ?? raw.plat_nomor ?? raw.plate ?? '-',
    driver: raw.namaSupir ?? raw.nama_supir ?? raw.driver ?? '-',
    driverId: String(raw.idSupir ?? raw.id_supir ?? raw.driverId ?? '-'),
    capacity: kapasitas,
    passengers: penumpang,
    occupancy: raw.statusKepadatan ?? raw.occupancy ?? computeOccupancy(penumpang, kapasitas),
    status: mapFleetStatusFromBackend(statusGps),
    statusGps: String(statusGps).toUpperCase(),
    busType: raw.busType || (code.startsWith('FD') ? 'Feeder BRT' : 'BUS BRT'),
    facilities: Array.isArray(raw.facilities) && raw.facilities.length ? raw.facilities : ['Kursi Prioritas', 'AC', 'GPS Live'],
    etaMin: Number(raw.etaMin ?? (kecepatan > 0 ? Math.max(2, Math.round(180 / Math.max(kecepatan, 15))) : 5)),
    punctuality: statusGps === 'OFFLINE' ? 'Off Duty' : (kecepatan < 10 ? 'Berhenti / Padat' : 'Tepat Waktu'),
    speedKmh: kecepatan,
    lat: hasGps ? Number(lat) : null,
    lng: hasGps ? Number(lng) : null,
    isLiveGps: hasGps,
    lastUpdated: raw.waktuCatat ?? raw.waktu_catat ?? null,
    progress: Number(raw.progress ?? 0.2),
    direction: Number(raw.direction ?? 1),
    speed: hasGps ? 0 : 0.007,
  };
}

export function normalizeReport(raw) {
  const statusUi = mapReportStatusFromBackend(raw.statusLaporan ?? raw.status_laporan ?? raw.status);
  const ticket = String(raw.nomorTiket ?? raw.nomor_tiket ?? raw.id ?? `LAP-${raw.idLaporan ?? raw.id_laporan ?? Date.now()}`);
  const created = raw.createdAt ?? raw.created_at ?? 'Baru saja';
  const note = raw.catatanAdmin ?? raw.catatan_admin ?? raw.adminNote ?? '';
  const history = Array.isArray(raw.history) && raw.history.length
    ? raw.history
    : [{ status: statusUi, note: note || `Status saat ini: ${statusUi}`, time: String(created).slice(0, 16).replace('T', ' ') }];

  return {
    id: ticket,
    backendId: raw.idLaporan ?? raw.id_laporan ?? null,
    type: raw.kategoriMasalah ?? raw.kategori_masalah ?? raw.type ?? 'Laporan',
    fleetCode: String(raw.kodeArmada ?? raw.kode_armada ?? raw.fleetCode ?? raw.idArmada ?? raw.id_armada ?? '-'),
    routeLabel: raw.namaTrayek ?? raw.nama_trayek ?? raw.routeLabel ?? String(raw.kodeArmada ?? raw.kode_armada ?? '-'),
    reporter: raw.namaPengguna ?? raw.nama_pengguna ?? raw.reporter ?? 'Pengguna',
    reporterRole: raw.reporterRole || 'Pengguna',
    createdAt: String(created).slice(0, 16).replace('T', ' '),
    description: raw.deskripsi ?? raw.description ?? '',
    status: statusUi,
    statusDb: String(raw.statusLaporan ?? raw.status_laporan ?? mapReportStatusToBackend(statusUi)).toUpperCase(),
    adminNote: note,
    history,
  };
}

export function normalizeNotification(raw, idx = 0) {
  return {
    id: String(raw.idNotifikasi ?? raw.id_notifikasi ?? raw.id ?? `NOTIF-${idx + 1}`),
    backendId: raw.idNotifikasi ?? raw.id_notifikasi ?? null,
    title: raw.judul ?? raw.title ?? 'Pemberitahuan Admin',
    time: String(raw.createdAt ?? raw.created_at ?? raw.time ?? 'Baru saja').slice(0, 16).replace('T', ' '),
    body: raw.pesan ?? raw.body ?? '',
    statusKirim: raw.statusKirim ?? raw.status_kirim ?? 'TERKIRIM',
    severity: String(raw.judul ?? '').toLowerCase().includes('peringatan') || String(raw.judul ?? '').toLowerCase().includes('macet') ? 'warning' : 'info',
  };
}

// === High-Level API Methods ===
export async function checkBackendHealth() {
  try {
    await apiRequest(API_CONFIG.ENDPOINTS.transport.trayek, { skipAuth: false, timeoutMs: 2500 });
    return { reachable: true, authRequired: false };
  } catch (err) {
    if (err && (err.status === 401 || err.status === 403)) {
      // Server hidup! Endpoint hanya butuh JWT login.
      return { reachable: true, authRequired: true };
    }
    return { reachable: false, error: err?.message || 'Offline' };
  }
}

export async function loginApi(identifier, password) {
  const payload = {
    email: identifier,
    username: identifier,
    password,
  };
  const res = unwrapObj(await apiRequest(API_CONFIG.ENDPOINTS.auth.login, {
    method: 'POST',
    body: payload,
    skipAuth: true,
  }));

  const token = res.token ?? res.accessToken ?? res.access_token ?? res.jwt;
  if (token) setToken(token);

  const userObj = res.user ?? res.akun ?? res;
  const name = userObj.nama ?? userObj.name ?? identifier;
  const email = userObj.email ?? identifier;
  const phone = userObj.noHp ?? userObj.no_hp ?? userObj.phone ?? '-';
  const role = mapRoleFromBackend(userObj.role ?? res.role);
  const idAkun = userObj.idAkun ?? userObj.id_akun ?? res.idAkun ?? null;

  return {
    token,
    role,
    user: { id: idAkun, name, initials: buildInitials(name), email, phone },
    raw: res,
  };
}

export async function registerApi({ nama, email, noHp, password }) {
  const payload = {
    nama,
    email,
    noHp,
    no_hp: noHp,
    password,
    role: 'PENGGUNA',
  };
  const res = unwrapObj(await apiRequest(API_CONFIG.ENDPOINTS.auth.register, {
    method: 'POST',
    body: payload,
    skipAuth: true,
  }));
  const token = res.token ?? res.accessToken ?? res.jwt;
  if (token) setToken(token);
  return { token, raw: res };
}

export async function logoutApi() {
  try {
    await apiRequest(API_CONFIG.ENDPOINTS.auth.logout, { method: 'POST' });
  } catch {
    // Tetap bersihkan sesi lokal walau server sedang mati
  } finally {
    clearToken();
  }
}

export async function fetchAllLiveData(role) {
  const result = { corridors: null, fleet: null, reports: null, announcements: null };

  const [trayekRes, halteRes, armadaRes] = await Promise.allSettled([
    apiRequest(API_CONFIG.ENDPOINTS.transport.trayek),
    apiRequest(API_CONFIG.ENDPOINTS.transport.halte),
    apiRequest(API_CONFIG.ENDPOINTS.monitoring.armada),
  ]);

  let haltePool = [];
  if (halteRes.status === 'fulfilled') {
    haltePool = unwrapList(halteRes.value);
  }

  if (trayekRes.status === 'fulfilled') {
    const rawTrayeks = unwrapList(trayekRes.value);
    if (rawTrayeks.length > 0) {
      result.corridors = rawTrayeks.map((t, idx) => {
        const tId = t.idTrayek ?? t.id_trayek;
        const relatedStops = haltePool.filter((h) => (h.idTrayek ?? h.id_trayek) === tId);
        return normalizeCorridor(t, idx, relatedStops);
      });
    }
  }

  if (armadaRes.status === 'fulfilled') {
    const rawArmada = unwrapList(armadaRes.value);
    if (rawArmada.length > 0) {
      result.fleet = rawArmada.map((a) => normalizeFleet(a, result.corridors || []));
    }
  }

  // Laporan sesuai role
  const lapEndpoint = role === 'admin' ? API_CONFIG.ENDPOINTS.admin.laporan : API_CONFIG.ENDPOINTS.laporan.saya;
  if (role === 'admin' || role === 'passenger') {
    try {
      const lapRes = await apiRequest(lapEndpoint);
      result.reports = unwrapList(lapRes).map(normalizeReport);
    } catch {
      result.reports = null;
    }
  }

  // Notifikasi supir
  if (role === 'driver') {
    try {
      const notifRes = await apiRequest(API_CONFIG.ENDPOINTS.supir.notifikasi);
      result.announcements = unwrapList(notifRes).map(normalizeNotification);
    } catch {
      result.announcements = null;
    }
  }

  return result;
}

export async function fetchRouteRecommendationApi(asal, tujuan) {
  const q = new URLSearchParams({ asal, tujuan }).toString();
  return apiRequest(`${API_CONFIG.ENDPOINTS.transport.rekomendasi}?${q}`);
}

export async function createLaporanApi({ idArmada, kodeArmada, kategoriMasalah, deskripsi }) {
  return apiRequest(API_CONFIG.ENDPOINTS.laporan.create, {
    method: 'POST',
    body: {
      idArmada,
      id_armada: idArmada,
      kodeArmada,
      kategoriMasalah,
      kategori_masalah: kategoriMasalah,
      deskripsi,
    },
  });
}

export async function pushDriverPositionApi({ idArmada, latitude, longitude, kecepatanKmh, jumlahPenumpang }) {
  return apiRequest(API_CONFIG.ENDPOINTS.supir.posisi, {
    method: 'POST',
    body: {
      idArmada,
      id_armada: idArmada,
      latitude,
      longitude,
      kecepatanKmh,
      kecepatan_kmh: kecepatanKmh,
      jumlahPenumpang,
      jumlah_penumpang: jumlahPenumpang,
    },
  });
}

export async function markDriverNotifReadApi(idNotifikasi) {
  return apiRequest(`${API_CONFIG.ENDPOINTS.supir.notifikasi}/${idNotifikasi}`, {
    method: 'PUT',
    body: { statusKirim: 'DIBACA', status_kirim: 'DIBACA' },
  });
}

export async function adminCreateFleetApi(payload) {
  return apiRequest(API_CONFIG.ENDPOINTS.admin.armada, {
    method: 'POST',
    body: payload,
  });
}

export async function adminCreateTrayekApi(payload) {
  return apiRequest(API_CONFIG.ENDPOINTS.admin.trayek, {
    method: 'POST',
    body: payload,
  });
}

export async function adminUpdateTarifApi(payload) {
  return apiRequest(API_CONFIG.ENDPOINTS.admin.tarif, {
    method: 'POST',
    body: payload,
  });
}

export async function adminUpdateLaporanStatusApi(backendId, statusDb, catatanAdmin) {
  return apiRequest(`${API_CONFIG.ENDPOINTS.admin.laporan}/${backendId}/status`, {
    method: 'PATCH',
    body: {
      statusLaporan: statusDb,
      status_laporan: statusDb,
      catatanAdmin,
      catatan_admin: catatanAdmin,
    },
  });
}
