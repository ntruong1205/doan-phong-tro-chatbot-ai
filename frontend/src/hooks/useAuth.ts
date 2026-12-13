import { useContext } from 'react'
import { AuthContext } from '../contexts/authContextObject'
import type { AuthContextValue } from '../contexts/authContextObject'

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
