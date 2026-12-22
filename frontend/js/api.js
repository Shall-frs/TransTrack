const API_BASE_URL = "http://localhost:8080";
const WS_BROKER_URL = "ws://localhost:8080/ws";

function simpanSesi(authData) {
    localStorage.setItem("tt_token", authData.token);
    localStorage.setItem("tt_user", JSON.stringify({
        idAkun: authData.idAkun,
        nama: authData.nama,
        email: authData.email,
        role: authData.role
    }));
}

function getToken() {
    return localStorage.getItem("tt_token");
}

function getUser() {
    const raw = localStorage.getItem("tt_user");
    return raw ? JSON.parse(raw) : null;
}

function cekAutentikasi(roleWajib = null) {
    const token = getToken();
    const user = getUser();

    if (!token || !user) {
        window.location.href = "login.html";
        return null;
    }

    if (roleWajib && user.role !== roleWajib) {
        alert("Akses ditolak! Halaman ini khusus untuk role: " + roleWajib);
        arahkanSesuaiRole(user.role);
        return null;
    }

    return user;
}

function arahkanSesuaiRole(role) {
    if (role === "ADMIN") {
        window.location.href = "dashboard-admin.html";
    } else if (role === "SUPIR") {
        window.location.href = "dashboard-supir.html";
    } else {
        window.location.href = "dashboard-user.html";
    }
}

async function apiRequest(endpoint, method = "GET", body = null) {
    const headers = { "Content-Type": "application/json" };
    const token = getToken();
    if (token) {
        headers["Authorization"] = "Bearer " + token;
    }

    const options = { method, headers };
    if (body) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(API_BASE_URL + endpoint, options);
    const text = await response.text();
    const data = text ? JSON.parse(text) : {};

    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem("tt_token");
            localStorage.removeItem("tt_user");
            window.location.href = "login.html";
        }
        throw new Error(data.error || "Terjadi kesalahan pada server (" + response.status + ")");
    }

    return data;
}

async function logoutPengguna() {
    try {
        await apiRequest("/api/auth/logout", "POST");
    } catch (e) {
        console.warn("Logout server:", e.message);
    } finally {
        localStorage.removeItem("tt_token");
        localStorage.removeItem("tt_user");
        window.location.href = "login.html";
    }
}