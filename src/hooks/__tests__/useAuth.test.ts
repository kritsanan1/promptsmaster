
import { renderHook, waitFor } from '@testing-library/react'
import { vi, describe, it, expect, beforeEach } from 'vitest'
import { useAuth } from '../useAuth'
import { supabase } from '../../lib/supabase'

vi.mock('../../lib/supabase')

describe('useAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('initializes with loading state', () => {
    vi.mocked(supabase.auth.onAuthStateChange).mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    } as any)
    
    const { result } = renderHook(() => useAuth())
    
    expect(result.current.loading).toBe(true)
    expect(result.current.user).toBe(null)
  })

  it('handles sign in', async () => {
    const mockSignIn = vi.fn().mockResolvedValue({ 
      data: { user: { id: '1', email: 'test@example.com' } }, 
      error: null 
    })
    
    vi.mocked(supabase.auth.signInWithPassword).mockImplementation(mockSignIn)
    vi.mocked(supabase.auth.onAuthStateChange).mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    } as any)
    
    const { result } = renderHook(() => useAuth())
    
    await result.current.signIn('test@example.com', 'password')
    
    expect(mockSignIn).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password'
    })
  })

  it('handles sign out', async () => {
    const mockSignOut = vi.fn().mockResolvedValue({ error: null })
    
    vi.mocked(supabase.auth.signOut).mockImplementation(mockSignOut)
    vi.mocked(supabase.auth.onAuthStateChange).mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    } as any)
    
    const { result } = renderHook(() => useAuth())
    
    await result.current.signOut()
    
    expect(mockSignOut).toHaveBeenCalled()
  })
})
