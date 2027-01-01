import "expo-sqlite/localStorage/install";
import { TIMER_KEY } from "@nyawit/data";
import { createClient } from "@supabase/supabase-js";
import { clearExports } from "./export-file";

export const WEB_URL = "https://nyawit.rifkiaf.com";

export const supabase = createClient(process.env.EXPO_PUBLIC_SUPABASE_URL!, process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
  auth: { storage: localStorage, detectSessionInUrl: false },
});

/** Keluar dari HP ini saja. Timer dan file export milik akun ini ikut dibersihkan. */
export async function leave() {
  await supabase.auth.signOut({ scope: "local" });
  localStorage.removeItem(TIMER_KEY);
  clearExports();
}
