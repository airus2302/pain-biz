import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("pricing", "routes/pricing.tsx"),
  route("login", "routes/login.tsx"),
  route("onboarding", "routes/onboarding.tsx"),
  route("logout", "routes/logout.tsx"),
  route("auth/callback", "routes/auth.callback.tsx"),
  route("app", "routes/app.tsx", [
    route("new", "routes/app/new.tsx"),
    route("results/:runId", "routes/app/results.$runId.tsx"),
    route("backlog", "routes/app/backlog.tsx"),
    route("idea/:ideaId", "routes/app/idea.$ideaId.tsx"),
    route(
      "idea/:ideaId/competition",
      "routes/app/idea.$ideaId.competition.tsx"
    ),
    route(
      "idea/:ideaId/discovery",
      "routes/app/idea.$ideaId.discovery.tsx"
    ),
    route("settings", "routes/app/settings.tsx"),
  ]),
] satisfies RouteConfig;
