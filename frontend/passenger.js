import { getAllStops } from './data.js';
import { state, formatRp } from './state.js';

const LINE_COLORS = ['#C62828', '#0F766E', '#F2B01E', '#15803D', '#0056A3'];

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeNum(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function computeEtaClock(etaMin) {
  if (etaMin === null || etaMin === undefined || !Number.isFinite(Number(etaMin))) {
    return '-';
  }
  const target = new Date(Date.now() + Number(etaMin) * 60000);
  const hh = String(target.getHours()).padStart(2, '0');
  const mm = String(target.getMinutes()).padStart(2, '0');
  return `${hh}.${mm}`;
}

function getOccupancyTag(occupancy) {
  if (occupancy === 'Lancar') return '<span class="tag-pill green">Lancar</span>';
  if (occupancy === 'Normal') return '<span class="tag-pill blue">Normal</span>';
  return '<span class="tag-pill amber">Padat</span>';
}

function getReportStatusTag(status) {
  const normalized = String(status || '').toLowerCase();
  if (normalized === 'selesai' || normalized === 'closed') {
    return '<span class="tag-pill green">Selesai</span>';
  }
  if (normalized === 'diproses' || normalized === 'under_review' || normalized === 'ditindaklanjuti') {
    return '<span class="tag-pill blue">Diproses</span>';
  }
  if (normalized === 'ditolak') {
    return '<span class="tag-pill red">Ditolak</span>';
  }
  return '<span class="tag-pill amber">Baru</span>';
}

function buildNearbyCards() {
  const corridors = Array.isArray(state.corridors) ? state.corridors : [];
  const fleet = Array.isArray(state.fleet) ? state.fleet : [];
  const grouped = new Map();

  corridors.forEach((corridor, cIdx) => {
    const stops = Array.isArray(corridor.stops) ? corridor.stops : [];
    const activeBus = fleet.find((b) => b.corridorId === corridor.id && b.status === 'Aktif');
    const color = corridor.color || LINE_COLORS[cIdx % LINE_COLORS.length];

    stops.forEach((stop) => {
      const key = String(stop.name || '').trim().toLowerCase();
      if (!key) return;

      if (!grouped.has(key)) {
        grouped.set(key, {
          id: stop.id,
          corridorId: corridor.id,
          name: stop.name,
          distance: stop.distanceM != null ? `${stop.distanceM} m dari Anda` : `Rute ${corridor.code}`,
          walk: stop.walkMin != null ? `${stop.walkMin} menit jalan` : 'Halte aktif',
          isSaved: state.savedStopIds.includes(stop.id),
          lines: [],
        });
      }

      const entry = grouped.get(key);
      if (!entry.lines.some((ln) => ln.code === corridor.code)) {
        const etaValue = activeBus?.etaMin ?? stop.etaMin;
        entry.lines.push({
          code: corridor.code,
          color,
          route: corridor.name,
          eta: etaValue != null ? `${etaValue} Menit` : '-',
        });
      }
    });
  });

  const list = [...grouped.values()];
  list.sort((a, b) => Number(b.isSaved) - Number(a.isSaved));
  return list.slice(0, 3);
}

export function renderPassengerPanel() {
  if (state.selectedFleetId) return renderFleetDetail();
  if (state.selectedHalteId) return renderHalteDetail();
  if (state.selectedCorridorId) return renderRouteDetail();

  switch (state.tab) {
    case 'routes':
      return renderRoutesTab();
    case 'saved':
      return renderSavedTab();
    case 'report':
      return renderReportTab();
    case 'profile':
      return renderProfileTab();
    case 'home':
    default:
      return renderHomeTab();
  }
}

function renderHomeTab() {
  const nearbyCards = buildNearbyCards();

  return `
    <div class="panel-header" style="background:#FFFFFF">
      <div class="figma-search-box" data-action="go-tab" data-tab="routes" style="cursor:pointer">
        <i data-lucide="search"></i>
        <input type="text" placeholder="Mau kemana hari ini?" readonly style="cursor:pointer" />
      </div>
    </div>

    <div class="panel-body">
      <div class="section-label">
        <span style="font-size:18px;font-weight:800;color:#0F1B2D">Halte Terdekat</span>
        <button class="section-link" data-action="go-tab" data-tab="routes">Cari Rute →</button>
      </div>

      ${nearbyCards.length ? nearbyCards.map((h) => `
        <div class="figma-halte-card" data-action="open-halte" data-id="${escapeHtml(h.id)}" data-corridor="${escapeHtml(h.corridorId)}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
            <div style="display:flex;align-items:center;gap:10px;min-width:0">
              <div class="figma-halte-icon"><i data-lucide="map-pin" style="width:18px;height:18px"></i></div>
              <div style="min-width:0">
                <div style="font-size:15px;font-weight:800;color:#000000">${escapeHtml(h.name)}</div>
                <div style="display:flex;align-items:center;gap:7px;margin-top:3px;flex-wrap:wrap">
                  <span style="font-size:11px;color:#5B6776;font-weight:600">${escapeHtml(h.distance)}</span>
                  <span class="figma-walk-pill">${escapeHtml(h.walk)}</span>
                </div>
              </div>
            </div>
            <div class="figma-chevron-circle"><i data-lucide="chevron-right" style="width:16px;height:16px"></i></div>
          </div>

          <div class="halte-arrivals">
            ${h.lines.map((ln) => `
              <div class="figma-arrival-row">
                <div class="arrival-row-left">
                  <span class="figma-line-pill" style="background:${escapeHtml(ln.color)}">${escapeHtml(ln.code)}</span>
                  <span style="font-weight:600;color:#000000">${escapeHtml(ln.route)}</span>
                </div>
                <span style="font-weight:800;color:#0056A3;white-space:nowrap">${escapeHtml(ln.eta)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `).join('') : `
        <div style="padding:20px;border:1px dashed #DCEAFB;border-radius:12px;text-align:center;color:#5B6776;font-size:13px">
          Belum ada data halte tersedia.
        </div>
      `}
    </div>
  `;
}

function renderRoutesTab() {
  const corridors = Array.isArray(state.corridors) ? state.corridors : [];
  const allStops = getAllStops(corridors);
  const stopNames = [...new Set(['Lokasi Anda (Cibiru, Bandung)', ...allStops.map((s) => s.name)])];

  let ranked = corridors.map((c, idx) => {
    const activeBus = state.fleet.find((b) => b.corridorId === c.id && b.status === 'Aktif');
    return {
      corridor: c,
      etaMin: activeBus?.etaMin != null ? safeNum(activeBus.etaMin) : 6 + idx * 2,
      walkM: idx === 0 ? 120 : 250 + idx * 40,
      walkMin: idx === 0 ? 2 : 3 + idx,
      live: Boolean(activeBus),
    };
  });

  if (state.plannerFilter === 'fastest') {
    ranked.sort((a, b) => a.etaMin - b.etaMin);
  } else if (state.plannerFilter === 'least-walk') {
    ranked.sort((a, b) => a.walkM - b.walkM);
  } else if (state.plannerFilter === 'cheapest') {
    ranked.sort((a, b) => safeNum(a.corridor.fare) - safeNum(b.corridor.fare));
  }

  return `
    <div class="panel-header" style="background:#FFFFFF">
      <div class="figma-input-lokasi">
        <div class="lokasi-rail">
          <span class="lokasi-dot-origin"></span>
          <span class="lokasi-rail-line"></span>
          <span class="lokasi-pin-dest"><i data-lucide="map-pin"></i></span>
        </div>

        <div class="lokasi-fields">
          <div class="lokasi-row">
            <label for="planner-origin">Titik berangkat</label>
            <select id="planner-origin" data-change="planner-origin">
              ${stopNames.map((n) => `<option value="${escapeHtml(n)}" ${state.plannerOrigin === n ? 'selected' : ''}>${escapeHtml(n)}</option>`).join('')}
            </select>
          </div>
          <div class="lokasi-row">
            <label for="planner-dest">Tujuan</label>
            <select id="planner-dest" data-change="planner-dest">
              ${stopNames.filter((n) => n !== 'Lokasi Anda (Cibiru, Bandung)').map((n) => `<option value="${escapeHtml(n)}" ${state.plannerDest === n ? 'selected' : ''}>${escapeHtml(n)}</option>`).join('')}
            </select>
          </div>
        </div>

        <button class="figma-swap-btn" data-action="swap-planner" title="Tukar asal & tujuan">
          <i data-lucide="arrow-up-down"></i>
        </button>
      </div>
    </div>

    <div class="panel-body">
      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
          <h2 style="font-size:18px;font-weight:800;color:#0F1B2D">Pilihan Rute</h2>
          <div style="display:flex;gap:5px">
            <button class="choice-chip ${state.plannerFilter === 'fastest' ? 'active' : ''}" style="padding:4px 10px;font-size:11px;background:${state.plannerFilter === 'fastest' ? '#0056A3' : '#F3F8FF'};color:${state.plannerFilter === 'fastest' ? '#FFFFFF' : '#0056A3'};border-color:#DCEAFB" data-action="set-planner-filter" data-value="fastest">Tercepat</button>
            <button class="choice-chip ${state.plannerFilter === 'cheapest' ? 'active' : ''}" style="padding:4px 10px;font-size:11px;background:${state.plannerFilter === 'cheapest' ? '#0056A3' : '#F3F8FF'};color:${state.plannerFilter === 'cheapest' ? '#FFFFFF' : '#0056A3'};border-color:#DCEAFB" data-action="set-planner-filter" data-value="cheapest">Termurah</button>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:6px;font-size:11.5px;color:#5B6776;margin-top:4px;font-weight:600">
          <i data-lucide="check-circle-2" style="width:13px;height:13px"></i>
          <span>Rekomendasi • ke ${escapeHtml(state.plannerDest)}</span>
        </div>
      </div>

      ${ranked.length ? ranked.map((item) => `
        <div class="figma-route-blue" data-action="open-corridor" data-id="${escapeHtml(item.corridor.id)}">
          <div class="figma-route-top">
            <div class="route-left">
              <div class="figma-white-badge">${escapeHtml(item.corridor.code)}</div>
              <div>
                <div style="font-size:15px;font-weight:800;color:#FFFFFF;line-height:1.25">${escapeHtml(item.corridor.name)}</div>
                <div style="font-size:11.5px;color:rgba(255,255,255,0.88);margin-top:2px">
                  ${escapeHtml(item.corridor.direction || '')} • ${formatRp(item.corridor.fare)}
                </div>
              </div>
            </div>
            <div class="eta-block">
              <div style="font-size:15px;font-weight:800;color:#FFFFFF">${item.etaMin} Menit</div>
              <div class="figma-live-indicator">${item.live ? 'Terlacak langsung' : 'Perkiraan'}</div>
            </div>
          </div>

          <div class="figma-route-expand">
            <div class="figma-route-expand-inner">
              <div class="figma-route-divider"></div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                <div style="display:flex;flex-direction:column;gap:3px;font-size:11px;color:#FFFFFF">
                  <span style="display:inline-flex;align-items:center;gap:5px;font-weight:600">
                    <i data-lucide="footprints" style="width:13px;height:13px"></i> ${item.walkM} m • ${item.walkMin} Menit jalan
                  </span>
                  <span style="opacity:0.9">Tarif mulai dari ${formatRp(item.corridor.fare)}</span>
                </div>
                <span class="figma-lihat-btn">Lihat Lengkap <i data-lucide="arrow-up-right" style="width:14px;height:14px"></i></span>
              </div>
            </div>
          </div>
        </div>
      `).join('') : `
        <p style="text-align:center;color:var(--tt-text-muted);padding:24px 0">Belum ada rute tersedia.</p>
      `}
    </div>
  `;
}

function renderRouteDetail() {
  const corridor = state.corridors.find((c) => c.id === state.selectedCorridorId);
  if (!corridor) return renderRoutesTab();

  const stops = Array.isArray(corridor.stops) ? corridor.stops : [];
  const isSaved = state.savedRouteIds.includes(corridor.id);
  const activeBuses = state.fleet.filter((b) => b.corridorId === corridor.id && b.status === 'Aktif');
  const nearestBus = activeBuses[0];
  const firstStop = stops[0]?.name || 'Titik awal';
  const lastStop = stops[stops.length - 1]?.name || 'Tujuan akhir';

  return `
    <div class="panel-header" style="background:#FFFFFF">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px">
        <button class="back-btn" style="margin-bottom:0;background:#EBF5FE;padding:6px 10px" data-action="close-detail"><i data-lucide="arrow-left"></i> Kembali</button>
        <button class="btn btn-sm ${isSaved ? 'btn-primary' : 'btn-secondary'}" data-action="toggle-save-route" data-id="${escapeHtml(corridor.id)}">
          <i data-lucide="bookmark"></i> ${isSaved ? 'Tersimpan' : 'Simpan'}
        </button>
      </div>

      <div class="figma-route-blue" style="cursor:default">
        <div class="figma-route-top">
          <div>
            <div style="font-size:17px;font-weight:800;color:#FFFFFF">Route - ${escapeHtml(corridor.code)}</div>
            <div style="font-size:12px;color:rgba(255,255,255,0.9);margin-top:3px">↳ Operasional: ${escapeHtml(corridor.hours || '-')} • ${formatRp(corridor.fare)}</div>
            <div style="font-size:11.5px;color:#DCEAFB;margin-top:2px;font-weight:600">${escapeHtml(corridor.name)}</div>
          </div>
          <div class="figma-white-badge" style="width:42px;height:42px;font-size:16px">${escapeHtml(corridor.code)}</div>
        </div>
      </div>
    </div>

    <div class="panel-body">
      <div class="figma-input-lokasi" style="padding:8px 12px">
        <div class="lokasi-rail">
          <span class="lokasi-dot-origin"></span>
          <span class="lokasi-rail-line"></span>
          <span class="lokasi-pin-dest"><i data-lucide="map-pin"></i></span>
        </div>
        <div class="lokasi-fields">
          <div class="lokasi-row" style="padding-right:8px">
            <label>Titik berangkat</label>
            <div style="font-size:13px;font-weight:700;color:#0056A3">${escapeHtml(firstStop)}</div>
          </div>
          <div class="lokasi-row" style="padding-right:8px">
            <label>Tujuan</label>
            <div style="font-size:13px;font-weight:700;color:#0056A3">${escapeHtml(lastStop)}</div>
          </div>
        </div>
      </div>

      <div class="figma-stops-box">
        <div class="section-label" style="margin-bottom:10px;padding:0 4px">
          <span style="color:#003B5C">Urutan Halte (${stops.length} Halte)</span>
          <span style="font-size:11px;color:#5B6776">Ketuk halte untuk detail</span>
        </div>

        <div class="timeline-list">
          ${stops.length ? stops.map((stop, idx) => {
            const isExpanded = state.expandedStopId === stop.id;
            const kmText = stop.kmFromStart != null ? `${safeNum(stop.kmFromStart).toFixed(1)} km` : '-';
            const etaClock = computeEtaClock(stop.etaMin ?? (idx + 1) * 3);
            return `
              <div class="timeline-item ${isExpanded ? 'active' : ''}" data-action="expand-stop" data-id="${escapeHtml(stop.id)}">
                <div class="timeline-node" style="border-color:#0056A3;${isExpanded ? 'background:#0056A3' : ''}"></div>
                <div class="timeline-card" style="${isExpanded ? 'background:#FFFFFF;border-color:#0056A3' : ''}">
                  <div class="timeline-stop-name" style="color:#003B5C">
                    <span>${escapeHtml(stop.name)}</span>
                    <span style="font-size:11px;font-weight:700;color:#5B6776">${escapeHtml(stop.code || `H${idx + 1}`)}</span>
                  </div>
                  ${isExpanded ? `
                    <div class="timeline-expand">
                      <div style="font-size:11.5px;color:#5B6776;font-weight:600">
                        Halte ${idx + 1} dari ${stops.length} di Route ${escapeHtml(corridor.code)}
                      </div>
                      <div class="mini-stats-grid">
                        <div class="mini-stat">
                          <div class="mini-stat-label">Estimasi Tiba</div>
                          <div class="mini-stat-val">${etaClock}</div>
                        </div>
                        <div class="mini-stat">
                          <div class="mini-stat-label">Dari Berangkat</div>
                          <div class="mini-stat-val">${kmText}</div>
                        </div>
                        <div class="mini-stat">
                          <div class="mini-stat-label">Armada Terdekat</div>
                          <div class="mini-stat-val">${nearestBus ? `${escapeHtml(nearestBus.badge)} - ${nearestBus.etaMin ?? '-'} mnt` : '-'}</div>
                        </div>
                      </div>
                      <button class="btn btn-primary btn-sm btn-block" data-action="open-halte" data-id="${escapeHtml(stop.id)}" data-corridor="${escapeHtml(corridor.id)}">
                        Lihat Detail <i data-lucide="chevron-right"></i>
                      </button>
                    </div>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('') : '<p style="text-align:center;color:#5B6776;font-size:12.5px;padding:12px">Belum ada halte pada rute ini.</p>'}
        </div>
      </div>
    </div>
  `;
}

function renderHalteDetail() {
  const allStops = getAllStops(state.corridors || []);
  const stop = allStops.find((s) => s.id === state.selectedHalteId);
  if (!stop) return renderHomeTab();

  const isSaved = state.savedStopIds.includes(stop.id);
  const buses = state.fleet.filter((b) => b.corridorId === stop.corridorId && b.status === 'Aktif');
  const stopEtaClock = computeEtaClock(stop.etaMin ?? buses[0]?.etaMin);
  const distanceText = stop.kmFromStart != null
    ? `${safeNum(stop.kmFromStart).toFixed(1)} km dari titik berangkat`
    : 'Jarak dari titik berangkat belum tersedia';

  return `
    <div class="panel-header" style="background:#FFFFFF">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
        <button class="back-btn" style="margin-bottom:0;background:#EBF5FE;padding:6px 10px" data-action="close-halte"><i data-lucide="arrow-left"></i></button>
        <h1 class="panel-title" style="font-size:18px;color:#0F1B2D">Detail Halte</h1>
      </div>

      <div class="figma-route-blue" style="cursor:default">
        <div class="figma-route-top">
          <div class="route-left">
            <div class="figma-white-badge" style="width:45px;height:45px;font-size:18px">${escapeHtml(stop.code || 'H')}</div>
            <div>
              <div style="font-size:16px;font-weight:800;color:#FFFFFF">${escapeHtml(stop.name)}</div>
              <div style="font-size:11.5px;color:rgba(255,255,255,0.9);margin-top:2px">Halte ke ${stop.stopOrder ?? '-'} dari ${stop.totalStops ?? '-'} di Rute ${escapeHtml(stop.corridorCode || '-')}</div>
            </div>
          </div>
          <div class="eta-block">
            <div style="font-size:16px;font-weight:800;color:#FFFFFF">${stopEtaClock}</div>
            <div style="font-size:10.5px;color:rgba(255,255,255,0.88)">Estimasi Tiba</div>
          </div>
        </div>
        <div class="figma-route-divider"></div>
        <div style="font-size:11.5px;color:#FFFFFF;font-weight:600">${escapeHtml(distanceText)}</div>
      </div>
    </div>

    <div class="panel-body">
      <div class="section-label">
        <span>Anda menuju halte ini</span>
        <span style="font-size:11px;color:#5B6776">Ketuk armada yang akan kamu naiki</span>
      </div>

      ${buses.length ? buses.map((bus, idx) => `
        <div class="figma-halte-card" data-action="open-fleet" data-id="${escapeHtml(bus.id)}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
            <div style="display:flex;align-items:center;gap:10px">
              <span class="figma-line-pill" style="height:34px;min-width:42px;font-size:13px;background:${idx === 0 ? '#C62828' : '#F2B01E'}">${escapeHtml(bus.badge)}</span>
              <div>
                <div style="font-size:13.5px;font-weight:800;color:#0F1B2D">${escapeHtml(bus.routeName)}</div>
                <div style="display:flex;align-items:center;gap:6px;margin-top:3px">
                  <span class="tag-pill ${(bus.punctuality || 'Tepat Waktu') === 'Tepat Waktu' ? 'green' : 'amber'}">${escapeHtml(bus.punctuality || 'Tepat Waktu')}</span>
                  ${idx === 0 ? '<span class="tag-pill blue">Terdekat</span>' : ''}
                </div>
              </div>
            </div>
            <div style="text-align:right">
              <div style="font-size:15px;font-weight:800;color:#0056A3">${bus.etaMin ?? '-'} mnt</div>
              <div style="font-size:11px;color:#5B6776">${computeEtaClock(bus.etaMin)}</div>
            </div>
          </div>
        </div>
      `).join('') : `
        <div style="padding:18px;border:1px dashed #DCEAFB;border-radius:10px;text-align:center;font-size:12.5px;color:#5B6776">
          Belum ada armada aktif di rute ini.
        </div>
      `}

      <div style="display:flex;flex-direction:column;gap:8px;margin-top:6px">
        ${buses[0] ? `
          <button class="btn btn-primary btn-block" data-action="open-fleet" data-id="${escapeHtml(buses[0].id)}">
            Lihat detail armada terpilih <i data-lucide="chevron-right"></i>
          </button>
        ` : ''}
        <button class="btn btn-block" style="background:#FFFFFF;border:1.5px solid #0F1B2D;color:#0F1B2D" data-action="toggle-save-stop" data-id="${escapeHtml(stop.id)}">
          <i data-lucide="bookmark"></i> ${isSaved ? 'Halte Tersimpan' : 'Simpan Halte'}
        </button>
        <button style="font-size:12px;color:#1F2937;font-weight:600;padding:6px;text-align:center" data-action="go-report-with" data-corridor="${escapeHtml(stop.corridorId)}">
          Ada kendala? <span style="color:#0056A3;text-decoration:underline">Lapor masalah</span>
        </button>
      </div>
    </div>
  `;
}

function renderFleetDetail() {
  const bus = state.fleet.find((b) => b.id === state.selectedFleetId);
  if (!bus) return renderHomeTab();
  const corridor = state.corridors.find((c) => c.id === bus.corridorId);
  const etaClock = computeEtaClock(bus.etaMin);
  const distanceLabel = bus.distanceKm != null
    ? `${safeNum(bus.distanceKm).toFixed(1).replace('.', ',')} km`
    : '-';
  const facilities = Array.isArray(bus.facilities) && bus.facilities.length
    ? bus.facilities
    : ['Kursi Prioritas'];

  return `
    <div class="panel-header" style="background:#FFFFFF">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
        <button class="back-btn" style="margin-bottom:0;background:#EBF5FE;padding:6px 10px" data-action="close-fleet"><i data-lucide="arrow-left"></i></button>
        <h1 class="panel-title" style="font-size:18px;color:#0F1B2D">Detail Armada</h1>
      </div>

      <div class="figma-route-blue" style="cursor:default">
        <div class="figma-route-top">
          <div class="route-left">
            <div class="figma-white-badge" style="width:45px;height:45px;font-size:18px">${escapeHtml(bus.badge)}</div>
            <div>
              <div style="font-size:16px;font-weight:800;color:#FFFFFF">${escapeHtml(bus.routeName)}</div>
              <div style="font-size:11.5px;color:rgba(255,255,255,0.9);margin-top:2px">↳ ${escapeHtml(corridor ? corridor.direction : '')}</div>
            </div>
          </div>
          <div class="eta-block">
            <div style="font-size:16px;font-weight:800;color:#FFFFFF">${bus.etaMin ?? '-'} Menit</div>
            <div class="figma-live-indicator">${bus.status === 'Aktif' ? 'Terlacak langsung' : escapeHtml(bus.status || 'Nonaktif')}</div>
          </div>
        </div>
        <div class="figma-route-divider"></div>
        <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700;color:#FFFFFF">
          <span>${escapeHtml(bus.busType || 'Bus TransTrack')}</span>
          <span>Plat ${escapeHtml(bus.plate || '-')}</span>
        </div>
      </div>
    </div>

    <div class="panel-body">
      <div style="background:#F3F8FF;border:1px solid #E9EDF2;border-radius:12px;padding:18px 14px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:center">
        <div>
          <div style="font-size:17px;font-weight:800;color:#0056A3">${etaClock}</div>
          <div style="font-size:11px;color:#5B6776;margin-top:2px">Estimasi tiba</div>
        </div>
        <div>
          <div style="font-size:17px;font-weight:800;color:#0056A3">${formatRp(corridor ? corridor.fare : 0)}</div>
          <div style="font-size:11px;color:#5B6776;margin-top:2px">Tarif</div>
        </div>
        <div>
          <div style="font-size:17px;font-weight:800;color:#0056A3">${distanceLabel}</div>
          <div style="font-size:11px;color:#5B6776;margin-top:2px">Jarak</div>
        </div>
      </div>

      ${bus.occupancy ? `
        <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:#FFFFFF;border:1px solid #E9EDF2;border-radius:10px">
          <span style="font-size:13px;font-weight:700;color:#0F1B2D">Kepadatan armada</span>
          ${getOccupancyTag(bus.occupancy)}
        </div>
      ` : ''}

      <div>
        <div style="font-size:13.5px;font-weight:800;color:#0F1B2D;margin-bottom:8px">Fasilitas</div>
        <div class="chip-group">
          ${facilities.map((fac) => `
            <span style="padding:5px 12px;border-radius:8px;background:#F8FAFC;border:1px solid #E9EDF2;font-size:12px;font-weight:600;color:#0F1B2D">${escapeHtml(fac)}</span>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderSavedTab() {
  const savedRoutes = state.corridors.filter((c) => state.savedRouteIds.includes(c.id));
  const savedStops = getAllStops(state.corridors || []).filter((s) => state.savedStopIds.includes(s.id));

  return `
    <div class="panel-header" style="background:#FFFFFF">
      <h1 class="panel-title">Tersimpan</h1>
      <div class="chip-group" style="margin-top:12px">
        <button class="choice-chip ${state.savedSubTab === 'routes' ? 'active' : ''}" data-action="set-saved-subtab" data-value="routes">Rute</button>
        <button class="choice-chip ${state.savedSubTab === 'stops' ? 'active' : ''}" data-action="set-saved-subtab" data-value="stops">Halte</button>
      </div>
    </div>

    <div class="panel-body">
      ${state.savedSubTab === 'routes' ? (
        savedRoutes.length ? savedRoutes.map((c) => {
          const activeBus = state.fleet.find((b) => b.corridorId === c.id && b.status === 'Aktif');
          const subLabel = activeBus?.etaMin != null
            ? `Rute favorit • ${activeBus.etaMin} Menit`
            : `Rute favorit • ${c.hours || 'Jadwal aktif'}`;
          return `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;background:#F3F8FF;border:1px solid #E9EDF2;border-radius:10px;cursor:pointer" data-action="open-corridor" data-id="${escapeHtml(c.id)}">
              <div style="display:flex;align-items:center;gap:10px;min-width:0">
                <i data-lucide="star" style="width:16px;height:16px;color:#F2B01E;fill:#F2B01E;flex-shrink:0"></i>
                <div style="min-width:0">
                  <div style="font-size:13.5px;font-weight:800;color:#0F1B2D">${escapeHtml(c.name)}</div>
                  <div style="font-size:11.5px;color:#5B6776">${escapeHtml(subLabel)}</div>
                </div>
              </div>
              <button class="icon-btn" data-action="toggle-save-route" data-id="${escapeHtml(c.id)}" style="width:30px;height:30px;color:#BF514C;background:#FFFFFF">
                <i data-lucide="trash-2"></i>
              </button>
            </div>
          `;
        }).join('') : '<p style="text-align:center;color:var(--tt-text-muted);padding:24px 0">Belum ada rute tersimpan.</p>'
      ) : (
        savedStops.length ? savedStops.map((s) => `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;background:#F3F8FF;border:1px solid #E9EDF2;border-radius:10px;cursor:pointer" data-action="open-halte" data-id="${escapeHtml(s.id)}" data-corridor="${escapeHtml(s.corridorId)}">
            <div style="display:flex;align-items:center;gap:10px;min-width:0">
              <i data-lucide="star" style="width:16px;height:16px;color:#F2B01E;fill:#F2B01E;flex-shrink:0"></i>
              <div style="min-width:0">
                <div style="font-size:13.5px;font-weight:800;color:#0F1B2D">${escapeHtml(s.name)}</div>
                <div style="font-size:11.5px;color:#5B6776">Halte favorit • Rute ${escapeHtml(s.corridorCode)}</div>
              </div>
            </div>
            <button class="icon-btn" data-action="toggle-save-stop" data-id="${escapeHtml(s.id)}" style="width:30px;height:30px;color:#BF514C;background:#FFFFFF">
              <i data-lucide="trash-2"></i>
            </button>
          </div>
        `).join('') : '<p style="text-align:center;color:var(--tt-text-muted);padding:24px 0">Belum ada halte tersimpan.</p>'
      )}
    </div>
  `;
}

function renderReportTab() {
  const types = ['Armada Telat', 'Penuh Sesak', 'Rute Salah', 'Lainnya'];
  const myReports = state.reports.filter((r) => String(r.reporterRole || '').toLowerCase() === 'pengguna');

  return `
    <div class="panel-header" style="background:#FFFFFF">
      <div style="display:flex;align-items:center;gap:10px">
        <button class="back-btn" style="margin-bottom:0;background:#EBF5FE;padding:6px 10px" data-action="go-tab" data-tab="home"><i data-lucide="arrow-left"></i></button>
        <h1 class="panel-title">${state.reportSubTab === 'form' ? 'Lapor Masalah' : 'Riwayat Laporan'}</h1>
      </div>
    </div>

    <div class="panel-body">
      ${state.reportSubTab === 'form' ? `
        <form id="passenger-report-form" style="display:flex;flex-direction:column;gap:14px">
          <div class="form-group">
            <label class="form-label">Jenis Laporan</label>
            <div class="chip-group">
              ${types.map((t) => `
                <button type="button" class="choice-chip ${state.reportType === t ? 'active' : ''}" data-action="set-report-type" data-value="${escapeHtml(t)}">${escapeHtml(t)}</button>
              `).join('')}
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="report-fleet">Armada</label>
            <select id="report-fleet" class="form-select" style="background:#F3F8FF;border-color:#E5E7EB" required>
              ${state.fleet.length ? state.fleet.map((f) => `
                <option value="${escapeHtml(f.code)}" data-fleet-id="${escapeHtml(f.id ?? '')}">${escapeHtml(f.badge)} - ${escapeHtml(f.routeName)}</option>
              `).join('') : '<option value="">Tidak ada armada tersedia</option>'}
            </select>
          </div>

          <div class="form-group">
            <label class="form-label" for="report-desc">Deskripsi</label>
            <textarea id="report-desc" class="form-textarea" style="background:#F3F8FF;border-color:#E5E7EB" placeholder="Ceritakan kendala yang kamu alami..." required></textarea>
          </div>

          <button type="submit" class="btn btn-primary btn-block">Kirim Laporan</button>
          <button type="button" class="btn btn-block" style="background:#FFFFFF;color:#0F1B2D;font-weight:700" data-action="set-report-subtab" data-value="history">
            Lihat riwayat laporan
          </button>
        </form>
      ` : `
        <div style="display:flex;flex-direction:column;gap:10px">
          ${myReports.length ? myReports.map((r) => `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;background:#F3F8FF;border:1px solid #E5E7EB;border-radius:10px">
              <div style="font-size:13px;font-weight:700;color:#0F1B2D">${escapeHtml(r.type)} - ${escapeHtml(r.routeLabel)}</div>
              ${getReportStatusTag(r.status)}
            </div>
          `).join('') : `
            <p style="text-align:center;color:var(--tt-text-muted);padding:18px 0;font-size:13px">Belum ada riwayat laporan.</p>
          `}
          <button class="btn btn-primary btn-block" style="margin-top:6px" data-action="set-report-subtab" data-value="form">
            + Buat Laporan Baru
          </button>
        </div>
      `}
    </div>
  `;
}

function renderProfileTab() {
  const p = state.passengerProfile;
  return `
    <div class="panel-header" style="background:#FFFFFF">
      <h1 class="panel-title">Akun</h1>
      <p class="panel-subtitle">Teman Perjalananmu di Bandung</p>
    </div>

    <div class="panel-body">
      <div style="background:#F3F8FF;border:1px solid #E9EDF2;border-radius:10px;padding:16px">
        <div style="display:flex;align-items:center;gap:12px">
          <div class="avatar-circle" style="width:44px;height:44px;font-size:16px;background:#0056A3;color:#FFFFFF">${escapeHtml(p.initials)}</div>
          <div style="flex:1;min-width:0">
            <div style="font-size:15px;font-weight:800;color:#0F1B2D">${escapeHtml(p.name)}</div>
            <div style="font-size:11.5px;color:#1F2937">${escapeHtml(p.email)}</div>
          </div>
        </div>
        <div style="height:1px;background:#E5E7EB;margin:12px 0 10px"></div>
        <button style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;color:#0F1B2D" data-action="open-edit-profile">
          <i data-lucide="pencil" style="width:13px;height:13px;color:#0056A3"></i> Edit profil
        </button>
      </div>

      <div class="section-label"><span>Pengaturan akun</span></div>
      <div style="border:1px solid #E9EDF2;border-radius:10px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;background:#F8FAFC">
        <div style="display:flex;align-items:center;gap:12px">
          <div style="width:34px;height:34px;border-radius:10px;background:#EBF5FE;color:#0056A3;display:grid;place-items:center">
            <i data-lucide="shield" style="width:16px;height:16px"></i>
          </div>
          <div>
            <div style="font-size:13px;font-weight:700;color:#0F1B2D">Keamanan & privasi</div>
            <div style="font-size:11px;color:#5B6776">Kelola kata sandi dan izin lokasi</div>
          </div>
        </div>
        <button type="button" class="settings-row-btn" data-action="open-security-modal" aria-label="Buka keamanan dan privasi">
          <i data-lucide="chevron-right" class="settings-chevron"></i>
        </button>
      </div>

      <div class="section-label"><span>Perjalanan & notifikasi</span></div>
      <div style="border:1px solid #E9EDF2;border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:12px;background:#FFFFFF">
        <div style="display:flex;align-items:center;gap:12px">
          <div style="width:34px;height:34px;border-radius:10px;background:#EBF5FE;color:#0056A3;display:grid;place-items:center">
            <i data-lucide="sliders-horizontal" style="width:16px;height:16px"></i>
          </div>
          <div>
            <div style="font-size:13px;font-weight:700;color:#0F1B2D">Preferensi perjalanan</div>
            <div style="font-size:11px;color:#5B6776">${escapeHtml(p.preference)}</div>
          </div>
        </div>
        <div style="height:1px;background:#E5E7EB"></div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
          <div style="display:flex;align-items:center;gap:12px">
            <div style="width:34px;height:34px;border-radius:10px;background:#EBF5FE;color:#0056A3;display:grid;place-items:center">
              <i data-lucide="bell" style="width:16px;height:16px"></i>
            </div>
            <div>
              <div style="font-size:13px;font-weight:700;color:#0F1B2D">Notifikasi perjalanan</div>
              <div style="font-size:11px;color:#5B6776">Pengingat tiba dan pembaruan rute aktif</div>
            </div>
          </div>
          <button class="toggle-switch ${p.notificationsEnabled ? 'on' : ''}" data-action="toggle-passenger-notif" aria-label="Toggle Notifikasi"></button>
        </div>
      </div>

      <div class="section-label"><span>Informasi</span></div>
      <button style="border:1px solid #E9EDF2;border-radius:10px;padding:11px 14px;display:flex;align-items:center;justify-content:space-between;background:#FFFFFF;width:100%" data-action="open-about">
        <span style="display:flex;align-items:center;gap:12px">
          <span style="width:34px;height:34px;border-radius:10px;background:#EBF5FE;color:#0056A3;display:grid;place-items:center">
            <i data-lucide="info" style="width:16px;height:16px"></i>
          </span>
          <span style="font-size:13px;font-weight:700;color:#0F1B2D">Tentang TransTrack</span>
        </span>
        <i data-lucide="chevron-right" style="width:16px;height:16px;color:#0056A3"></i>
      </button>

      <button class="btn btn-danger btn-block" data-action="logout">
        <i data-lucide="log-out"></i> Keluar Akun
      </button>
    </div>
  `;
}