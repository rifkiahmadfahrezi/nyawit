import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { DataProvider } from "@/components/data";
import { Nav } from "@/components/nav";
import { loadAppData } from "@nyawit/data";
import { supabaseServer } from "@/lib/supabase-server";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const data = await loadAppData(await supabaseServer());
  if (!data) redirect("/mulai");
  return (
    <DataProvider initial={data}>
      <Nav />
      <main className="mx-auto max-w-[640px] px-4 pt-6 pb-36 lg:mr-0 lg:ml-60 lg:max-w-none lg:px-10 lg:pt-10 lg:pb-16">
        <div className="mx-auto max-w-[1080px]">{children}</div>
      </main>
    </DataProvider>
  );
}
