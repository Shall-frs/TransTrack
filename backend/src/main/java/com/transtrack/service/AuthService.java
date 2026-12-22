package com.transtrack.service;

import com.transtrack.dto.AuthResponse;
import com.transtrack.dto.LoginRequest;
import com.transtrack.dto.RegisterRequest;
import com.transtrack.model.Admin;
import com.transtrack.model.Akun;
import com.transtrack.model.Pengguna;
import com.transtrack.model.SesiLogin;
import com.transtrack.model.Supir;
import com.transtrack.repository.AdminRepository;
import com.transtrack.repository.AkunRepository;
import com.transtrack.repository.PenggunaRepository;
import com.transtrack.repository.SesiLoginRepository;
import com.transtrack.repository.SupirRepository;
import com.transtrack.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AuthService {

    private final AkunRepository akunRepository;
    private final PenggunaRepository penggunaRepository;
    private final AdminRepository adminRepository;
    private final SupirRepository supirRepository;
    private final SesiLoginRepository sesiLoginRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(AkunRepository akunRepository,
                       PenggunaRepository penggunaRepository,
                       AdminRepository adminRepository,
                       SupirRepository supirRepository,
                       SesiLoginRepository sesiLoginRepository,
                       PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil) {
        this.akunRepository = akunRepository;
        this.penggunaRepository = penggunaRepository;
        this.adminRepository = adminRepository;
        this.supirRepository = supirRepository;
        this.sesiLoginRepository = sesiLoginRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (req.getNama() == null || req.getEmail() == null || req.getNoHp() == null || req.getPassword() == null) {
            throw new IllegalArgumentException("Nama, email, noHp, dan password wajib diisi.");
        }
        if (akunRepository.existsByEmail(req.getEmail())) {
            throw new IllegalArgumentException("Email sudah terdaftar di sistem.");
        }
        if (akunRepository.existsByNoHp(req.getNoHp())) {
            throw new IllegalArgumentException("Nomor HP sudah terdaftar di sistem.");
        }

        String role = (req.getRole() == null || req.getRole().isBlank())
                ? "PENGGUNA"
                : req.getRole().toUpperCase();

        if (!List.of("PENGGUNA", "ADMIN", "SUPIR").contains(role)) {
            throw new IllegalArgumentException("Role tidak valid. Pilih: PENGGUNA, ADMIN, atau SUPIR.");
        }

        Akun akunBaru = new Akun();
        akunBaru.setNama(req.getNama());
        akunBaru.setEmail(req.getEmail());
        akunBaru.setNoHp(req.getNoHp());
        akunBaru.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        akunBaru.setRole(role);
        akunBaru.setStatusOnline(false);
        akunBaru.setCreatedAt(LocalDateTime.now());

        Akun tersimpan = akunRepository.save(akunBaru);

        if ("PENGGUNA".equals(role)) {
            Pengguna p = new Pengguna();
            p.setIdAkun(tersimpan.getIdAkun());
            p.setPreferensiNotifikasi(true);
            p.setPreferensiBahasa("id");
            penggunaRepository.save(p);
        } else if ("ADMIN".equals(role)) {
            Admin a = new Admin();
            a.setIdAkun(tersimpan.getIdAkun());
            a.setJabatan("Operator Sistem");
            a.setUnitKerja("Dishub Kota Bandung");
            adminRepository.save(a);
        } else if ("SUPIR".equals(role)) {
            Supir s = new Supir();
            s.setIdAkun(tersimpan.getIdAkun());
            s.setNoSim("SIM-" + tersimpan.getIdAkun());
            s.setNoTelepon(tersimpan.getNoHp());
            s.setStatusPerangkat("offline");
            supirRepository.save(s);
        }

        return new AuthResponse(
                "Registrasi akun berhasil!",
                null,
                tersimpan.getIdAkun(),
                tersimpan.getNama(),
                tersimpan.getEmail(),
                tersimpan.getRole(),
                tersimpan.getStatusOnline()
        );
    }

    @Transactional
    public AuthResponse login(LoginRequest req) {
        Akun akun = akunRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("Email atau password salah."));

        boolean passwordCocok;
        if (akun.getPasswordHash().startsWith("$2a$") || akun.getPasswordHash().startsWith("$2b$")) {
            passwordCocok = passwordEncoder.matches(req.getPassword(), akun.getPasswordHash());
        } else {
            passwordCocok = req.getPassword().equals(akun.getPasswordHash());
            if (passwordCocok) {
                akun.setPasswordHash(passwordEncoder.encode(req.getPassword()));
            }
        }

        if (!passwordCocok) {
            throw new IllegalArgumentException("Email atau password salah.");
        }

        akun.setStatusOnline(true);
        akunRepository.save(akun);

        String token = jwtUtil.generateToken(akun);
        SesiLogin sesi = new SesiLogin();
        sesi.setIdAkun(akun.getIdAkun());
        sesi.setTokenJwt(token);
        sesi.setStatusSesi("aktif");
        sesi.setWaktuLogin(LocalDateTime.now());
        sesi.setWaktuExpired(LocalDateTime.now().plusSeconds(jwtUtil.getExpirationMs() / 1000));
        sesiLoginRepository.save(sesi);

        return new AuthResponse(
                "Login berhasil!",
                token,
                akun.getIdAkun(),
                akun.getNama(),
                akun.getEmail(),
                akun.getRole(),
                akun.getStatusOnline()
        );
    }

    public AuthResponse getProfilByEmail(String email) {
        Akun akun = akunRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Akun tidak ditemukan."));

        return new AuthResponse(
                "Profil pengguna terautentikasi",
                null,
                akun.getIdAkun(),
                akun.getNama(),
                akun.getEmail(),
                akun.getRole(),
                akun.getStatusOnline()
        );
    }

    @Transactional
    public String logout(String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            sesiLoginRepository.findByTokenJwtAndStatusSesi(token, "aktif").ifPresent(sesi -> {
                sesi.setStatusSesi("logout");
                sesi.setWaktuLogout(LocalDateTime.now());
                sesiLoginRepository.save(sesi);

                akunRepository.findById(sesi.getIdAkun()).ifPresent(akun -> {
                    akun.setStatusOnline(false);
                    akunRepository.save(akun);
                });
            });
        }
        return "Logout berhasil. Sesi ditutup dan status akun menjadi OFFLINE.";
    }
}
