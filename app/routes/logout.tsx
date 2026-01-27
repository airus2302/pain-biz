import { redirect } from "react-router"

import type { Route } from "./+types/logout"
import { createSupabaseServerClient } from "~/lib/supabase.server"

export function loader({}: Route.LoaderArgs) {
  return { ok: true }
}

export async function action({ request }: Route.ActionArgs) {
  const headers = new Headers()
  const supabase = createSupabaseServerClient(request, headers)
  await supabase.auth.signOut()
  throw redirect("/login", { headers })
}

export default function Logout() {
  return null
}
