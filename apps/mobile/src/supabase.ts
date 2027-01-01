import "expo-sqlite/localStorage/install";
import { createClient } from "@supabase/supabase-js";

export const WEB_URL = "https://nyawit.rifkiaf.com";

export const supabase = createClient(process.env.EXPO_PUBLIC_SUPABASE_URL!, process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
  auth: { storage: localStorage, detectSessionInUrl: false },
});
