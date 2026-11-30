"use strict";
/* MODUL 12: AUTENTIKASI CLIENT-SIDE (B.1-B.6) -- fungsi login, token, proteksi halaman, logout.
   API latihan: DummyJSON. Akun uji: emilys / emilyspass.
   Token hanya dikirim lewat fetchAman(); fetch ke JSONPlaceholder tanpa token. */

const API = "https://dummyjson.com";
const KUNCI = "token-blog";

/* ===================== B.3 — Penyimpanan token ===================== */
// Praktikum Mandiri 1 ("Ingat saya"):
function simpanToken(token, ingat = false) {
  hapusToken();                               // pastikan tidak ada token ganda
  (ingat ? localStorage : sessionStorage).setItem(KUNCI, token);
}
function ambilToken() {
  return sessionStorage.getItem(KUNCI) ?? localStorage.getItem(KUNCI);
}
function hapusToken() {
  sessionStorage.removeItem(KUNCI);
  localStorage.removeItem(KUNCI);
}
function sudahLogin() {
  return ambilToken() !== null;
}

// B.6 - Membaca isi token (JWT). Hanya di-encode, bukan dienkripsi: pakai untuk tampilan saja.
function bacaToken(token) {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

/* ===================== B.2 — Login ===================== */
async function login(username, password, ingat = false) {
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();              // baca isi dulu agar pesan error server terbaca
  if (!res.ok) throw new Error(data.message || "Login gagal");
  simpanToken(data.accessToken, ingat);
  return data;
}

/* ===================== B.5 — Logout ===================== */
function logout() {
  hapusToken();
  location.href = "login.html";
}

// B.3 - Proteksi halaman (replace() agar tidak masuk riwayat Back; halaman disembunyikan agar tidak berkedip)
function wajibLogin(tujuan = "login.html") {
  if (!sudahLogin()) {
    document.documentElement.style.visibility = "hidden";
    location.replace(tujuan);
    return false;
  }
  return true;
}

/* ===================== B.4 / B.5 — fetch dengan token ===================== */
async function fetchAman(url, opsi = {}) {
  const token = ambilToken();
  if (!token) {
    location.replace("login.html");
    throw new Error("Belum login");
  }
  const res = await fetch(url, {
    ...opsi,
    headers: { ...opsi.headers, Authorization: `Bearer ${token}` },
  });
  
  if (res.status === 401 || res.status === 403) {   // token ditolak / kedaluwarsa
    hapusToken();
    location.replace("login.html?sesi=habis");
    throw new Error("Sesi berakhir");
  }
  return res;
}

// Mandiri 3 - menandai <body> "belum-login" (CSS menyembunyikan form/tombol Hapus). Hanya UX, bukan keamanan.
function terapkanTampilanAkses() {
  document.body.classList.toggle("belum-login", !sudahLogin());
}
