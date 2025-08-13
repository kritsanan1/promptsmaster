import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import type { Prompt, ApiResponse } from '../types'

interface UsePromptsReturn {
  prompts: Prompt[]
  loading: boolean
  error: string | null
  addPrompt: (promptData: Omit<Prompt, 'id' | 'created_at' | 'updated_at'>) => Promise<ApiResponse<Prompt>>
  updatePrompt: (id: string, updates: Partial<Prompt>) => Promise<ApiResponse<Prompt>>
  refetch: () => Promise<void>
}

export function usePrompts(userId?: string): UsePromptsReturn {
  const [prompts, setPrompts] = useState<Prompt[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchPrompts = useCallback(async () => {
    if (!userId) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      const { data, error } = await supabase
        .from('prompts')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) throw error
      setPrompts(data || [])
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      setError(errorMessage)
      console.error('Error fetching prompts:', errorMessage)
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    fetchPrompts()

    // Subscribe to real-time updates
    const channel = supabase
      .channel('prompts')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'prompts', filter: `user_id=eq.${userId}` },
        () => {
          fetchPrompts()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchPrompts])

  const addPrompt = async (promptData: Omit<Prompt, 'id' | 'created_at' | 'updated_at'>): Promise<ApiResponse<Prompt>> => {
    try {
      const { data, error } = await supabase
        .from('prompts')
        .insert([{
          ...promptData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single()

      if (error) throw error

      // Update local state
      if (data) {
        setPrompts(prev => [data, ...prev])
      }

      return { data, error: null }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      console.error('Error adding prompt:', errorMessage)
      return { data: null, error: errorMessage }
    }
  }

  const updatePrompt = async (id: string, updates: Partial<Prompt>): Promise<ApiResponse<Prompt>> => {
    try {
      const { data, error } = await supabase
        .from('prompts')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      // Update local state
      if (data) {
        setPrompts(prev => prev.map(p => (p.id === id ? data : p)))
      }

      return { data, error: null }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      console.error('Error updating prompt:', errorMessage)
      return { data: null, error: errorMessage }
    }
  }

  return {
    prompts,
    loading,
    error,
    addPrompt,
    updatePrompt,
    refetch: fetchPrompts
  }
}