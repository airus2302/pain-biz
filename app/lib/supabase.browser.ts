import { createBrowserClient } from "@supabase/ssr"

import type { Database } from "~/lib/database.types"

export interface SupabaseBrowserEnv {
  SUPABASE_URL: string
  SUPABASE_PUBLISHABLE_KEY: string
}

export function createSupabaseBrowserClient(env: SupabaseBrowserEnv) {
  return createBrowserClient<Database>(
    env.SUPABASE_URL,
    env.SUPABASE_PUBLISHABLE_KEY
  )
}
