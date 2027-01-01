import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

const GUEST_PAGES = ["/halo", "/masuk", "/daftar", "/lupa-sandi"];

// Sengaja middleware.ts, bukan proxy.ts: proxy selalu jalan di Node.js, dan dukungannya di
// Cloudflare lewat OpenNext masih eksperimental. Versi edge ini didukung penuh.

/** Memperbarui sesi dan mengarahkan pengguna. Pengaman datanya tetap RLS di database. */
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (items, headers) => {
          for (const { name, value } of items) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of items) response.cookies.set(name, value, options);
          for (const [key, value] of Object.entries(headers ?? {})) response.headers.set(key, value);
        },
      },
    },
  );
  const { data } = await supabase.auth.getClaims();

  const { pathname } = request.nextUrl;
  const isGuestPage = GUEST_PAGES.includes(pathname);
  if (pathname === "/auth/callback" || Boolean(data?.claims) !== isGuestPage) return response;

  const redirect = NextResponse.redirect(new URL(isGuestPage ? "/" : pathname === "/" ? "/halo" : "/masuk", request.url));
  for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
  return redirect;
}

export const config = { matcher: ["/((?!_next/|.*\\.(?:svg|png|ico|lottie|wasm)$).*)"] };
