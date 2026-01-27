export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          user_id: string
          job_role: string | null
          industry: string | null
          team_size: string | null
          region: string | null
          tools: string[] | null
          plan: string | null
          created_at: string | null
        }
        Insert: {
          user_id: string
          job_role?: string | null
          industry?: string | null
          team_size?: string | null
          region?: string | null
          tools?: string[] | null
          plan?: string | null
          created_at?: string | null
        }
        Update: {
          job_role?: string | null
          industry?: string | null
          team_size?: string | null
          region?: string | null
          tools?: string[] | null
          plan?: string | null
        }
        Relationships: []
      }
      pain_points: {
        Row: {
          id: string
          user_id: string
          raw_text: string
          normalized_problem: string | null
          context_jsonb: Record<string, unknown> | null
          created_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          raw_text: string
          normalized_problem?: string | null
          context_jsonb?: Record<string, unknown> | null
          created_at?: string | null
        }
        Update: {
          raw_text?: string
          normalized_problem?: string | null
          context_jsonb?: Record<string, unknown> | null
        }
        Relationships: []
      }
      ideas: {
        Row: {
          id: string
          user_id: string
          title: string
          summary: string | null
          tags: string[] | null
          status: string | null
          created_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          summary?: string | null
          tags?: string[] | null
          status?: string | null
          created_at?: string | null
        }
        Update: {
          title?: string
          summary?: string | null
          tags?: string[] | null
          status?: string | null
        }
        Relationships: []
      }
      validation_runs: {
        Row: {
          id: string
          user_id: string
          pain_point_id: string
          idea_id: string | null
          scores: Record<string, number> | null
          grade: string | null
          created_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          pain_point_id: string
          idea_id?: string | null
          scores?: Record<string, number> | null
          grade?: string | null
          created_at?: string | null
        }
        Update: {
          idea_id?: string | null
          scores?: Record<string, number> | null
          grade?: string | null
        }
        Relationships: []
      }
      evidence: {
        Row: {
          id: string
          run_id: string
          dimension: string
          source_name: string
          source_url: string | null
          snippet: string | null
          metric_jsonb: Record<string, unknown> | null
          collected_at: string | null
        }
        Insert: {
          id?: string
          run_id: string
          dimension: string
          source_name: string
          source_url?: string | null
          snippet?: string | null
          metric_jsonb?: Record<string, unknown> | null
          collected_at?: string | null
        }
        Update: {
          dimension?: string
          source_name?: string
          source_url?: string | null
          snippet?: string | null
          metric_jsonb?: Record<string, unknown> | null
        }
        Relationships: []
      }
      usage_counters: {
        Row: {
          user_id: string
          yyyymm: string
          runs_count: number | null
        }
        Insert: {
          user_id: string
          yyyymm: string
          runs_count?: number | null
        }
        Update: {
          runs_count?: number | null
        }
        Relationships: []
      }
    }
    Views: {}
    Functions: {}
    Enums: {}
    CompositeTypes: {}
  }
}
