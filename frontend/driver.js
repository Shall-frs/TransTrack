import { state, formatTimer, escapeHtml } from './state.js';

function getReportBadgeClass(status) {
  if (status === 'Selesai') return 'green';
  if (status === 'Ditindaklanjuti') return 'blue';
  if (status === 'Diproses') return 'amber';
  return 'red';
}

function getAssignedCorridor() {
  return (
    state.corridors.find((c) => c.id === state.driverState.corridorId) ||
    state.corridors[0] || { id: '-', code: '-', name: 'Belum Ada Koridor', direction: '-', stops: [] }
  );
}

function getAssignedBus() {
  return (
    state.fleet.find((f) => f.code === state.driverState.fleetId || f.id === state.driverState.fleetId) ||
    null
  );
}

export function renderDriverDashboard() {
  switch (state.tab) {
    case 'driver-trip':
      return renderDriverTrip();
    case 'driver-history':
      return renderDriverHistory();
    case 'driver-report':
      return renderDriverReport();
    case 'driver-profile':
      return renderDriverProfile();
    case 'driver-home':
    default:
      return renderDriverHome();
  }
}

function renderDriverHome() {
  const d = state.driverState;
  const corridor = getAssignedCorridor();
  const bus = getAssignedBus();
  const unreadCount = state.announcements.filter((a) => a.statusKirim !== 'DIBACA').length;

  return `
    <div class="dashboard-container">
      <div class="dashboard-hero">
        <div style="display:flex;align-items:center;gap:16px">
          <div class="avatar-circle" style="width:52px;height:52px;font-size:18px;background:#0056A3;color:#FFFFFF">${escapeHtml(d.initials)}</div>
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <h1 style="font-size:20px;font-weight:800;color:#0F1B2D">${escapeHtml(d.name)}</h1>
              <span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;color:#0F1B2D">
                <span style="width:10px;height:10px;border-radius:50%;background:${d.online ? '#22C55E' : '#94A3B8'}"></span>
                ${d.online ? 'Online' : 'Offline'}
              </span>
            </div>
            <p style="font-size:12.5px;color:#1F2937;margin-top:3px">
              ID ${escapeHtml(d.driverId)} • Armada <strong>${escapeHtml(d.fleetId)}</strong> •
              <span style="background:#0056A3;color:#FFFFFF;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:700">${escapeHtml(corridor.name)}</span>
            </p>
            <p style="font-size:11.5px;color:#5B6776;margin-top:3px">
              ${d.online ? 'Lokasi armada siap dibagikan ke penumpang secara real-time' : 'Aktifkan status Online untuk membagikan lokasi armada'}
              ${d.lastGpsPush ? ` • GPS terakhir: <strong>${escapeHtml(d.lastGpsPush)}</strong>` : ''}
            </p>
          </div>
        </div>

        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
          <div style="display:flex;align-items:center;gap:8px;background:#FFFFFF;border:1px solid #E5E7EB;padding:8px 14px;border-radius:10px">
            <span style="font-size:12.5px;font-weight:700;color:#0F1B2D">${d.online ? 'Online' : 'Offline'}</span>
            <button class="toggle-switch ${d.online ? 'on' : ''}" data-action="driver-toggle-online" aria-label="Toggle Online"></button>
          </div>
          <button class="btn btn-primary" data-action="driver-start-trip">
            <i data-lucide="play"></i> ${d.tripActive ? 'Lanjutkan Perjalanan' : 'Mulai Perjalanan'}
          </button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-icon blue"><i data-lucide="bus-front"></i></div>
          <div>
            <div class="kpi-val">${escapeHtml(d.fleetId)}</div>
            <div class="kpi-label">Armada Bertugas • Plat ${escapeHtml(bus?.plate || '-')}</div>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon green"><i data-lucide="users"></i></div>
          <div>
            <div class="kpi-val">${d.passengerCount} / ${bus?.capacity || 40}</div>
            <div class="kpi-label">Penumpang • ${state.driverHistory.length} Trip Selesai</div>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon amber"><i data-lucide="gauge"></i></div>
          <div>
            <div class="kpi-val">${escapeHtml(d.roadCondition)}</div>
            <div class="kpi-label">Kondisi Jalan • ${state.apiMode === 'demo' ? 'Demo' : 'Live'}</div>
          </div>
        </div>
      </div>

      <div class="dash-grid-2">
        <div class="surface-card">
          <div class="surface-card-header">
            <h2 class="surface-card-title">Pengumuman Admin</h2>
            <span class="tag-pill blue">${unreadCount} Baru</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px">
            ${state.announcements.length ? state.announcements.map((a) => `
              <div style="display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:12px;background:${a.statusKirim === 'DIBACA' ? '#F8FAFC' : '#FFFFFF'};border:1px solid #E9EDF2">
                <div style="width:40px;height:40px;border-radius:8px;background:${a.severity === 'warning' ? '#F2B01E' : '#0056A3'};color:#FFFFFF;display:grid;place-items:center;flex-shrink:0">
                  <i data-lucide="${a.severity === 'warning' ? 'alert-triangle' : 'bell'}" style="width:19px;height:19px"></i>
                </div>
                <div style="flex:1;min-width:0">
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                    <strong style="font-size:13.5px;color:#0F1B2D">${escapeHtml(a.title)}</strong>
                    ${a.statusKirim === 'DIBACA'
                      ? '<span class="tag-pill green">Dibaca</span>'
                      : '<span class="tag-pill amber">Baru</span>'}
                  </div>
                  <div style="font-size:11.5px;color:#5B6776;margin-top:3px;line-height:1.4">
                    ${escapeHtml(a.time)} • ${escapeHtml(a.body)}
                  </div>
                </div>
                ${a.statusKirim !== 'DIBACA' ? `
                  <button class="btn btn-sm btn-secondary" data-action="driver-mark-notif-read" data-id="${escapeHtml(a.id)}">Tandai Dibaca</button>
                ` : ''}
              </div>
            `).join('') : '<div class="planner-empty-note">Belum ada pengumuman dari admin saat ini.</div>'}
          </div>
        </div>

        <div class="surface-card">
          <div class="surface-card-header">
            <h2 class="surface-card-title">Ringkasan Koridor ${escapeHtml(corridor.code)}</h2>
            <button class="btn btn-sm btn-secondary" data-action="go-tab" data-tab="driver-trip">Buka Perjalanan</button>
          </div>
          <div class="timeline-list">
            ${corridor.stops.length ? corridor.stops.map((s, idx) => `
              <div class="timeline-item ${idx === d.currentStopIdx ? 'active' : ''}">
                <div class="timeline-node"></div>
                <div class="timeline-card">
                  <div class="timeline-stop-name">
                    <span>${escapeHtml(s.name)}</span>
                    <span style="font-size:11px;color:var(--tt-text-muted)">${idx < d.currentStopIdx ? 'Selesai' : idx === d.currentStopIdx ? 'Tujuan Berikutnya' : escapeHtml(s.code)}</span>
                  </div>
                </div>
              </div>
            `).join('') : '<div class="planner-empty-note">Daftar halte untuk koridor ini belum tersedia.</div>'}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderDriverTrip() {
  const d = state.driverState;
  const corridor = getAssignedCorridor();
  const bus = getAssignedBus();
  const stops = corridor.stops || [];
  const safeIdx = Math.min(d.currentStopIdx, Math.max(0, stops.length - 1));
  const nextStop = stops[safeIdx] || { name: 'Halte Tujuan', code: '-' };
  const conditions = ['Lancar', 'Padat', 'Macet'];
  const capacity = bus?.capacity || 40;

  return `
    <div class="dashboard-container">
      <div class="figma-route-blue" style="padding:20px 24px;cursor:default">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px">
          <div>
            <h1 style="font-size:22px;font-weight:800;color:#FFFFFF">${escapeHtml(corridor.name)}</h1>
            <p style="font-size:12.5px;color:rgba(255,255,255,0.9);margin-top:2px">${escapeHtml(corridor.direction || '-')} • Armada ${escapeHtml(d.fleetId)}</p>
          </div>
          <div style="text-align:right">
            <div id="driver-trip-timer" style="font-size:28px;font-weight:800;color:#FFFFFF;font-variant-numeric:tabular-nums">${formatTimer(d.tripSeconds)}</div>
            <div style="font-size:11px;color:rgba(255,255,255,0.85)">Waktu jalan${d.lastGpsPush ? ` • GPS ${escapeHtml(d.lastGpsPush)}` : ''}</div>
          </div>
        </div>
      </div>

      <div class="dash-grid-2">
        <div class="surface-card">
          <div class="surface-card-header">
            <h2 class="surface-card-title">Progres Halte (${stops.length ? safeIdx + 1 : 0}/${stops.length})</h2>
            <span class="tag-pill ${d.tripActive ? 'green' : 'amber'}">${d.tripActive ? 'Aktif' : 'Standby'}</span>
          </div>

          <div class="timeline-list" style="margin-bottom:16px">
            ${stops.length ? stops.map((s, idx) => `
              <div class="timeline-item ${idx === safeIdx ? 'active' : ''}">
                <div class="timeline-node" style="${idx < safeIdx ? 'background:var(--tt-green);border-color:var(--tt-green)' : ''}"></div>
                <div class="timeline-card">
                  <div class="timeline-stop-name">
                    <span>${escapeHtml(s.name)}</span>
                    <span class="tag-pill ${idx < safeIdx ? 'green' : idx === safeIdx ? 'blue' : ''}" style="${idx > safeIdx ? 'color:var(--tt-text-muted)' : ''}">
                      ${idx < safeIdx ? 'Dilewati' : idx === safeIdx ? 'Berikutnya' : 'Menunggu'}
                    </span>
                  </div>
                </div>
              </div>
            `).join('') : '<div class="planner-empty-note">Belum ada titik halte di koridor ini.</div>'}
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap">
            ${d.tripActive ? `
              <button class="btn btn-primary" style="flex:1" data-action="driver-arrive-stop">
                <i data-lucide="check-circle-2"></i> Tiba di ${escapeHtml(nextStop.name)}
              </button>
              <button class="btn btn-secondary" data-action="driver-push-gps">
                <i data-lucide="navigation"></i> Kirim GPS
              </button>
              <button class="btn btn-danger" data-action="driver-end-trip">
                <i data-lucide="square"></i> Akhiri
              </button>
            ` : `
              <button class="btn btn-primary btn-block" data-action="driver-start-trip">
                <i data-lucide="play"></i> Mulai Perjalanan Sekarang
              </button>
            `}
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:16px">
          <div class="surface-card">
            <div class="surface-card-header">
              <h2 class="surface-card-title">Jumlah Penumpang</h2>
              <span class="tag-pill blue">Maks. ${capacity} org</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
              <div class="pax-counter">
                <button type="button" data-action="driver-pax-dec" aria-label="Kurangi penumpang">-</button>
                <strong style="min-width:64px;text-align:center;font-size:16px">${d.passengerCount} org</strong>
                <button type="button" data-action="driver-pax-inc" aria-label="Tambah penumpang">+</button>
              </div>
              <button type="button" class="btn btn-sm btn-secondary" data-action="driver-push-gps">
                <i data-lucide="radio"></i> Sinkronkan GPS &amp; Okupansi
              </button>
            </div>
            <p style="font-size:11.5px;color:var(--tt-text-muted);margin-top:8px">
              ${state.backendReachable
                ? 'Saat perjalanan aktif dan Online, titik GPS & jumlah penumpang otomatis dikirim ke /api/supir/posisi tiap 10 detik.'
                : 'Mode Demo: pembaruan posisi & jumlah penumpang diterapkan secara lokal di peta.'}
            </p>
          </div>

          <div class="surface-card">
            <div class="surface-card-header">
              <h2 class="surface-card-title">Kondisi Jalan</h2>
              <span style="font-size:12px;color:var(--tt-text-muted)">Tampil real-time ke penumpang</span>
            </div>
            <div class="chip-group">
              ${conditions.map((c) => `
                <button class="choice-chip ${d.roadCondition === c ? 'active' : ''}" data-action="driver-set-condition" data-value="${escapeHtml(c)}">${escapeHtml(c)}</button>
              `).join('')}
            </div>
          </div>

          <div class="surface-card">
            <div class="surface-card-header">
              <h2 class="surface-card-title">Lapor Kendala Cepat</h2>
            </div>
            <p style="font-size:13px;color:var(--tt-text-muted);margin-bottom:12px">
              Laporkan kendala teknis kendaraan, penutupan jalan, atau kemacetan parah langsung ke Admin TransTrack.
            </p>
            <button class="btn btn-outline btn-block" data-action="go-tab" data-tab="driver-report">
              <i data-lucide="alert-triangle"></i> Buka Form Lapor Kendala
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderDriverHistory() {
  return `
    <div class="dashboard-container">
      <div class="surface-card">
        <div class="surface-card-header">
          <div>
            <h2 class="surface-card-title">Riwayat Perjalanan</h2>
            <p style="font-size:12.5px;color:var(--tt-text-muted)">Rekap trip harian supir ${escapeHtml(state.driverState.name)} (${escapeHtml(state.driverState.driverId)})</p>
          </div>
          <span class="tag-pill blue">${state.driverHistory.length} Perjalanan</span>
        </div>
        <table class="data-table">
          <thead>
            <tr>
              <th>ID Trip</th>
              <th>Koridor</th>
              <th>Waktu</th>
              <th>Durasi</th>
              <th>Kondisi Jalan</th>
              <th>Est. Penumpang</th>
            </tr>
          </thead>
          <tbody>
            ${state.driverHistory.map((h) => `
              <tr>
                <td><strong>${escapeHtml(h.id)}</strong></td>
                <td>${escapeHtml(h.route)}</td>
                <td>${escapeHtml(h.date)}</td>
                <td><strong>${escapeHtml(h.duration)}</strong></td>
                <td><span class="tag-pill ${h.condition === 'Lancar' ? 'green' : h.condition === 'Padat' ? 'amber' : 'red'}">${escapeHtml(h.condition)}</span></td>
                <td>${Number(h.passengers || 0)} org</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderDriverReport() {
  const types = ['Kendaraan Bermasalah', 'Jalan ditutup', 'Macet parah', 'Kecelakaan', 'Lainnya'];
  const corridor = getAssignedCorridor();
  const driverReports = state.reports.filter((r) => r.reporterRole === 'Supir');

  return `
    <div class="dashboard-container">
      <div class="dash-grid-2">
        <div class="surface-card">
          <div class="surface-card-header">
            <h2 class="surface-card-title">Lapor Masalah (Supir)</h2>
            <span class="tag-pill blue">${escapeHtml(state.driverState.fleetId)} • ${escapeHtml(corridor.name)}</span>
          </div>
          <form id="driver-report-form" style="display:flex;flex-direction:column;gap:14px">
            <div class="form-group">
              <label class="form-label">Jenis Laporan</label>
              <div class="chip-group">
                ${types.map((t) => `
                  <button type="button" class="choice-chip ${state.driverState.reportType === t ? 'active' : ''}" data-action="driver-set-report-type" data-value="${escapeHtml(t)}">${escapeHtml(t)}</button>
                `).join('')}
              </div>
            </div>
            <div class="form-group">
              <label class="form-label" for="driver-report-desc">Deskripsi Kendala</label>
              <textarea id="driver-report-desc" class="form-textarea" placeholder="Jelaskan kendala yang anda alami di lapangan..." required></textarea>
            </div>
            <button type="submit" class="btn btn-primary btn-block">
              <i data-lucide="send"></i> Kirim Laporan ke Admin
            </button>
          </form>
        </div>

        <div class="surface-card">
          <div class="surface-card-header">
            <h2 class="surface-card-title">Riwayat Laporan Supir</h2>
            <span class="tag-pill blue">${driverReports.length} Laporan</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px">
            ${driverReports.length ? driverReports.map((r) => `
              <div style="padding:12px;border:1px solid var(--tt-border);border-radius:12px">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                  <strong style="font-size:13.5px">${escapeHtml(r.type)} — ${escapeHtml(r.routeLabel)}</strong>
                  <span class="tag-pill ${getReportBadgeClass(r.status)}">${escapeHtml(r.status)}</span>
                </div>
                <p style="font-size:12.5px;color:var(--tt-text-muted);margin-top:4px">${escapeHtml(r.description)}</p>
              </div>
            `).join('') : '<div class="planner-empty-note">Belum ada laporan kendala yang dikirim supir.</div>'}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderDriverProfile() {
  const d = state.driverState;
  return `
    <div class="dashboard-container" style="max-width:760px">
      <div class="surface-card">
        <div class="surface-card-header">
          <h2 class="surface-card-title">Data Diri Supir</h2>
          <span class="tag-pill green">ID ${escapeHtml(d.driverId)} • Aktif</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
          <div class="form-group">
            <label class="form-label">Nama Lengkap</label>
            <input class="form-input" value="${escapeHtml(d.name)}" readonly />
          </div>
          <div class="form-group">
            <label class="form-label">Email</label>
            <input class="form-input" value="${escapeHtml(d.email)}" readonly />
          </div>
          <div class="form-group">
            <label class="form-label">No. Telp</label>
            <input class="form-input" value="${escapeHtml(d.phone)}" readonly />
          </div>
          <div class="form-group">
            <label class="form-label">Nomor SIM</label>
            <input class="form-input" value="${escapeHtml(d.sim)}" readonly />
          </div>
        </div>
      </div>

      <div class="surface-card" style="display:flex;flex-direction:column;gap:14px">
        <h2 class="surface-card-title">Perjalanan &amp; Notifikasi</h2>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div>
            <div style="font-size:13.5px;font-weight:700">Bagikan lokasi saat bertugas</div>
            <div style="font-size:12px;color:var(--tt-text-muted)">Dibutuhkan agar armada terlacak real-time</div>
          </div>
          <button class="toggle-switch ${d.shareLocation ? 'on' : ''}" data-action="driver-toggle-share"></button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div>
            <div style="font-size:13.5px;font-weight:700">Notifikasi dari admin</div>
            <div style="font-size:12px;color:var(--tt-text-muted)">Pengumuman dan perubahan jadwal</div>
          </div>
          <button class="toggle-switch ${d.adminNotif ? 'on' : ''}" data-action="driver-toggle-notif"></button>
        </div>
      </div>
    </div>
  `;
}
