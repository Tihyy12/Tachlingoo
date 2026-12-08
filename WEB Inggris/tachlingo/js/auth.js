import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./supabase-config.js";

const authScreen = document.getElementById("authScreen");
const authForm = document.getElementById("authForm");
const authMessage = document.getElementById("authMessage");
const authTitle = document.getElementById("authTitle");
const authSubmit = document.getElementById("authSubmit");
const authResend = document.getElementById("authResend");
const emailInput = document.getElementById("authEmail");
const passwordInput = document.getElementById("authPassword");
const accountEmail = document.getElementById("accountEmail");
const signOutButton = document.getElementById("signOutButton");
const authNote = document.querySelector(".auth-note");

let authMode = "login";
let supabase;

function showMessage(message, type = "") {
  authMessage.textContent = message;
  authMessage.dataset.type = type;
}

function isEmailUnconfirmed(error) {
  return (
    error.code === "email_not_confirmed" ||
    error.message?.toLowerCase().includes("email not confirmed")
  );
}

function setAuthenticated(session) {
  const isAuthenticated = Boolean(session?.user);
  document.body.classList.toggle("authenticated", isAuthenticated);
  authScreen.hidden = isAuthenticated;
  accountEmail.textContent = session?.user?.email ?? "";
}

function setBusy(isBusy) {
  authSubmit.disabled = isBusy;
  emailInput.disabled = isBusy;
  passwordInput.disabled = isBusy;
  authSubmit.textContent = isBusy
    ? "Memproses..."
    : authMode === "login"
      ? "Masuk"
      : "Buat akun";
}

function setMode(mode) {
  authMode = mode;
  const isLogin = mode === "login";

  document.querySelectorAll("[data-auth-mode]").forEach((tab) => {
    const active = tab.dataset.authMode === mode;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });

  authTitle.textContent = isLogin ? "Welcome back" : "Create your account";
  authSubmit.textContent = isLogin ? "Masuk" : "Buat akun";
  passwordInput.autocomplete = isLogin ? "current-password" : "new-password";
  showMessage("");
}

document.querySelectorAll("[data-auth-mode]").forEach((tab) => {
  tab.addEventListener("click", () => setMode(tab.dataset.authMode));
});

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!supabase) {
    showMessage(
      "Supabase belum siap. Periksa konfigurasi dan buka website melalui localhost atau HTTPS.",
      "error"
    );
    return;
  }

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  setBusy(true);
  authResend.hidden = true;
  showMessage("");

  try {
    if (authMode === "signup") {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;

      if (data.session) {
        showMessage("Akun berhasil dibuat.", "success");
      } else {
        showMessage(
          "Pendaftaran berhasil. Cek email untuk konfirmasi akun, lalu masuk.",
          "success"
        );
        setMode("login");
      }
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
  } catch (error) {
    showMessage(error.message || "Autentikasi gagal. Coba lagi.", "error");
    authResend.hidden = !isEmailUnconfirmed(error);
  } finally {
    setBusy(false);
  }
});

authResend.addEventListener("click", async () => {
  if (!supabase) return;

  authResend.disabled = true;
  showMessage("");

  try {
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: emailInput.value.trim(),
    });
    if (error) throw error;

    showMessage(
      "Email konfirmasi dikirim ulang. Periksa inbox dan folder spam.",
      "success"
    );
    authResend.hidden = true;
  } catch (error) {
    showMessage(
      error.message || "Tidak bisa mengirim ulang email konfirmasi.",
      "error"
    );
  } finally {
    authResend.disabled = false;
  }
});

signOutButton.addEventListener("click", async () => {
  if (!supabase) return;

  signOutButton.disabled = true;
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  } catch (error) {
    window.alert(`Gagal keluar: ${error.message}`);
  } finally {
    signOutButton.disabled = false;
  }
});

async function initializeAuth() {
  if (window.location.protocol === "file:") {
    authNote.textContent =
      "Buka website melalui localhost atau HTTPS. Supabase tidak dapat dipakai langsung dari file://.";
    setAuthenticated(null);
    showMessage(
      "Jalankan website dengan Live Server atau host ke HTTPS sebelum menggunakan login.",
      "error"
    );
    return;
  }

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    authNote.textContent =
      "Login lintas perangkat memerlukan Supabase Project URL dan anon/public key yang valid di js/supabase-config.js.";
    setAuthenticated(null);
    showMessage(
      "Autentikasi belum dikonfigurasi. Isi Project URL dan anon/public key Supabase terlebih dahulu.",
      "error"
    );
    return;
  }

  authNote.textContent =
    "Akun disimpan dan diverifikasi oleh Supabase, sehingga dapat digunakan di perangkat lain.";

  try {
    const { createClient } = await import(
      "https://esm.sh/@supabase/supabase-js@2"
    );
    supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    supabase.auth.onAuthStateChange((_event, session) => {
      setAuthenticated(session);
    });

    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    setAuthenticated(data.session);
    showMessage("");
  } catch (error) {
    showMessage(
      `Tidak bisa menghubungkan autentikasi: ${error.message}`,
      "error"
    );
  }
}

setMode("login");
initializeAuth();
