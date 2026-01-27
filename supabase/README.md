# Supabase schema and functions

This folder keeps Supabase database schema references and Edge Functions for the
Validated Opportunity app.

## Schema
- `schema.sql`: Canonical schema snapshot (tables + RLS policies).
- `migrations/`: Versioned migrations (apply in order).

## Edge Functions
- `functions/validate-painpoint`: Stores pain points, runs, and evidence.

## Required secrets (Supabase project)
- `SERVICE_ROLE_KEY`

Optional:
- `SUPABASE_AUTH_REDIRECT_URL` (used by the app UI)
