# Supabase schema and functions

This folder keeps Supabase database schema references and Edge Functions for the
Validated Opportunity app.

## Schema
- `schema.sql`: Canonical schema snapshot (tables + RLS policies).
- `migrations/`: Versioned migrations (apply in order).

Schema notes:
- `ideas.status`: enum-style values `new`, `researching`, `validating`, `paused`, `archived`
- `pain_points.context_jsonb`: structured guide responses (frequency, current_workaround, cost_or_risk, payer)

## Edge Functions
- `functions/validate-painpoint`: Stores pain points, runs, and evidence.

## Required secrets (Supabase project)
- `SERVICE_ROLE_KEY`
 - `EVIDENCE_PROVIDER` (default: `kr-news`)

Optional (Perplexity fallback)
- `PERPLEXITY_API_KEY`
- `PERPLEXITY_MODEL` (default: `sonar`)

Optional:
- `SUPABASE_AUTH_REDIRECT_URL` (used by the app UI)
