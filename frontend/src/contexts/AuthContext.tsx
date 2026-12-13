import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { ApiClientError, setUnauthorizedHandler } from '../services/apiClient'
import { authService } from '../services/authService'
import type { Credentials, RegistrationPayload, User } from '../types/api'
import { AuthContext } from './authContextObject'
import type { AuthContextValue, AuthStatus } from './authContextObject'

const AUTH_STORAGE_KEY = 'roomie_auth_session_v1'

interface StoredSession {
  accessToken: string
  email?: string
}

function readStoredSession(): StoredSession | null {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<StoredSession>
    if (typeof parsed.accessToken !== 'string' || !parsed.accessToken.trim()) {
      return null
    }
    return {
      accessToken: parsed.accessToken,
      email: typeof parsed.email === 'string' ? parsed.email : undefined,
    }
  } catch {
    return null
  }
}

function writeStoredSession(session: StoredSession | null) {
  try {
    if (!session) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY)
      return
    }
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session))
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const initialSession = useMemo(() => readStoredSession(), [])
  const [status, setStatus] = useState<AuthStatus>(
    initialSession ? 'checking' : 'unauthenticated',
  )
  const [user, setUser] = useState<User | null>(null)
  const [email, setEmail] = useState<string | null>(initialSession?.email ?? null)
  const [accessToken, setAccessToken] = useState<string | null>(
    initialSession?.accessToken ?? null,
  )
  const [sessionNotice, setSessionNotice] = useState<string | null>(null)

  useEffect(() => {
    setUnauthorizedHandler(() => {
      writeStoredSession(null)
      setAccessToken(null)
      setUser(null)
      setEmail(null)
      setStatus('unauthenticated')
      setSessionNotice('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')
    })
    return () => setUnauthorizedHandler(null)
  }, [])

  useEffect(() => {
    if (!initialSession?.accessToken) return undefined
    let active = true

    authService
      .getMe(initialSession.accessToken)
      .then((me) => {
        if (!active) return
        setUser(me)
        setStatus('authenticated')
      })
      .catch((error: unknown) => {
        if (!active) return
        writeStoredSession(null)
        setAccessToken(null)
        setUser(null)
        setEmail(null)
        setStatus('unauthenticated')

        if (error instanceof ApiClientError && error.status === 401) {
          setSessionNotice('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')
        }
      })

    return () => {
      active = false
    }
  }, [initialSession])

  const login = useCallback(async (credentials: Credentials): Promise<User> => {
    const normalizedEmail = credentials.email.trim().toLowerCase()
    const result = await authService.login({
      email: normalizedEmail,
      password: credentials.password,
    })

    // Confirm current identity/role via /me when token is issued
    const me = await authService.getMe(result.accessToken)

    writeStoredSession({ accessToken: result.accessToken, email: normalizedEmail })
    setAccessToken(result.accessToken)
    setEmail(normalizedEmail)
    setUser(me)
    setSessionNotice(null)
    setStatus('authenticated')
    return me
  }, [])

  const register = useCallback(async (payload: RegistrationPayload): Promise<User> => {
    return authService.register({
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
      role: payload.role,
    })
  }, [])

  const logout = useCallback(() => {
    writeStoredSession(null)
    setAccessToken(null)
    setUser(null)
    setEmail(null)
    setSessionNotice(null)
    setStatus('unauthenticated')
  }, [])

  const clearSessionNotice = useCallback(() => {
    setSessionNotice(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      email,
      accessToken,
      sessionNotice,
      login,
      register,
      logout,
      clearSessionNotice,
    }),
    [status, user, email, accessToken, sessionNotice, login, register, logout, clearSessionNotice],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
