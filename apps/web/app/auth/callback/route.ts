import { type NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase-server";

/** Tujuan tautan email dan login Google. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const supabase = await supabaseServer();
  const ok = code !== null && !(await supabase.auth.exchangeCodeForSession(code)).error;
  // Hanya satu tujuan lain yang dikenal, jadi tidak bisa dipakai untuk mengarahkan ke situs luar.
  const next = searchParams.get("next") === "sandi-baru" ? "/sandi-baru" : "/";
  return NextResponse.redirect(new URL(ok ? next : "/masuk?gagal=1", request.url));
}
