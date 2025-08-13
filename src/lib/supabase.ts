
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'your-supabase-url'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-supabase-anon-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      prompts: {
        Row: {
          id: string
          text: string
          performance_metrics: any
          sentiment_scores: any
          usage_data: any
          created_at: string
          updated_at: string
          user_id: string
        }
        Insert: {
          id?: string
          text: string
          performance_metrics?: any
          sentiment_scores?: any
          usage_data?: any
          created_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          id?: string
          text?: string
          performance_metrics?: any
          sentiment_scores?: any
          usage_data?: any
          updated_at?: string
        }
      }
      users: {
        Row: {
          id: string
          name: string
          email: string
          role: 'free' | 'premium' | 'admin'
          team_id?: string
          created_at: string
        }
        Insert: {
          id: string
          name: string
          email: string
          role?: 'free' | 'premium' | 'admin'
          team_id?: string
          created_at?: string
        }
        Update: {
          name?: string
          role?: 'free' | 'premium' | 'admin'
          team_id?: string
        }
      }
      ai_models: {
        Row: {
          id: string
          name: string
          compatibility_data: any
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          compatibility_data?: any
          created_at?: string
          updated_at?: string
        }
        Update: {
          name?: string
          compatibility_data?: any
          updated_at?: string
        }
      }
      teams: {
        Row: {
          id: string
          name: string
          members: string[]
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          members?: string[]
          created_at?: string
        }
        Update: {
          name?: string
          members?: string[]
        }
      }
    }
  }
}
