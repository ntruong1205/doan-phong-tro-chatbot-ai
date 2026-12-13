import { createContext } from 'react'
import type { Credentials, RegistrationPayload, User } from '../types/api'

export type AuthStatus = 'checking' | 'authenticated' | 'unauthenticated'

export interface AuthContextValue {
  status: AuthStatus
  user: User | null
  email: string | null
  accessToken: string | null
  sessionNotice: string | null
  login: (credentials: Credentials) => Promise<User>
  register: (payload: RegistrationPayload) => Promise<User>
  logout: () => void
  clearSessionNotice: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
