import { state } from './state.js';

function renderBrandPanel(title = 'TransTrack', desc = 'Pantau armada real-time, rencanakan rute, dan kelola perjalanan dalam satu ekosistem.') {
  return `
    <aside class="desktop-brand-panel">
      <div class="brand-panel-content">
        <img src="./kotak/TTK.png" alt="TransTrack" class="panel-logo" width="96" height="112" />
        <h2 class="panel-title">${title}</h2>
        <div class="panel-tagline">NAVIGASI PINTAR • PERJALANAN LANCAR</div>
        <p class="panel-desc">${desc}</p>
      </div>
    </aside>
  `;
}

function renderPasswordInput(id, placeholder) {
  return `
    <div class="input-box has-toggle">
      <input id="${id}" class="form-input" type="password" value="" placeholder="${placeholder}" />
      <button type="button" class="toggle-pw-btn" data-action="toggle-password" data-target="${id}" aria-label="Tampilkan kata sandi">
        <i data-lucide="eye"></i>
      </button>
    </div>
  `;
}

export function renderAuthScreen() {
  const step = state.authStep || 'start';
  const picked = state.authRole || 'passenger';

  let bodyHtml = '';

  if (step === 'start') {
    bodyHtml = `
      <div id="onboarding-screen" class="page-layout">
        <div class="onboarding-top">
          <div class="onboarding-top-inner">
            <img src="./kotak/TTK.png" alt="TransTrack" class="hero-image" />
            <div class="text-group">
              <h1 class="hero-title">Perjalanan Lebih Mudah, Cukup dalam Satu Aplikasi!</h1>
              <p class="hero-desc">Cari rute, cek kepadatan bus, dan pantau armada Bandung secara real-time.</p>
            </div>
          </div>
        </div>
        <div class="onboarding-bottom">
          <div class="onboarding-actions">
            <h2 class="desktop-action-title">Mulai Perjalananmu</h2>
            <p class="desktop-action-desc">Pilih peran atau masuk ke akun TransTrack.</p>
            <button type="button" class="btn btn-primary" data-action="auth-go-step" data-step="choose-role">Masuk / Pilih Peran</button>
            <button type="button" class="btn btn-outline" data-action="auth-go-step" data-step="register">Daftar Akun Baru</button>
            <button type="button" class="btn btn-outline" data-action="auth-enter-role" data-role="passenger">Masuk Cepat (Demo Pengguna)</button>
          </div>
        </div>
      </div>
    `;
  } else if (step === 'choose-role') {
    bodyHtml = `
      <div class="page-layout">
        ${renderBrandPanel('Pilih Peran', 'Masuk sesuai kebutuhan: Penumpang, Supir armada, atau Admin operator.')}
        <section class="login-area role-area">
          <div class="login-wrapper role-wrapper">
            <div class="top-nav-bar">
              <button type="button" class="btn-back-page" data-action="auth-go-step" data-step="start">← Kembali</button>
            </div>
            <div class="login-header">
              <h1 class="login-title">Selamat Datang di TransTrack!</h1>
              <p class="login-subtitle">Pilih peran untuk melanjutkan ke halaman masuk.</p>
            </div>
            <div class="onboarding-actions" style="max-width:none;gap:12px">
              <button type="button" class="btn btn-navy" data-action="auth-select-role" data-role="passenger">Pengguna — Cari rute &amp; pantau bus</button>
              <button type="button" class="btn btn-primary" style="border:1px solid #d5dde3" data-action="auth-select-role" data-role="driver">Supir — Kelola perjalanan &amp; GPS</button>
              <button type="button" class="btn btn-primary" style="border:1px solid #d5dde3" data-action="auth-select-role" data-role="admin">Admin — Armada, rute &amp; laporan</button>
            </div>
          </div>
        </section>
      </div>
    `;
  } else if (step === 'login') {
    const meta = {
      passenger: { title: 'Masuk Pengguna', label: 'Email / No. Telp', ph: 'nama@gmail.com', def: state.backendReachable ? '' : 'putrinurfatimah@gmail.com' },
      driver: { title: 'Masuk Supir', label: 'Email / No. Telp Supir', ph: 'asep.sunandar@driver.transtrack.id atau SPR-014', def: state.backendReachable ? '' : 'SPR-014' },
      admin: { title: 'Masuk Admin', label: 'Email Admin', ph: 'admin@transtrack.id', def: state.backendReachable ? '' : 'admin@transtrack.id' },
    }[picked];

    bodyHtml = `
      <div class="page-layout">
        ${renderBrandPanel(meta.title, 'Gunakan akunmu untuk mengakses dashboard TransTrack.')}
        <section class="login-area">
          <div class="login-wrapper">
            <div>
              <div class="top-nav-bar">
                <button type="button" class="btn-back-page" data-action="auth-go-step" data-step="choose-role">← Ganti Peran</button>
              </div>
              <div class="login-header">
                <h1 class="login-title">${meta.title}</h1>
                <p class="login-subtitle">Masukkan kredensial untuk masuk ke workspace.</p>
              </div>
              <form id="auth-login-form" class="login-form" novalidate>
                <div class="form-group">
                  <label class="form-label" for="auth-identifier">${meta.label}</label>
                  <div class="input-box">
                    <input id="auth-identifier" class="form-input" type="text" value="${meta.def}" placeholder="${meta.ph}" />
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label" for="auth-password">Kata Sandi</label>
                  ${renderPasswordInput('auth-password', 'Minimal 6 karakter')}
                  <div class="forgot-password-row">
                    <button type="button" class="forgot-link" style="background:none;border:none;cursor:pointer" data-action="auth-go-step" data-step="forgot">Lupa kata sandi?</button>
                  </div>
                </div>
                <button type="submit" class="btn btn-navy">Masuk</button>
              </form>
              <p class="register-prompt">
                Belum punya akun?
                <button type="button" class="register-link" style="background:none;border:none;cursor:pointer" data-action="auth-go-step" data-step="register">Daftar</button>
              </p>
            </div>
          </div>
        </section>
      </div>
    `;
  } else if (step === 'register') {
    bodyHtml = `
      <div class="page-layout">
        ${renderBrandPanel('Daftar Akun', 'Buat akun baru agar bisa menyimpan rute dan mengirim laporan armada.')}
        <section class="register-area">
          <div class="register-wrapper">
            <div class="top-nav-bar">
              <button type="button" class="btn-back-page" data-action="auth-go-step" data-step="start">← Kembali</button>
            </div>
            <div class="register-header">
              <h1 class="register-title">Daftar Akun!</h1>
              <p class="register-subtitle">Lengkapi data sesuai tabel akun TransTrack.</p>
            </div>
            <form id="auth-register-form" class="register-form" novalidate>
              <div class="form-group">
                <label class="form-label" for="reg-name">Nama Lengkap</label>
                <div class="input-box"><input id="reg-name" class="form-input" type="text" placeholder="Contoh: Faishal Farras" /></div>
              </div>
              <div class="form-group">
                <label class="form-label" for="reg-email">Email</label>
                <div class="input-box"><input id="reg-email" class="form-input" type="email" placeholder="nama@gmail.com" /></div>
              </div>
              <div class="form-group">
                <label class="form-label" for="reg-phone">No. HP</label>
                <div class="input-box"><input id="reg-phone" class="form-input" type="tel" placeholder="0812xxxxxxxx" /></div>
              </div>
              <div class="form-group">
                <label class="form-label" for="reg-pass">Kata Sandi</label>
                ${renderPasswordInput('reg-pass', 'Minimal 6 karakter')}
              </div>
              <div class="form-group">
                <label class="form-label" for="reg-pass2">Konfirmasi Kata Sandi</label>
                ${renderPasswordInput('reg-pass2', 'Ulangi kata sandi')}
              </div>
              <button type="submit" class="btn btn-royal-blue">Buat Akun</button>
            </form>
          </div>
        </section>
      </div>
    `;
  } else if (step === 'forgot') {
    bodyHtml = `
      <div class="page-layout">
        ${renderBrandPanel('Reset Sandi', 'Simulasi alur OTP untuk mengatur ulang kata sandi.')}
        <section class="login-area">
          <div class="login-wrapper">
            <div class="top-nav-bar">
              <button type="button" class="btn-back-page" data-action="auth-go-step" data-step="login">← Kembali</button>
            </div>
            <div class="login-header">
              <h1 class="login-title">Lupa Kata Sandi?</h1>
              <p class="login-subtitle">Masukkan email atau nomor telepon terdaftar.</p>
            </div>
            <form id="auth-forgot-form" class="login-form" novalidate>
              <div class="form-group">
                <label class="form-label" for="forgot-email">Email / No. Telp</label>
                <div class="input-box"><input id="forgot-email" class="form-input" type="text" placeholder="nama@gmail.com atau 08xxxxxxxxxx" /></div>
              </div>
              <button type="submit" class="btn btn-navy">Kirim OTP</button>
            </form>
          </div>
        </section>
      </div>
    `;
  } else if (step === 'otp') {
    bodyHtml = `
      <div class="page-layout">
        ${renderBrandPanel('Verifikasi OTP', 'Masukkan 6 digit kode verifikasi (simulasi).')}
        <section class="login-area otp-legacy-area">
          <div class="login-wrapper otp-legacy-wrapper">
            <div class="top-nav-bar">
              <button type="button" class="btn-back-page" data-action="auth-go-step" data-step="forgot">← Kembali</button>
            </div>
            <div class="otp-legacy-header">
              <h1 class="otp-legacy-title">Kode OTP Telah Dikirim!</h1>
              <p class="otp-legacy-sub">
                Kami telah mengirimkan kode OTP ke email atau nomor HP yang terdaftar.
              </p>
            </div>
            <form id="auth-otp-form" class="otp-legacy-form" novalidate>
              <div class="otp-boxes" id="otp-boxes" role="group" aria-label="Masukkan 6 digit kode OTP">
                <input type="text" inputmode="numeric" maxlength="1" class="otp-box" data-otp-index="0" autocomplete="one-time-code" />
                <input type="text" inputmode="numeric" maxlength="1" class="otp-box" data-otp-index="1" />
                <input type="text" inputmode="numeric" maxlength="1" class="otp-box" data-otp-index="2" />
                <input type="text" inputmode="numeric" maxlength="1" class="otp-box" data-otp-index="3" />
                <input type="text" inputmode="numeric" maxlength="1" class="otp-box" data-otp-index="4" />
                <input type="text" inputmode="numeric" maxlength="1" class="otp-box" data-otp-index="5" />
              </div>
              <input type="hidden" id="otp-input" name="otp" value="" />
              <p class="otp-resend-row">
                Tidak menerima kode OTP?
                <button type="button" class="otp-resend-btn" data-action="resend-otp">Kirim Ulang</button>
              </p>
              <button type="submit" class="otp-confirm-btn">Konfirmasi</button>
            </form>
          </div>
        </section>
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="page-layout">
        ${renderBrandPanel('Sandi Baru', 'Simpan kata sandi baru untuk akunmu.')}
        <section class="login-area">
          <div class="login-wrapper">
            <div class="login-header">
              <h1 class="login-title">Atur Kata Sandi Baru</h1>
              <p class="login-subtitle">Minimal 6 karakter.</p>
            </div>
            <form id="auth-updatepw-form" class="login-form" novalidate>
              <div class="form-group">
                <label class="form-label" for="new-pw">Kata Sandi Baru</label>
                ${renderPasswordInput('new-pw', 'Kata sandi baru')}
              </div>
              <div class="form-group">
                <label class="form-label" for="new-pw2">Konfirmasi Kata Sandi</label>
                ${renderPasswordInput('new-pw2', 'Ulangi kata sandi')}
              </div>
              <button type="submit" class="btn btn-navy">Simpan Sandi</button>
            </form>
          </div>
        </section>
      </div>
    `;
  }

  return `<div class="legacy-auth-shell legacy-step-anim">${bodyHtml}</div>`;
}