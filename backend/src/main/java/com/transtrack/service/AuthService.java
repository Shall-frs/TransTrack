package com.transtrack.service;

import com.transtrack.dto.AuthResponse;
import com.transtrack.dto.LoginRequest;
import com.transtrack.dto.RegisterRequest;
import com.transtrack.model.Akun;
import com.transtrack.model.SesiLogin;
import com.transtrack.repository.AkunRepository;
import com.transtrack.repository.SesiLoginRepository;
import com.transtrack.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AuthService {

    private final AkunRepository akunRepository;
    private final SesiLoginRepository sesiLoginRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(AkunRepository akunRepository,
                       SesiLoginRepository sesiLoginRepository,
                       PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil) {
        this.akunRepository = akunRepository;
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

        // Aturan Bisnis BR-01: Peran eksklusif PENGGUNA, ADMIN, atau SUPIR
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

        Akun tersimpan = akunRepository.save(akunBaru);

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

        // Mendukung pengecekan BCrypt sekaligus migrasi otomatis akun dummy Tahap 2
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

        // Tandai status akun menjadi ONLINE
        akun.setStatusOnline(true);
        akunRepository.save(akun);

        // Buat token JWT dan simpan ke tabel sesi_login
        String token = jwtUtil.generateToken(akun);
        SesiLogin sesi = new SesiLogin();
        sesi.setAkun(akun);
        sesi.setToken(token);
        sesi.setExpiredAt(LocalDateTime.now().plusSeconds(jwtUtil.getExpirationMs() / 1000));
        sesi.setIsActive(true);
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
            sesiLoginRepository.findByTokenAndIsActiveTrue(token).ifPresent(sesi -> {
                sesi.setIsActive(false);
                sesiLoginRepository.save(sesi);

                Akun akun = sesi.getAkun();
                akun.setStatusOnline(false);
                akunRepository.save(akun);
            });
        }
        return "Logout berhasil. Sesi ditutup dan status akun menjadi OFFLINE.";
    }
}