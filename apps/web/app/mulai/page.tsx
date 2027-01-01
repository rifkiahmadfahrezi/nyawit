import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase-server";
import { Onboarding } from "./onboarding";

export default async function Mulai() {
  const db = await supabaseServer();
  const { data } = await db.from("profiles").select("user_id").maybeSingle();
  if (data) redirect("/");
  return <Onboarding />;
}
