import { redirect } from "react-router"

import type { Route } from "./+types/auth.callback"
import { createSupabaseServerClient } from "~/lib/supabase.server"

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url)
  const code = url.searchParams.get("code")
  const headers = new Headers()
  const supabase = createSupabaseServerClient(request, headers)

  if (code) {
    await supabase.auth.exchangeCodeForSession(code)
  }

  throw redirect("/app/new", { headers })
}

export default function AuthCallback() {
  return null
}
