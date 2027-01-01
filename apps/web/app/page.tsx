import { redirect } from "next/navigation";
import { treeStage } from "@nyawit/core";
import { supabaseServer } from "@/lib/supabase-server";

// Halaman sementara Fase 1. Diganti layar Hari Ini di Fase 2.
export default async function Home() {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getClaims();
  if (!data) redirect("/masuk");

  async function signOut() {
    "use server";
    await (await supabaseServer()).auth.signOut({ scope: "local" });
    redirect("/masuk");
  }

  return (
    <main className="auth">
      <div className="brand">
        <strong>NYAWIT</strong>
        <img src="/bibit.svg" alt="Bibit sawit" width={144} height={144} />
      </div>
      <div className="heading">
        <h1>Bibitmu sudah ditanam</h1>
        <p>
          Masuk sebagai {data.claims.email}. {treeStage(0).daysToNext} hari aktif lagi sampai jadi kecambah.
        </p>
      </div>
      <form action={signOut}>
        <button className="button secondary">Keluar</button>
      </form>
    </main>
  );
}
