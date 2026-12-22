import { state, formatRp, escapeHtml } from './state.js';

function getReportBadgeClass(status) {
  if (status === 'Selesai') return 'green';
  if (status === 'Ditindaklanjuti') return 'blue';
  if (status === 'Diproses') return 'amber';
  return 'red';
}

function getReportPillStyle(status) {
  if (status === 'Selesai') return 'background:#E1F5EA;color:#15803D';
  if (status === 'Ditindaklanjuti') return 'background:#DBEAFE;color:#0056A3';
  if (status === 'Diproses') return 'background:#FEF3C7;color:#B45309';
  return 'background:#FDE8E8;color:#BF514C';
}

export function renderAdminDashboard() {
  switch (state.tab) {
    case 'admin-fleet':
      return renderAdminFleet();
    case 'admin-routes':
      return renderAdminRoutes();
    case 'admin-reports':
      return renderAdminReports();
    case 'admin-accounts':
      return renderAdminAccounts();
    case 'admin-home':
    default:
      return renderAdminHome();
  }
}

function renderAdminHome() {
  const activeFleet = state.fleet.filter((f) => f.status === 'Aktif').length;
  const newReports = state.reports.filter((r) => r.status === 'Baru');
  const syncLabel =
    state.apiMode === 'ws-live'
      ? 'WebSocket Live'
      : state.apiMode === 'live'
      ? 'REST API Live'
      : 'Demo Mode';

  return `
    <div class="dashboard-container">
      <div class="dashboard-hero">
        <div>
          <h1 style="font-size:22px;font-weight:800;color:#0F1B2D">Pelacakan Armada &amp; Halte</h1>
          <p style="font-size:13px;color:#5B6776;margin-top:3px">
            Pantau operasional bus Bandung, rute aktif, dan tindak lanjut laporan.
            <span class="tag-pill ${state.apiMode === 'demo' ? 'amber' : 'blue'}" style="margin-left:6px">${syncLabel}${state.lastSyncAt ? ` • ${escapeHtml(state.lastSyncAt)}` : ''}</span>
          </p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-outline btn-sm" data-action="refresh-live-data">
            <i data-lucide="refresh-cw"></i> Muat Ulang
          </button>
          <button class="btn btn-primary btn-sm" data-action="open-add-fleet">
            <i data-lucide="plus"></i> + Tambah
          </button>
          <button class="btn btn-secondary btn-sm" data-action="open-add-route">
            <i data-lucide="route"></i> + Rute
          </button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-icon blue"><i data-lucide="bus"></i></div>
          <div>
            <div class="kpi-val">${activeFleet}/${state.fleet.length}</div>
            <div class="kpi-label">Armada Aktif</div>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon green"><i data-lucide="users"></i></div>
          <div>
            <div class="kpi-val">${state.accounts.drivers.length}</div>
            <div class="kpi-label">Supir Terdaftar (Lokal)</div>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon" style="background:#FDE8E8;color:#BF514C"><i data-lucide="bell-ring"></i></div>
          <div>
            <div class="kpi-val" style="color:#BF514C">${newReports.length}</div>
            <div class="kpi-label">Laporan Baru</div>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon amber"><i data-lucide="map"></i></div>
          <div>
            <div class="kpi-val">${state.corridors.length}</div>
            <div class="kpi-label">Trayek Beroperasi</div>
          </div>
        </div>
      </div>

      <div class="dash-grid-2">
        <div class="surface-card">
          <div class="surface-card-header">
            <h2 class="surface-card-title">Perlu Ditindaklanjuti</h2>
            <button class="section-link" data-action="go-tab" data-tab="admin-reports">Lihat semua laporan</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px">
            ${state.reports.length ? state.reports.slice(0, 4).map((r) => `
              <div style="padding:12px 14px;background:#F3F8FF;border:1px solid #E9EDF2;border-radius:10px;cursor:pointer" data-action="admin-open-report" data-id="${escapeHtml(r.id)}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                  <strong style="font-size:13.5px;color:#0F1B2D">${escapeHtml(r.routeLabel)}</strong>
                  <span style="padding:2px 10px;border-radius:20px;font-size:11px;font-weight:700;${getReportPillStyle(r.status)}">${escapeHtml(r.status)}</span>
                </div>
                <div style="font-size:12px;color:#5B6776;margin-top:3px">
                  ${escapeHtml(r.reporter)} (${escapeHtml(r.reporterRole)}) - ${escapeHtml(r.createdAt)}
                </div>
              </div>
            `).join('') : '<div class="planner-empty-note">Belum ada laporan masuk.</div>'}
          </div>
        </div>

        <div class="surface-card">
          <div class="surface-card-header">
            <h2 class="surface-card-title">Status Armada Live</h2>
            <button class="section-link" data-action="go-tab" data-tab="admin-fleet">Lihat semua armada</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px">
            ${state.fleet.length ? state.fleet.slice(0, 4).map((f, i) => `
              <div class="figma-route-blue" style="padding:12px 14px;cursor:default">
                <div class="figma-route-top">
                  <div class="route-left">
                    <div class="figma-white-badge" style="width:42px;height:42px;font-size:17px">0${i + 1}</div>
                    <div>
                      <div style="font-size:14.5px;font-weight:800;color:#FFFFFF">${escapeHtml(f.routeName)}</div>
                      <div style="font-size:11.5px;color:rgba(255,255,255,0.88)">${escapeHtml(f.code)} • ${escapeHtml(f.plate)} • ${f.isLiveGps ? 'GPS Live' : 'Simulasi'}</div>
                    </div>
                  </div>
                  <div style="text-align:right">
                    <div style="font-size:14px;font-weight:800;color:#FFFFFF">${f.etaMin || 3} Menit</div>
                    <div style="font-size:10.5px;color:rgba(255,255,255,0.85)">${escapeHtml(f.status)} • ${f.passengers ?? 0}/${f.capacity} org</div>
                  </div>
                </div>
              </div>
            `).join('') : '<div class="planner-empty-note">Belum ada armada terdaftar.</div>'}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderAdminFleet() {
  const filters = ['Semua', 'Aktif', 'Servis', 'Nonaktif'];
  const q = state.adminState.fleetSearch.trim().toLowerCase();
  const filtered = state.fleet.filter((f) => {
    const matchStatus = state.adminState.fleetFilter === 'Semua' || f.status === state.adminState.fleetFilter;
    const matchSearch =
      !q ||
      String(f.code || '').toLowerCase().includes(q) ||
      String(f.routeName || '').toLowerCase().includes(q) ||
      String(f.plate || '').toLowerCase().includes(q) ||
      String(f.driver || '').toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  return `
    <div class="dashboard-container">
      <div class="surface-card">
        <div class="surface-card-header" style="flex-wrap:wrap">
          <div>
            <h2 class="surface-card-title">Kelola Armada</h2>
            <p style="font-size:12.5px;color:var(--tt-text-muted)">
              Tambah unit armada via backend; ubah status &amp; hapus saat ini bekerja di state lokal sampai endpoint PUT/DELETE armada ditambahkan.
            </p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-outline btn-sm" data-action="refresh-live-data"><i data-lucide="refresh-cw"></i> Refresh</button>
            <button class="btn btn-primary btn-sm" data-action="open-add-fleet"><i data-lucide="plus"></i> + Tambah Armada</button>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px">
          <div class="chip-group">
            ${filters.map((fl) => `
              <button class="choice-chip ${state.adminState.fleetFilter === fl ? 'active' : ''}" data-action="admin-fleet-filter" data-value="${fl}">${fl}</button>
            `).join('')}
          </div>
          <input type="text" class="form-input" style="max-width:290px" placeholder="Cari kode, rute, plat, supir..." value="${escapeHtml(state.adminState.fleetSearch)}" data-input="admin-fleet-search" />
        </div>

        <table class="data-table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Trayek</th>
              <th>Plat Nomor</th>
              <th>Supir</th>
              <th>Okupansi</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.length ? filtered.map((f) => `
              <tr>
                <td>
                  <strong>${escapeHtml(f.code)}</strong>
                  <div style="font-size:10.5px;color:var(--tt-text-muted)">${f.isLiveGps ? 'GPS Live' : 'Simulasi'}${f.speedKmh ? ` • ${f.speedKmh} km/j` : ''}</div>
                </td>
                <td>${escapeHtml(f.routeName)}</td>
                <td>${escapeHtml(f.plate)}</td>
                <td>${escapeHtml(f.driver)}</td>
                <td>${f.passengers ?? 0} / ${f.capacity} org</td>
                <td>
                  <span class="tag-pill ${f.status === 'Aktif' ? 'green' : f.status === 'Servis' ? 'amber' : 'red'}">${escapeHtml(f.status)}</span>
                </td>
                <td>
                  <div style="display:flex;gap:6px">
                    <button class="btn btn-secondary btn-sm" data-action="admin-cycle-fleet-status" data-id="${escapeHtml(f.id)}">Ubah Status</button>
                    <button class="btn btn-danger btn-sm" data-action="admin-delete-fleet" data-id="${escapeHtml(f.id)}">Hapus</button>
                  </div>
                </td>
              </tr>
            `).join('') : '<tr><td colspan="7" style="text-align:center;color:var(--tt-text-muted);padding:20px">Tidak ada armada sesuai filter.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAdminRoutes() {
  const selected = state.corridors.find((c) => c.id === state.adminState.selectedAdminRouteId) || state.corridors[0] || null;

  return `
    <div class="dashboard-container">
      <div class="dash-grid-2">
        <div class="surface-card">
          <div class="surface-card-header">
            <h2 class="surface-card-title">Trayek &amp; Halte (${state.corridors.length})</h2>
            <button class="btn btn-primary btn-sm" data-action="open-add-route"><i data-lucide="plus"></i> + Trayek</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px">
            ${state.corridors.length ? state.corridors.map((c) => `
              <div class="route-card ${selected && selected.id === c.id ? 'featured' : ''}" data-action="admin-select-route" data-id="${escapeHtml(c.id)}">
                <div class="route-card-top">
                  <div class="route-left">
                    <div class="corridor-badge" style="background:${escapeHtml(c.color)}">${escapeHtml(c.code)}</div>
                    <div>
                      <div class="route-name">${escapeHtml(c.name)}</div>
                      <div class="route-sub">${c.stops.length} Halte • ${escapeHtml(c.hours)}</div>
                    </div>
                  </div>
                  <div class="eta-block">
                    <div class="eta-time">${formatRp(c.fare)}</div>
                    <div style="font-size:11px;color:var(--tt-text-muted)">Tarif</div>
                  </div>
                </div>
              </div>
            `).join('') : '<div class="planner-empty-note">Belum ada data trayek.</div>'}
          </div>
        </div>

        ${selected ? `
          <div class="surface-card">
            <div class="surface-card-header">
              <div>
                <h2 class="surface-card-title">Detail Trayek: ${escapeHtml(selected.code)} — ${escapeHtml(selected.name)}</h2>
                <p style="font-size:12px;color:var(--tt-text-muted)">Atur tarif umum via backend &amp; lihat urutan halte pada trayek ini</p>
              </div>
            </div>

            <form id="admin-update-fare-form" style="display:flex;gap:10px;align-items:flex-end;margin-bottom:18px">
              <div class="form-group" style="flex:1">
                <label class="form-label" for="admin-fare-input">Tarif Umum (Rp)</label>
                <input id="admin-fare-input" type="number" class="form-input" value="${selected.fare}" min="1000" step="100" required />
              </div>
              <button type="submit" class="btn btn-primary">Simpan Tarif</button>
            </form>

            <div class="section-label" style="margin-bottom:10px">
              <span>Urutan Halte (${selected.stops.length})</span>
            </div>

            <div style="display:flex;flex-direction:column;gap:7px;max-height:260px;overflow-y:auto;margin-bottom:14px">
              ${selected.stops.map((s, idx) => `
                <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:var(--tt-bg);border-radius:10px;font-size:13px">
                  <div><strong>${idx + 1}.</strong> ${escapeHtml(s.name)} <span style="color:var(--tt-text-muted);font-size:11px">(${escapeHtml(s.code)})</span></div>
                  <button class="icon-btn" style="width:28px;height:28px;color:var(--tt-red)" data-action="admin-remove-stop" data-route="${escapeHtml(selected.id)}" data-stop="${escapeHtml(s.id)}" title="Hapus halte (lokal)">
                    <i data-lucide="x"></i>
                  </button>
                </div>
              `).join('')}
            </div>

            <form id="admin-add-stop-form" style="display:flex;gap:8px">
              <input id="admin-new-stop-name" type="text" class="form-input" placeholder="Nama halte baru (lokal)..." required />
              <button type="submit" class="btn btn-secondary">Tambah</button>
            </form>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

function renderAdminReports() {
  const counts = {
    Semua: state.reports.length,
    Baru: state.reports.filter((r) => r.status === 'Baru').length,
    Diproses: state.reports.filter((r) => r.status === 'Diproses').length,
    Ditindaklanjuti: state.reports.filter((r) => r.status === 'Ditindaklanjuti').length,
    Selesai: state.reports.filter((r) => r.status === 'Selesai').length,
  };
  const filtered = state.reports.filter(
    (r) => state.adminState.reportFilter === 'Semua' || r.status === state.adminState.reportFilter
  );
  const selected =
    state.reports.find((r) => r.id === state.adminState.selectedReportId) ||
    filtered[0] ||
    state.reports[0] ||
    null;

  return `
    <div class="dashboard-container">
      <div class="dash-grid-2">
        <div class="surface-card">
          <div class="surface-card-header">
            <h2 class="surface-card-title">Daftar Laporan</h2>
            <button class="btn btn-outline btn-sm" data-action="refresh-live-data"><i data-lucide="refresh-cw"></i> Refresh</button>
          </div>
          <div class="chip-group" style="margin-bottom:14px">
            ${Object.entries(counts).map(([k, v]) => `
              <button class="choice-chip ${state.adminState.reportFilter === k ? 'active' : ''}" data-action="admin-report-filter" data-value="${k}">${k} (${v})</button>
            `).join('')}
          </div>
          <div style="display:flex;flex-direction:column;gap:10px">
            ${filtered.length ? filtered.map((r) => `
              <div class="route-card ${selected && selected.id === r.id ? 'featured' : ''}" data-action="admin-select-report" data-id="${escapeHtml(r.id)}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                  <strong style="font-size:13.5px">${escapeHtml(r.id)} • ${escapeHtml(r.type)}</strong>
                  <span class="tag-pill ${getReportBadgeClass(r.status)}">${escapeHtml(r.status)}</span>
                </div>
                <div style="font-size:12px;color:var(--tt-text-muted);margin-top:3px">${escapeHtml(r.routeLabel)} • Oleh ${escapeHtml(r.reporter)} (${escapeHtml(r.reporterRole)})</div>
              </div>
            `).join('') : '<div class="planner-empty-note">Tidak ada laporan pada filter ini.</div>'}
          </div>
        </div>

        ${selected ? `
          <div class="surface-card">
            <div class="surface-card-header">
              <div>
                <h2 class="surface-card-title">Detail Laporan ${escapeHtml(selected.id)}</h2>
                <p style="font-size:12px;color:var(--tt-text-muted)">Oleh ${escapeHtml(selected.reporter)} (${escapeHtml(selected.reporterRole)}) — ${escapeHtml(selected.createdAt)}</p>
              </div>
              <span class="tag-pill ${getReportBadgeClass(selected.status)}">${escapeHtml(selected.status)}</span>
            </div>

            <div style="padding:12px 14px;background:var(--tt-blue-50);border-radius:12px;margin-bottom:14px">
              <div style="font-size:13.5px;font-weight:800">${escapeHtml(selected.type)} — ${escapeHtml(selected.fleetCode)}</div>
              <p style="font-size:13px;color:var(--tt-text);margin-top:4px;line-height:1.45">${escapeHtml(selected.description)}</p>
            </div>

            <div class="section-label" style="margin-bottom:10px"><span>Riwayat Status</span></div>
            <div class="timeline-list" style="margin-bottom:16px">
              ${selected.history.map((h) => `
                <div class="timeline-item active">
                  <div class="timeline-node"></div>
                  <div class="timeline-card" style="padding:4px 10px">
                    <div style="display:flex;justify-content:space-between;font-size:12.5px">
                      <strong>${escapeHtml(h.status)}</strong>
                      <span style="color:var(--tt-text-muted);font-size:11px">${escapeHtml(h.time)}</span>
                    </div>
                    <div style="font-size:12px;color:var(--tt-text-muted)">${escapeHtml(h.note)}</div>
                  </div>
                </div>
              `).join('')}
            </div>

            ${selected.status !== 'Selesai' ? `
              <div class="form-group" style="margin-bottom:12px">
                <label class="form-label" for="admin-report-note">Catatan Admin</label>
                <textarea id="admin-report-note" class="form-textarea" placeholder="Tulis catatan tindak lanjut admin...">${escapeHtml(selected.adminNote || '')}</textarea>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                ${selected.status === 'Baru' ? `
                  <button class="btn btn-secondary" style="flex:1" data-action="admin-update-report" data-id="${escapeHtml(selected.id)}" data-status="Diproses">Proses</button>
                ` : ''}
                ${selected.status !== 'Ditindaklanjuti' ? `
                  <button class="btn btn-primary" style="flex:1" data-action="admin-update-report" data-id="${escapeHtml(selected.id)}" data-status="Ditindaklanjuti">Tindak Lanjut</button>
                ` : ''}
                <button class="btn btn-success" style="flex:1" data-action="admin-update-report" data-id="${escapeHtml(selected.id)}" data-status="Selesai">Tandai Selesai</button>
              </div>
            ` : `
              <div style="padding:10px 12px;background:var(--tt-green-bg);color:var(--tt-green);border-radius:10px;font-size:12.5px;font-weight:700">
                Laporan ini telah berstatus Selesai (CLOSED).
              </div>
            `}
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

function renderAdminAccounts() {
  const sub = state.adminState.accountSubTab;
  return `
    <div class="dashboard-container">
      <div class="surface-card">
        <div class="surface-card-header" style="flex-wrap:wrap">
          <div>
            <h2 class="surface-card-title">Kelola Akun</h2>
            <p style="font-size:12.5px;color:var(--tt-text-muted)">
              Daftar akun Supir &amp; Pengguna (data lokal sampai endpoint daftar akun admin tersedia di backend).
            </p>
          </div>
          <div class="chip-group">
            <button class="choice-chip ${sub === 'drivers' ? 'active' : ''}" data-action="admin-account-subtab" data-value="drivers">Supir (${state.accounts.drivers.length})</button>
            <button class="choice-chip ${sub === 'passengers' ? 'active' : ''}" data-action="admin-account-subtab" data-value="passengers">Pengguna (${state.accounts.passengers.length})</button>
          </div>
        </div>

        ${sub === 'drivers' ? `
          <table class="data-table">
            <thead>
              <tr><th>ID Supir</th><th>Nama</th><th>Armada</th><th>Koridor</th><th>No. Telp</th><th>Status</th></tr>
            </thead>
            <tbody>
              ${state.accounts.drivers.map((d) => `
                <tr>
                  <td><strong>${escapeHtml(d.id)}</strong></td>
                  <td>${escapeHtml(d.name)}</td>
                  <td><span class="tag-pill blue">${escapeHtml(d.fleet)}</span></td>
                  <td>${escapeHtml(d.route)}</td>
                  <td>${escapeHtml(d.phone)}</td>
                  <td><span class="tag-pill green">${escapeHtml(d.status)}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        ` : `
          <table class="data-table">
            <thead>
              <tr><th>ID</th><th>Nama</th><th>Email</th><th>No. Telp</th><th>Status</th></tr>
            </thead>
            <tbody>
              ${state.accounts.passengers.map((u) => `
                <tr>
                  <td><strong>${escapeHtml(u.id)}</strong></td>
                  <td>${escapeHtml(u.name)}</td>
                  <td>${escapeHtml(u.email)}</td>
                  <td>${escapeHtml(u.phone)}</td>
                  <td><span class="tag-pill green">${escapeHtml(u.status)}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `}
      </div>
    </div>
  `;
}
