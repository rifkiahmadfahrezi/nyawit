"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

const GOOGLE = process.env.NEXT_PUBLIC_GOOGLE_LOGIN === "1";

type Mode = "masuk" | "daftar" | "lupa" | "baru";

const COPY: Record<Mode, { title: string; text: string; submit: string }> = {
  masuk: { title: "Halo lagi!", text: "Pohonmu masih di sini, kok.", submit: "Masuk" },
  daftar: { title: "Tanam bibitmu", text: "Satu akun buat di web dan di HP.", submit: "Daftar" },
  lupa: { title: "Lupa kata sandi?", text: "Santai. Kami kirim tautan buat bikin yang baru.", submit: "Kirim tautan" },
  baru: { title: "Kata sandi baru", text: "Bikin yang gampang kamu ingat.", submit: "Simpan" },
};

const ERRORS: Record<string, string> = {
  invalid_credentials: "Email atau kata sandinya belum cocok.",
  email_not_confirmed: "Emailmu belum dikonfirmasi. Cek kotak masuk dulu, ya.",
  weak_password: "Kata sandinya terlalu gampang ditebak. Coba yang lebih panjang.",
  same_password: "Itu kata sandi yang lama. Coba yang lain.",
  over_email_send_rate_limit: "Emailnya baru saja dikirim. Tunggu sebentar, lalu coba lagi.",
  over_request_rate_limit: "Terlalu banyak percobaan. Istirahat sebentar, ya.",
};
const errorText = (code?: string) => ERRORS[code ?? ""] ?? "Ada yang nyangkut di sisi kami. Coba lagi sebentar lagi.";

export function AuthForm({ mode, linkFailed = false }: { mode: Mode; linkFailed?: boolean }) {
  const copy = COPY[mode];
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState("");
  const [error, setError] = useState(linkFailed ? "Masuknya belum berhasil. Coba sekali lagi, ya." : "");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const callback = `${location.origin}/auth/callback`;
    const { auth } = supabaseBrowser();
    setBusy(true);
    setError("");

    const { error } = await {
      masuk: () => auth.signInWithPassword({ email, password }),
      daftar: () => auth.signUp({ email, password, options: { emailRedirectTo: callback } }),
      lupa: () => auth.resetPasswordForEmail(email, { redirectTo: `${callback}?next=sandi-baru` }),
      baru: () => auth.updateUser({ password }),
    }[mode]();

    if (error) {
      setError(errorText(error.code));
      setBusy(false);
    } else if (mode === "daftar" || mode === "lupa") {
      setSent(email);
    } else {
      location.assign("/");
    }
  }

  async function google() {
    setBusy(true);
    const { error } = await supabaseBrowser().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback` },
    });
    if (error) {
      setError(errorText(error.code));
      setBusy(false);
    }
  }

  return (
    <main className="auth">
      <div className="brand">
        <strong>NYAWIT</strong>
        Nudge Your Aim, Win It Today
        <img src="/bibit.svg" alt="" width={144} height={144} />
      </div>
      <div className="heading">
        <h1>{copy.title}</h1>
        <p>{copy.text}</p>
      </div>

      {sent ? (
        <p className="message" role="status">
          Cek email di <strong>{sent}</strong>, lalu buka tautannya di browser ini. Kalau belum ada, intip folder spam.
        </p>
      ) : (
        <form className="form" onSubmit={submit}>
          {mode !== "baru" && (
            <label className="field">
              Email
              <input name="email" type="email" autoComplete="email" required />
            </label>
          )}
          {mode !== "lupa" && (
            <label className="field">
              Kata sandi
              <input
                name="password"
                type="password"
                autoComplete={mode === "masuk" ? "current-password" : "new-password"}
                minLength={mode === "masuk" ? undefined : 8}
                required
              />
              {mode !== "masuk" && <small>Minimal 8 karakter.</small>}
            </label>
          )}
          {error && (
            <p className="message error" role="alert">
              {error}
            </p>
          )}
          <button className="button" disabled={busy}>
            {busy ? "Sebentar…" : copy.submit}
          </button>
          {GOOGLE && (mode === "masuk" || mode === "daftar") && (
            <button className="button secondary" type="button" onClick={google} disabled={busy}>
              Lanjut dengan Google
            </button>
          )}
        </form>
      )}

      <nav className="links">
        {mode === "masuk" && <Link href="/daftar">Belum punya akun? Daftar</Link>}
        {mode === "masuk" && <Link href="/lupa-sandi">Lupa kata sandi</Link>}
        {(mode === "daftar" || mode === "lupa") && <Link href="/masuk">Sudah punya akun? Masuk</Link>}
      </nav>
    </main>
  );
}
