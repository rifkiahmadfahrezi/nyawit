import Link from "next/link";
import { Animasi } from "@/components/sawit";

export default function Halo() {
  return (
    <main className="auth">
      <div className="brand">
        <strong>NYAWIT</strong>
        Nudge Your Aim, Win It Today
      </div>
      <Animasi id="diam-1" pot="kuning" loop className="mx-auto aspect-square w-68" />
      <div className="heading">
        <h1>Lacak kebiasaanmu, di web dan di HP</h1>
        <p>Rawat kebiasaan kecil, tumbuhkan pohon sawitmu. Bolong sehari nggak apa-apa.</p>
      </div>
      <nav className="links">
        <Link href="/daftar" className="button primary-link">
          Mulai
        </Link>
        <Link href="/masuk">Sudah punya akun? Masuk</Link>
      </nav>
    </main>
  );
}
