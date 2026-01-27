import { redirect } from "react-router"

import { createSupabaseServerClient } from "~/lib/supabase.server"

export interface AuthResult {
  userId: string
  headers: Headers
  supabase: ReturnType<typeof createSupabaseServerClient>
}

export async function requireUser(request: Request) {
  const headers = new Headers()
  const supabase = createSupabaseServerClient(request, headers)
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw redirect("/login", { headers })
  }

  return { userId: user.id, headers, supabase }
}

export async function getUserOptional(request: Request) {
  const headers = new Headers()
  const supabase = createSupabaseServerClient(request, headers)
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return { user, headers, supabase }
}
