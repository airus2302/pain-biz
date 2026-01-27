import { data, Outlet } from "react-router"

import type { Route } from "./+types/app"
import { requireUser } from "~/lib/auth.server"

export function loader({ request }: Route.LoaderArgs) {
  return requireUser(request).then(({ userId, headers }) =>
    data({ userId }, { headers })
  )
}

export function action({}: Route.ActionArgs) {
  return { ok: true }
}

export default function AppLayout() {
  return <Outlet />
}
