import { state } from './state.js';

function renderBrandPanel(
  title = 'TransTrack',
  desc = 'Pantau armada real-time, rencanakan rute, dan kelola perjalanan dalam satu ekosistem.'
) {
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
      <div id="onboarding-screen" class="auth-stage">
        <div class="auth-floating-card">
          <img src="./kotak/TTK.png" alt="TransTrack" class="auth-brand-icon" width="72" height="84" />
          <h1 class="auth-brand-title">TRANSTRACK</h1>
          <p class="auth-brand-subtitle">
            Temukan rute, pantau posisi angkutan umum, dan nikmati perjalanan yang lebih praktis bersama TransTrack.
          </p>
          <button type="button" class="auth-btn-primary" data-action="auth-go-step" data-step="choose-role">
            Masuk
          </button>
        </div>
      </div>
    `;
  } else if (step === 'choose-role') {
    bodyHtml = `
      <div class="auth-stage auth-role-stage">
        <div class="auth-role-layout">
          <div class="auth-role-hero">
            <h1 class="auth-role-hero-title">Perjalanan Lebih Mudah,<br />Cukup dalam Satu Aplikasi!</h1>
            <p class="auth-role-hero-desc">
              Temukan rute, pantau posisi angkutan umum, dan nikmati perjalanan yang lebih praktis bersama TransTrack.
            </p>
          </div>

          <section class="auth-floating-card auth-role-card" aria-label="Pilih Peran TransTrack">
            <div class="auth-role-topbar">
              <button type="button" class="auth-back-link" data-action="auth-go-step" data-step="start">← Kembali</button>
            </div>
            <img src="./kotak/TTK.png" alt="TransTrack" class="auth-brand-icon auth-role-logo" width="64" height="74" />
            <h2 class="auth-role-title">Selamat Datang di TransTrack!</h2>

            <div class="auth-role-list">
              <button type="button" class="auth-role-item" data-action="auth-select-role" data-role="passenger">
                <span class="auth-role-icon" aria-hidden="true"><i data-lucide="user-round"></i></span>
                <span class="auth-role-text">
                  <strong>Pengguna</strong>
                  <small>Cari rute dan pantau angkutan.</small>
                </span>
                <span class="auth-role-chevron" aria-hidden="true"><i data-lucide="chevron-right"></i></span>
              </button>

              <button type="button" class="auth-role-item" data-action="auth-select-role" data-role="admin">
                <span class="auth-role-icon" aria-hidden="true"><i data-lucide="shield-check"></i></span>
                <span class="auth-role-text">
                  <strong>Admin</strong>
                  <small>Kelola data rute, halte, dan layanan.</small>
                </span>
                <span class="auth-role-chevron" aria-hidden="true"><i data-lucide="chevron-right"></i></span>
              </button>

              <button type="button" class="auth-role-item" data-action="auth-select-role" data-role="driver">
                <span class="auth-role-icon" aria-hidden="true"><i data-lucide="bus"></i></span>
                <span class="auth-role-text">
                  <strong>Supir</strong>
                  <small>Lihat informasi rute dan perjalanan.</small>
                </span>
                <span class="auth-role-chevron" aria-hidden="true"><i data-lucide="chevron-right"></i></span>
              </button>
            </div>
          </section>
        </div>
      </div>
    `;
  } else if (step === 'login') {
    const isPassenger = picked === 'passenger';
    const isDriver = picked === 'driver';

    const meta = {
      passenger: {
        heroTitle: 'Masuk dan Mulai<br />Perjalananmu',
        heroDesc: 'Masuk ke akunmu untuk mencari rute dan memantau angkutan dengan mudah.',
        cardTitle: '',
        cardSubtitle: '',
        label: 'Alamat Email / No. Telp Anda',
        ph: 'Masukkan Email / No. Telp Anda',
        icon: 'mail',
        def: state.backendReachable ? '' : 'putrinurfatimah@gmail.com',
      },
      driver: {
        heroTitle: 'Perjalanan Lebih Mudah,<br />Cukup dalam Satu Aplikasi!',
        heroDesc: 'Terhubung selalu, pantau rute, dan kelola perjalanan lebih mudah bersama TransTrack.',
        cardTitle: 'Selamat Datang, Pak Supir!',
        cardSubtitle: 'Masuk dengan ID Supir dan kata sandi yang telah didaftarkan oleh admin.',
        label: 'ID Supir',
        ph: 'Masukkan ID Supir',
        icon: 'bus',
        def: state.backendReachable ? '' : 'SPR-014',
      },
      admin: {
        heroTitle: 'Selamat Datang, Admin!',
        heroDesc: 'Masuk untuk mengelola armada, rute, laporan, dan akun TransTrack.',
        cardTitle: 'Selamat Datang, Admin!',
        cardSubtitle: 'Masuk menggunakan akun operator yang terdaftar.',
        label: 'Email',
        ph: 'Masukkan Email',
        icon: 'mail',
        def: state.backendReachable ? '' : 'admin@transtrack.id',
      },
    }[picked] || {
      heroTitle: 'Masuk dan Mulai<br />Perjalananmu',
      heroDesc: 'Masuk untuk mengakses workspace TransTrack.',
      cardTitle: '',
      cardSubtitle: '',
      label: 'Email',
      ph: 'Masukkan Email',
      icon: 'mail',
      def: '',
    };

    const googleIconSvg = `
      <svg class="auth-google-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      </svg>
    `;

    bodyHtml = `
      <div class="auth-stage auth-login-stage">
        <div class="auth-login-layout">
          <div class="auth-login-hero">
            ${!isPassenger ? `<img src="./kotak/TTK.png" alt="TransTrack" class="auth-login-brand-logo" width="44" height="50" />` : ''}
            <h1 class="auth-login-hero-title">${meta.heroTitle}</h1>
            <p class="auth-login-hero-desc">${meta.heroDesc}</p>
            <button type="button" class="auth-back-link auth-login-back" data-action="auth-go-step" data-step="choose-role">
              ← Ganti Peran
            </button>
          </div>

          <div class="auth-login-panel">
            <section class="auth-floating-card auth-login-card" aria-label="Masuk ${picked}">
              ${meta.cardTitle ? `
                <div class="auth-login-card-header">
                  <h2 class="auth-login-card-title">${meta.cardTitle}</h2>
                  <p class="auth-login-card-subtitle">${meta.cardSubtitle}</p>
                </div>
              ` : ''}

              <form id="auth-login-form" class="auth-login-form" novalidate>
                <div class="auth-field-group">
                  <label class="auth-field-label" for="auth-identifier">${meta.label}</label>
                  <div class="auth-input-wrap">
                    <i data-lucide="${meta.icon}" class="auth-input-icon"></i>
                    <input id="auth-identifier" class="auth-input" type="text" value="${meta.def}" placeholder="${meta.ph}" autocomplete="username" />
                  </div>
                </div>

                <div class="auth-field-group">
                  <label class="auth-field-label" for="auth-password">Kata sandi</label>
                  <div class="auth-input-wrap has-toggle">
                    <i data-lucide="lock" class="auth-input-icon"></i>
                    <input id="auth-password" class="auth-input" type="password" value="" placeholder="Masukkan Kata Sandi" autocomplete="current-password" />
                    <button type="button" class="auth-toggle-pw" data-action="toggle-password" data-target="auth-password" aria-label="Tampilkan kata sandi">
                      <i data-lucide="eye"></i>
                    </button>
                  </div>
                  <div class="auth-login-meta-row">
                    <button type="button" class="auth-inline-link" data-action="auth-go-step" data-step="forgot">
                      Lupa kata sandi?
                    </button>
                  </div>
                </div>

                <button type="submit" class="auth-btn-primary">Masuk</button>

                ${isPassenger ? `
                  <div class="auth-divider"><span>atau</span></div>
                  <button type="button" class="auth-btn-google" data-action="auth-google-login">
                    ${googleIconSvg}
                    <span>Lanjutkan dengan Google</span>
                  </button>
                  <p class="auth-register-hint">
                    Belum punya akun?
                    <button type="button" class="auth-inline-link" data-action="auth-set-register-role" data-role="passenger">
                      Daftar sekarang
                    </button>
                  </p>
                ` : ''}

                ${isDriver ? '' : ''}
              </form>
            </section>

            <div id="auth-login-notice" class="auth-login-notice auth-login-notice--floating hidden" role="alert" aria-live="polite"></div>
          </div>
        </div>
      </div>
    `;
  } else if (step === 'register') {
    const regRole = picked === 'driver' ? 'driver' : 'passenger';
    const isDriverReg = regRole === 'driver';

    bodyHtml = `
      <div class="auth-stage auth-login-stage">
        <div class="auth-login-layout">
          <div class="auth-login-hero">
            <h1 class="auth-login-hero-title">Daftar Akun!</h1>
            <p class="auth-login-hero-desc">
              ${
                isDriverReg
                  ? 'Daftarkan akun supir untuk mengakses jadwal, rute, dan fitur armada TransTrack!'
                  : 'Buat akun untuk menikmati semua fitur TransTrack!'
              }
            </p>
          </div>

          <div class="auth-login-panel">
            <section class="auth-floating-card auth-login-card" aria-label="Daftar Akun TransTrack">
              <form id="auth-register-form" class="auth-login-form" novalidate>
                <input type="hidden" id="reg-role" value="${regRole}" />

                <div class="auth-field-group">
                  <label class="auth-field-label" for="reg-email">Alamat Email / No. Telp Anda</label>
                  <div class="auth-input-wrap">
                    <i data-lucide="mail" class="auth-input-icon"></i>
                    <input id="reg-email" class="auth-input" type="text" placeholder="Masukkan Email / No. Telp Anda" autocomplete="username" />
                  </div>
                </div>

                ${isDriverReg ? `
                  <div class="auth-field-group">
                    <label class="auth-field-label" for="reg-driver-id">ID Supir / No. SIM</label>
                    <div class="auth-input-wrap">
                      <i data-lucide="bus" class="auth-input-icon"></i>
                      <input id="reg-driver-id" class="auth-input" type="text" placeholder="Contoh: SPR-015" />
                    </div>
                  </div>
                ` : ''}

                <div class="auth-field-group">
                  <label class="auth-field-label" for="reg-pass">Kata Sandi</label>
                  <div class="auth-input-wrap has-toggle">
                    <i data-lucide="lock" class="auth-input-icon"></i>
                    <input id="reg-pass" class="auth-input" type="password" placeholder="Masukkan Kata Sandi" autocomplete="new-password" />
                    <button type="button" class="auth-toggle-pw" data-action="toggle-password" data-target="reg-pass" aria-label="Tampilkan kata sandi">
                      <i data-lucide="eye"></i>
                    </button>
                  </div>
                </div>

                <div class="auth-field-group">
                  <label class="auth-field-label" for="reg-pass2">Konfirmasi Kata Sandi</label>
                  <div class="auth-input-wrap has-toggle">
                    <i data-lucide="lock" class="auth-input-icon"></i>
                    <input id="reg-pass2" class="auth-input" type="password" placeholder="Masukkan Kembali Kata Sandi" autocomplete="new-password" />
                    <button type="button" class="auth-toggle-pw" data-action="toggle-password" data-target="reg-pass2" aria-label="Tampilkan kata sandi">
                      <i data-lucide="eye"></i>
                    </button>
                  </div>
                  <p class="auth-field-hint">Gunakan minimal 8 karakter, huruf dan angka</p>
                </div>

                <button type="submit" class="auth-btn-primary">Buat Akun</button>

                <p class="auth-register-hint">
                  Sudah punya akun?
                  <button type="button" class="auth-inline-link" data-action="auth-go-step" data-step="login">
                    Masuk
                  </button>
                </p>
              </form>
            </section>
          </div>
        </div>
      </div>
    `;
  } else if (step === 'google-signin') {
    const googleIconSvg = `
      <svg class="auth-google-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      </svg>
    `;

    bodyHtml = `
      <div class="auth-stage auth-google-stage">
        <section class="auth-google-card" aria-label="Sign in with Google">
          <div class="auth-google-topbar">
            <div class="auth-google-brand">
              ${googleIconSvg}
              <span>Sign in with Google</span>
            </div>
            <button type="button" class="auth-inline-link" data-action="auth-go-step" data-step="login">
              Batal
            </button>
          </div>

          <div class="auth-google-grid">
            <div class="auth-google-left">
              <h1 class="auth-google-title">Choose an account</h1>
              <p class="auth-google-subtitle">to continue to <strong>TransTrack</strong></p>
            </div>

            <div class="auth-google-right">
              <div class="auth-google-list">
                <button
                  type="button"
                  class="auth-google-account"
                  data-action="auth-google-pick"
                  data-name="Putri Nurfatimah"
                  data-initials="PN"
                  data-email="putrinurfatimah@student.upi.edu"
                >
                  <span class="auth-google-avatar is-blue" aria-hidden="true">PN</span>
                  <span class="auth-google-meta">
                    <strong>Putri Nurfatimah</strong>
                    <small>putrinurfatimah@student.upi.edu</small>
                  </span>
                </button>

                <button
                  type="button"
                  class="auth-google-account"
                  data-action="auth-google-pick"
                  data-name="Faishal Rahman"
                  data-initials="FR"
                  data-email="faishal@student.upi.edu"
                >
                  <span class="auth-google-avatar is-teal" aria-hidden="true">FR</span>
                  <span class="auth-google-meta">
                    <strong>Faishal Rahman</strong>
                    <small>faishal@student.upi.edu</small>
                  </span>
                </button>

                <button
                  type="button"
                  class="auth-google-account is-other"
                  data-action="auth-go-step"
                  data-step="login"
                >
                  <span class="auth-google-avatar is-muted" aria-hidden="true">+</span>
                  <span class="auth-google-meta">
                    <strong>Use another account</strong>
                  </span>
                </button>
              </div>

              <p class="auth-google-disclaimer">
                To continue, Google will share your name, email address, language preference, and profile picture with TransTrack. Before using this app, you can review TransTrack's privacy policy and terms of service.
              </p>
            </div>
          </div>
        </section>
      </div>
    `;
  } else if (step === 'forgot') {
    bodyHtml = `
      <div class="auth-stage auth-login-stage auth-forgot-stage">
        <div class="auth-login-layout">
          <div class="auth-login-hero">
            <h1 class="auth-login-hero-title">Lupa Kata Sandi?</h1>
            <p class="auth-login-hero-desc">
              Tenang, masukkan email yang terdaftar. Kami akan mengirim tautan untuk mengatur ulang kata sandimu.
            </p>
          </div>

          <div class="auth-login-panel">
            <section class="auth-floating-card auth-login-card auth-forgot-card" aria-label="Lupa Kata Sandi">
              <form id="auth-forgot-form" class="auth-login-form" novalidate>
                <div class="auth-field-group">
                  <label class="auth-field-label" for="forgot-email">Email / No. Telp terdaftar</label>
                  <div class="auth-input-wrap">
                    <i data-lucide="mail" class="auth-input-icon"></i>
                    <input
                      id="forgot-email"
                      class="auth-input"
                      type="text"
                      placeholder="Masukkan Email / No. Telp Anda"
                      autocomplete="username"
                    />
                  </div>
                </div>

                <button type="submit" class="auth-btn-primary">Kirim Tautan Reset</button>

                <p class="auth-register-hint auth-forgot-back">
                  <button type="button" class="auth-inline-link" data-action="auth-go-step" data-step="login">
                    Kembali ke halaman masuk
                  </button>
                </p>
              </form>
            </section>
          </div>
        </div>
      </div>
    `;
  } else if (step === 'otp') {
    bodyHtml = `
      <div class="auth-stage auth-login-stage">
        <div class="auth-login-layout">
          <div class="auth-login-hero">
            <h1 class="auth-login-hero-title">Kode OTP Telah Dikirim!</h1>
            <p class="auth-login-hero-desc">
              Kami telah mengirimkan kode OTP ke email atau nomor HP yang terdaftar.
            </p>
          </div>

          <div class="auth-login-panel">
            <section class="auth-floating-card auth-login-card auth-otp-card" aria-label="Verifikasi OTP">
              <form id="auth-otp-form" class="auth-login-form" novalidate>
                <div class="auth-otp-boxes" id="otp-boxes" role="group" aria-label="Masukkan 6 digit kode OTP">
                  <input type="text" inputmode="numeric" maxlength="1" class="otp-box auth-otp-box" data-otp-index="0" placeholder="•" autocomplete="one-time-code" />
                  <input type="text" inputmode="numeric" maxlength="1" class="otp-box auth-otp-box" data-otp-index="1" placeholder="•" />
                  <input type="text" inputmode="numeric" maxlength="1" class="otp-box auth-otp-box" data-otp-index="2" placeholder="•" />
                  <input type="text" inputmode="numeric" maxlength="1" class="otp-box auth-otp-box" data-otp-index="3" placeholder="•" />
                  <input type="text" inputmode="numeric" maxlength="1" class="otp-box auth-otp-box" data-otp-index="4" placeholder="•" />
                  <input type="text" inputmode="numeric" maxlength="1" class="otp-box auth-otp-box" data-otp-index="5" placeholder="•" />
                </div>
                <input type="hidden" id="otp-input" name="otp" value="" />

                <button type="submit" class="auth-btn-primary">Konfirmasi</button>

                <p class="auth-otp-resend">
                  <button type="button" class="auth-otp-resend-btn" data-action="resend-otp">
                    Kirim Ulang tersedia dalam 60 detik
                  </button>
                </p>
              </form>
            </section>
          </div>
        </div>
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="auth-stage auth-login-stage auth-updatepw-stage">
        <div class="auth-login-layout">
          <div class="auth-login-hero">
            <h1 class="auth-login-hero-title">Buat Kata Sandi Baru</h1>
            <p class="auth-login-hero-desc">
              Gunakan kata sandi yang kuat dan berbeda dari kata sandi sebelumnya.
            </p>
          </div>

          <div class="auth-login-panel">
            <section class="auth-floating-card auth-login-card auth-updatepw-card" aria-label="Buat Kata Sandi Baru">
              <form id="auth-updatepw-form" class="auth-login-form" novalidate>
                <div class="auth-field-group">
                  <label class="auth-field-label" for="new-pw">Kata Sandi Baru</label>
                  <div class="auth-input-wrap has-toggle">
                    <i data-lucide="lock" class="auth-input-icon"></i>
                    <input
                      id="new-pw"
                      class="auth-input"
                      type="password"
                      value=""
                      placeholder="Masukkan kata sandi baru"
                      autocomplete="new-password"
                    />
                    <button
                      type="button"
                      class="auth-toggle-pw"
                      data-action="toggle-password"
                      data-target="new-pw"
                      aria-label="Tampilkan kata sandi"
                    >
                      <i data-lucide="eye"></i>
                    </button>
                  </div>
                </div>

                <div class="auth-field-group">
                  <label class="auth-field-label" for="new-pw2">Konfirmasi Kata Sandi</label>
                  <div class="auth-input-wrap has-toggle">
                    <i data-lucide="lock" class="auth-input-icon"></i>
                    <input
                      id="new-pw2"
                      class="auth-input"
                      type="password"
                      value=""
                      placeholder="Ulangi kata sandi baru"
                      autocomplete="new-password"
                    />
                    <button
                      type="button"
                      class="auth-toggle-pw"
                      data-action="toggle-password"
                      data-target="new-pw2"
                      aria-label="Tampilkan kata sandi"
                    >
                      <i data-lucide="eye"></i>
                    </button>
                  </div>

                  <ul class="auth-pw-rules">
                    <li>Minimal 8 karakter</li>
                    <li>Kombinasi huruf dan angka</li>
                  </ul>
                </div>

                <button type="submit" class="auth-btn-primary">Simpan Kata Sandi</button>
              </form>
            </section>
          </div>
        </div>
      </div>
    `;
  }

  return `<div class="legacy-auth-shell legacy-step-anim">${bodyHtml}</div>`;
}