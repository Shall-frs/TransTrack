import { state, escapeHtml } from './state.js';
import { API_CONFIG } from './api.js';

export function openModal(html) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.innerHTML = `<div class="modal-card">${html}</div>`;
  root.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();
}

export function closeModal() {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.classList.add('hidden');
  root.innerHTML = '';
}

export function showToast(message, type = 'default') {
  // Satukan mekanisme toast agar tidak konflik antara modals.js dan animasi.js
  if (typeof window.showToast === 'function') {
    const mapped = type === 'default' ? 'info' : type;
    window.showToast(message, mapped);
    return;
  }
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = String(message);
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(6px)';
    el.style.transition = 'all 0.2s ease';
    setTimeout(() => el.remove(), 220);
  }, 3000);
}

export function openApiConfigModal() {
  const modeLabel =
    state.apiMode === 'ws-live'
      ? 'WS LIVE (REST + STOMP WebSocket)'
      : state.apiMode === 'live'
      ? 'LIVE API (REST terhubung)'
      : 'DEMO MODE (data lokal / fallback)';

  openModal(`
    <div class="modal-header">
      <div>
        <h2 style="font-size:17px;font-weight:800;color:#0F1B2D">Pengaturan Koneksi Backend</h2>
        <p style="font-size:11.5px;color:#5B6776">Status saat ini: <strong>${modeLabel}</strong></p>
      </div>
      <button class="icon-btn" data-action="close-modal" style="width:32px;height:32px"><i data-lucide="x"></i></button>
    </div>
    <form id="api-config-form" class="modal-body">
      <div class="form-group">
        <label class="form-label" for="api-base-url-input">Base URL Backend (Spring Boot)</label>
        <input id="api-base-url-input" class="form-input" value="${escapeHtml(API_CONFIG.BASE_URL)}" placeholder="http://localhost:8080" required />
      </div>
      <div class="auth-mode-note">
        Endpoint WebSocket STOMP otomatis mengarah ke <strong>${escapeHtml(API_CONFIG.WS_URL)}</strong> (subscribe <code>/topic/armada</code> &amp; <code>/topic/notifikasi</code>).
        Pastikan <code>SecurityConfig.java</code> mengizinkan origin frontend (mis. <code>http://localhost:5500</code>).
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">
        <button type="submit" class="btn btn-primary" style="flex:1">Simpan &amp; Uji Koneksi</button>
        <button type="button" class="btn btn-outline" data-action="clear-local-cache">Reset Cache Lokal</button>
      </div>
    </form>
  `);
}

export function openAuthModal() {
  openModal(`
    <div class="figma-auth-modal">
      <div class="modal-header" style="background:transparent;border-bottom:none;padding-bottom:6px">
        <div style="display:flex;align-items:center;gap:10px">
          <img src="kotak/TTK.png" alt="TransTrack" width="32" height="40" />
          <div>
            <h2 style="font-size:19px;font-weight:800;color:#0056A3">Selamat Datang di TransTrack!</h2>
            <p style="font-size:12px;color:#5B6776">Perjalanan Lebih Mudah, Cukup dalam Satu Aplikasi!</p>
          </div>
        </div>
        <button class="icon-btn" data-action="close-modal" style="width:32px;height:32px"><i data-lucide="x"></i></button>
      </div>
      <div class="modal-body">
        <button class="figma-route-blue" style="text-align:left" data-action="auth-select-role" data-role="passenger">
          <div class="route-left">
            <div class="figma-white-badge" style="width:44px;height:44px"><i data-lucide="user" style="width:20px;height:20px"></i></div>
            <div>
              <div style="font-size:15px;font-weight:800;color:#FFFFFF">Pengguna</div>
              <div style="font-size:12px;color:rgba(255,255,255,0.9)">Cari rute dan pantau angkutan.</div>
            </div>
          </div>
        </button>

        <button class="figma-halte-card" style="text-align:left" data-action="auth-select-role" data-role="driver">
          <div class="route-left">
            <div class="figma-halte-icon" style="width:44px;height:44px"><i data-lucide="bus-front" style="width:20px;height:20px"></i></div>
            <div>
              <div style="font-size:15px;font-weight:800;color:#0F1B2D">Supir</div>
              <div style="font-size:12px;color:#5B6776">Lihat informasi rute dan kirim GPS live.</div>
            </div>
          </div>
        </button>

        <button class="figma-halte-card" style="text-align:left" data-action="auth-select-role" data-role="admin">
          <div class="route-left">
            <div class="figma-halte-icon" style="width:44px;height:44px"><i data-lucide="shield-check" style="width:20px;height:20px"></i></div>
            <div>
              <div style="font-size:15px;font-weight:800;color:#0F1B2D">Admin</div>
              <div style="font-size:12px;color:#5B6776">Kelola data rute, halte, dan layanan.</div>
            </div>
          </div>
        </button>
      </div>
    </div>
  `);
}

export function openAboutModal() {
  openModal(`
    <div class="modal-header">
      <div style="display:flex;align-items:center;gap:12px">
        <img src="kotak/TTK.png" alt="TransTrack" width="34" height="42" />
        <div>
          <h2 style="font-size:18px;font-weight:800;color:#0056A3">TRANSTRACK</h2>
          <p style="font-size:11.5px;color:#5B6776;font-weight:700">NAVIGASI PINTAR, PERJALANAN LANCAR</p>
        </div>
      </div>
      <button class="icon-btn" data-action="close-modal" style="width:32px;height:32px"><i data-lucide="x"></i></button>
    </div>
    <div class="modal-body" style="font-size:13px;line-height:1.6;color:var(--tt-text)">
      <p><strong>TransTrack</strong> hadir untuk menjawab tantangan ketidakpastian dalam penggunaan transportasi umum (bus lokal). Kami menyediakan platform terintegrasi yang menyatukan kebutuhan <strong>Penumpang</strong>, <strong>Admin Armada</strong>, dan <strong>Supir</strong> dalam satu ekosistem yang cerdas.</p>
      <p><strong>Untuk Penumpang:</strong> Rencanakan perjalanan Anda dengan percaya diri. Dapatkan informasi lokasi bus secara real-time, estimasi tingkat kepadatan di dalam bus, dan saran rute tercepat untuk mencapai tujuan Anda.</p>
      <p><strong>Untuk Operator &amp; Supir:</strong> Kelola data trayek dan operasional dengan lebih efisien. Pantau posisi seluruh armada dan respon cepat terhadap laporan pengguna untuk meningkatkan layanan.</p>
      <div style="padding-top:8px;border-top:1px solid var(--tt-border);font-size:11.5px;color:var(--tt-text-muted)">
        Versi Aplikasi: 1.1.0 (Backend-Ready) | Kelompok 4 RPL — 3A Teknik Komputer UPI
      </div>
    </div>
  `);
}

export function openEditProfileModal() {
  const p = state.passengerProfile;
  openModal(`
    <div class="modal-header">
      <h2 style="font-size:18px;font-weight:800">Edit Profil</h2>
      <button class="icon-btn" data-action="close-modal" style="width:32px;height:32px"><i data-lucide="x"></i></button>
    </div>
    <form id="edit-profile-form" class="modal-body">
      <div class="form-group">
        <label class="form-label">Nama Lengkap</label>
        <input id="edit-name" class="form-input" value="${escapeHtml(p.name)}" required />
      </div>
      <div class="form-group">
        <label class="form-label">Email</label>
        <input id="edit-email" type="email" class="form-input" value="${escapeHtml(p.email)}" required />
      </div>
      <div class="form-group">
        <label class="form-label">No. Telp</label>
        <input id="edit-phone" class="form-input" value="${escapeHtml(p.phone)}" required />
      </div>
      <div style="display:flex;gap:8px;margin-top:4px">
        <button type="submit" class="btn btn-primary" style="flex:1">Simpan Perubahan</button>
        <button type="button" class="btn btn-outline" data-action="close-modal">Batal</button>
      </div>
    </form>
  `);
}

export function openAddFleetModal() {
  openModal(`
    <div class="modal-header">
      <h2 style="font-size:18px;font-weight:800">Tambah Armada Baru</h2>
      <button class="icon-btn" data-action="close-modal" style="width:32px;height:32px"><i data-lucide="x"></i></button>
    </div>
    <form id="add-fleet-form" class="modal-body">
      <div class="form-group">
        <label class="form-label">Kode Armada</label>
        <input id="new-fleet-code" class="form-input" placeholder="Contoh: ARM-03 atau TT-08" required />
      </div>
      <div class="form-group">
        <label class="form-label">Plat Nomor</label>
        <input id="new-fleet-plate" class="form-input" placeholder="Contoh: D 7108 KL" required />
      </div>
      <div class="form-group">
        <label class="form-label">Koridor / Trayek</label>
        <select id="new-fleet-corridor" class="form-select">
          ${state.corridors.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.code)} — ${escapeHtml(c.name)}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Nama Supir</label>
        <input id="new-fleet-driver" class="form-input" placeholder="Contoh: Asep Sunandar" required />
      </div>
      <div class="form-group">
        <label class="form-label">Kapasitas Maksimal</label>
        <input id="new-fleet-capacity" type="number" class="form-input" value="40" min="10" max="100" required />
      </div>
      <div style="display:flex;gap:8px">
        <button type="submit" class="btn btn-primary" style="flex:1">Simpan Armada</button>
        <button type="button" class="btn btn-outline" data-action="close-modal">Batal</button>
      </div>
    </form>
  `);
}

export function openAddRouteModal() {
  openModal(`
    <div class="modal-header">
      <h2 style="font-size:18px;font-weight:800">Tambah Trayek Baru</h2>
      <button class="icon-btn" data-action="close-modal" style="width:32px;height:32px"><i data-lucide="x"></i></button>
    </div>
    <form id="add-route-form" class="modal-body">
      <div class="form-group">
        <label class="form-label">Kode Trayek</label>
        <input id="new-route-code" class="form-input" placeholder="Contoh: K7 atau FD-3" required />
      </div>
      <div class="form-group">
        <label class="form-label">Nama Trayek</label>
        <input id="new-route-name" class="form-input" placeholder="Contoh: Cicaheum - Cibeureum" required />
      </div>
      <div class="form-group">
        <label class="form-label">Tarif Umum (Rp)</label>
        <input id="new-route-fare" type="number" class="form-input" value="4900" min="1000" step="100" required />
      </div>
      <div style="display:flex;gap:8px">
        <button type="submit" class="btn btn-primary" style="flex:1">Simpan Trayek</button>
        <button type="button" class="btn btn-outline" data-action="close-modal">Batal</button>
      </div>
    </form>
  `);
}

export function openSecurityModal() {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;

  const locOn = Boolean(state.passengerProfile?.locationEnabled);

  modalRoot.classList.remove('hidden');
  modalRoot.innerHTML = `
    <div class="modal-card tt-security-modal" role="dialog" aria-modal="true" aria-labelledby="sec-modal-title">
      <div class="modal-header">
        <button type="button" class="icon-btn" data-action="close-modal" aria-label="Kembali">
          <i data-lucide="arrow-left"></i>
        </button>
        <h3 id="sec-modal-title" class="modal-title">Keamanan &amp; privasi</h3>
        <span style="width:32px"></span>
      </div>

      <div class="modal-body">
        <p class="tt-security-lead">
          Data diri dan lokasi Anda digunakan untuk proses autentikasi akun, pengelolaan sesi JWT, serta penyediaan layanan informasi transportasi.
        </p>

        <button type="button" class="tt-security-item" data-action="open-change-password">
          <div class="tt-security-text">
            <div class="tt-security-item-title">Kelola kata sandi</div>
            <div class="tt-security-item-desc">Perbarui kata sandi secara berkala untuk menjaga keamanan akun Anda</div>
          </div>
          <i data-lucide="chevron-right"></i>
        </button>

        <div class="tt-security-item tt-security-item--static">
          <div class="tt-security-text">
            <div class="tt-security-item-title">Izin akses lokasi</div>
            <div class="tt-security-item-desc">Diperlukan untuk melacak posisi Anda dan menampilkan rute serta armada real-time</div>
          </div>
          <button
            type="button"
            class="toggle-switch ${locOn ? 'on' : ''}"
            data-action="modal-toggle-location"
            aria-label="Izin akses lokasi"
          ></button>
        </div>
      </div>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons();
}

export function openChangePasswordModal() {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;

  modalRoot.classList.remove('hidden');
  modalRoot.innerHTML = `
    <div class="modal-card tt-security-modal" role="dialog" aria-modal="true" aria-labelledby="pw-modal-title">
      <div class="modal-header">
        <button type="button" class="icon-btn" data-action="open-security-modal" aria-label="Kembali ke Keamanan & privasi">
          <i data-lucide="arrow-left"></i>
        </button>
        <h3 id="pw-modal-title" class="modal-title">Edit Kata Sandi</h3>
        <span style="width:32px"></span>
      </div>

      <form id="change-password-form" class="modal-body" novalidate>
        <div class="form-group">
          <label class="form-label" for="current-pw">Kata Sandi Saat Ini</label>
          <div class="input-box has-toggle">
            <input id="current-pw" class="form-input" type="password" placeholder="Masukkan kata sandi saat ini" required />
            <button type="button" class="toggle-pw-btn" data-action="toggle-password" data-target="current-pw" aria-label="Tampilkan sandi">
              <i data-lucide="eye"></i>
            </button>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="new-password">Kata Sandi Baru</label>
          <div class="input-box has-toggle">
            <input id="new-password" class="form-input" type="password" placeholder="Minimal 6 karakter" required />
            <button type="button" class="toggle-pw-btn" data-action="toggle-password" data-target="new-password" aria-label="Tampilkan sandi">
              <i data-lucide="eye"></i>
            </button>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="confirm-password">Konfirmasi Kata Sandi Baru</label>
          <div class="input-box has-toggle">
            <input id="confirm-password" class="form-input" type="password" placeholder="Ulangi kata sandi baru" required />
            <button type="button" class="toggle-pw-btn" data-action="toggle-password" data-target="confirm-password" aria-label="Tampilkan sandi">
              <i data-lucide="eye"></i>
            </button>
          </div>
        </div>

        <div class="modal-actions" style="display:flex;gap:10px;margin-top:16px">
          <button type="button" class="btn btn-outline" data-action="open-security-modal">Batal</button>
          <button type="submit" class="btn btn-navy">Simpan Sandi</button>
        </div>
      </form>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons();
}
