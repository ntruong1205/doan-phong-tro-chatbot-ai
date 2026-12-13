import { useState } from 'react'
import { AlertCircle, Eye, EyeOff, Loader2, Lock, LogIn, Mail } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { AuthLayout } from '../../layouts/AuthLayout'
import { ApiClientError } from '../../services/apiClient'
import { getHomePathForRole } from '../../utils/authHelpers'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface LoginFieldErrors {
  email?: string
  password?: string
}

export function AuthPage() {
  const { login, sessionNotice, clearSessionNotice } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const validate = (): LoginFieldErrors => {
    const errors: LoginFieldErrors = {}
    const trimmedEmail = email.trim().toLowerCase()
    if (!trimmedEmail) {
      errors.email = 'Vui lòng nhập địa chỉ email.'
    } else if (trimmedEmail.length > 254 || !EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Địa chỉ email không đúng định dạng.'
    }

    if (!password) {
      errors.password = 'Vui lòng nhập mật khẩu.'
    } else if (password.length > 128) {
      errors.password = 'Mật khẩu tối đa 128 ký tự.'
    }
    return errors
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (submitting) return
    clearSessionNotice()
    setFormError(null)

    const errors = validate()
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    try {
      const authenticatedUser = await login({ email, password })
      const fromLocation = (location.state as { from?: { pathname?: string } } | null)?.from
      const fallbackPath = getHomePathForRole(authenticatedUser.role)
      const target =
        fromLocation?.pathname && fromLocation.pathname !== '/auth' && fromLocation.pathname !== '/login'
          ? fromLocation.pathname
          : fallbackPath
      navigate(target, { replace: true })
    } catch (error: unknown) {
      if (error instanceof ApiClientError) {
        if (error.code === 'INVALID_CREDENTIALS' || error.status === 401) {
          setFormError('Email hoặc mật khẩu không đúng.')
        } else if (error.isUnavailable) {
          setFormError('Hệ thống đăng nhập tạm thời gián đoạn. Vui lòng thử lại sau ít phút.')
        } else {
          setFormError(error.message)
        }
      } else {
        setFormError('Không thể hoàn tất đăng nhập. Vui lòng thử lại.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      size="login"
      title="Đăng nhập Roomie"
      subtitle="Nhập email và mật khẩu để tiếp tục vào tài khoản của bạn."
    >
      {sessionNotice ? (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-[12px] bg-[#FEF3C7] px-4 py-3 text-[13px] text-[#92400E]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{sessionNotice}</span>
        </div>
      ) : null}

      {formError ? (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-[12px] bg-[#FEE2E2] px-4 py-3 text-[13px] text-[#B91C1C]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="login-email" className="block text-[13px] font-semibold text-[#0F172A]">
            Email
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }))
              }}
              placeholder="tenban@email.com"
              className={`h-11 w-full rounded-[12px] border bg-[#F8FAFC] pl-10 pr-4 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                fieldErrors.email
                  ? 'border-[#B91C1C]/60 focus:border-[#B91C1C] focus:ring-[#B91C1C]/20'
                  : 'border-[#E2E8F0] focus:border-[#2457D6] focus:ring-[#2457D6]/20'
              }`}
            />
          </div>
          {fieldErrors.email ? (
            <p className="mt-1.5 text-[12.5px] font-medium text-[#B91C1C]">{fieldErrors.email}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="login-password" className="block text-[13px] font-semibold text-[#0F172A]">
            Mật khẩu
          </label>
          <div className="relative mt-1.5">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }))
                }
              }}
              placeholder="Nhập mật khẩu của bạn"
              className={`h-11 w-full rounded-[12px] border bg-[#F8FAFC] pl-10 pr-11 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                fieldErrors.password
                  ? 'border-[#B91C1C]/60 focus:border-[#B91C1C] focus:ring-[#B91C1C]/20'
                  : 'border-[#E2E8F0] focus:border-[#2457D6] focus:ring-[#2457D6]/20'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#64748B] hover:bg-[#E2E8F0]/60 hover:text-[#0F172A]"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {fieldErrors.password ? (
            <p className="mt-1.5 text-[12.5px] font-medium text-[#B91C1C]">
              {fieldErrors.password}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-1 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[12px] bg-[#2457D6] px-6 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#1D46B3] disabled:cursor-not-allowed disabled:opacity-65"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Đang đăng nhập...</span>
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" />
              <span>Đăng nhập</span>
            </>
          )}
        </button>
      </form>

      <div className="mt-5 border-t border-[#F1F5F9] pt-4 text-center text-[13.5px] text-[#64748B]">
        Chưa có tài khoản?{' '}
        <Link to="/register" className="font-semibold text-[#2457D6] hover:underline">
          Đăng ký tài khoản mới
        </Link>
      </div>
    </AuthLayout>
  )
}
