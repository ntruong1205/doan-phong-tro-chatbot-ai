import { useState } from 'react'
import {
  AlertCircle,
  Building2,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { AuthLayout } from '../../layouts/AuthLayout'
import { ApiClientError } from '../../services/apiClient'
import { RegisterRole } from '../../types/api'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface RegisterFieldErrors {
  email?: string
  password?: string
  confirmPassword?: string
}

const ROLE_CARDS = [
  {
    value: RegisterRole.Student,
    title: 'Sinh viên',
    description: 'Tìm phòng trọ, lưu phòng và liên hệ chủ trọ.',
    Icon: GraduationCap,
  },
  {
    value: RegisterRole.Landlord,
    title: 'Chủ trọ',
    description: 'Đăng tin cho thuê và quản lý phòng trống.',
    Icon: Building2,
  },
] as const

export function RegisterPage() {
  const { register } = useAuth()
  const [searchParams] = useSearchParams()
  const initialRole =
    searchParams.get('role') === RegisterRole.Landlord
      ? RegisterRole.Landlord
      : RegisterRole.Student

  const [role, setRole] = useState<RegisterRole>(initialRole)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [createdRole, setCreatedRole] = useState<RegisterRole | null>(null)

  const hasMinLength = password.length >= 15
  const hasMaxLength = password.length > 0 && password.length <= 128
  const exceedsMaxLength = password.length > 128

  const validate = (): RegisterFieldErrors => {
    const errors: RegisterFieldErrors = {}
    const trimmedEmail = email.trim().toLowerCase()

    if (!trimmedEmail) {
      errors.email = 'Vui lòng nhập địa chỉ email.'
    } else if (trimmedEmail.length > 254 || !EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Địa chỉ email không đúng định dạng.'
    }

    if (!password) {
      errors.password = 'Vui lòng nhập mật khẩu.'
    } else if (password.length < 15) {
      errors.password = 'Mật khẩu phải có tối thiểu 15 ký tự.'
    } else if (password.length > 128) {
      errors.password = 'Mật khẩu tối đa 128 ký tự.'
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Vui lòng xác nhận lại mật khẩu.'
    } else if (confirmPassword !== password) {
      errors.confirmPassword = 'Mật khẩu xác nhận chưa trùng khớp.'
    }

    return errors
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (submitting) return
    setFormError(null)

    const errors = validate()
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    try {
      await register({ email, password, role })
      setCreatedRole(role)
    } catch (error: unknown) {
      if (error instanceof ApiClientError) {
        if (error.details && error.details.length > 0) {
          const nextFieldErrors: RegisterFieldErrors = {}
          for (const detail of error.details) {
            if (detail.field === 'email') nextFieldErrors.email = detail.issue
            if (detail.field === 'password') nextFieldErrors.password = detail.issue
          }
          if (Object.keys(nextFieldErrors).length > 0) {
            setFieldErrors((prev) => ({ ...prev, ...nextFieldErrors }))
          }
        }
        if (error.code === 'EMAIL_ALREADY_REGISTERED' || error.status === 409) {
          setFieldErrors((prev) => ({
            ...prev,
            email: 'Email này đã được đăng ký trước đó.',
          }))
          setFormError('Email này đã có tài khoản trên hệ thống.')
        } else if (error.isUnavailable) {
          setFormError('Hệ thống đăng ký tạm thời gián đoạn. Vui lòng thử lại sau ít phút.')
        } else {
          setFormError(error.message)
        }
      } else {
        setFormError('Không thể hoàn tất đăng ký. Vui lòng thử lại.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (createdRole) {
    return (
      <AuthLayout
        size="register"
        title="Đăng ký thành công"
        subtitle="Tài khoản Roomie của bạn đã được tạo. Bạn có thể đăng nhập ngay bây giờ."
      >
        <div className="rounded-[16px] bg-[#EFF6FF] p-5">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2457D6] text-white">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[15px] font-bold text-[#0F172A]">
                Tài khoản {createdRole === RegisterRole.Student ? 'Sinh viên' : 'Chủ trọ'} đã sẵn sàng
              </p>
              <p className="text-[13px] text-[#475569]">{email.trim().toLowerCase()}</p>
            </div>
          </div>

          <Link
            to="/auth"
            className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-[12px] bg-[#2457D6] px-6 text-[14px] font-semibold text-white hover:bg-[#1D46B3]"
          >
            Đi tới trang đăng nhập
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      size="register"
      title="Tạo tài khoản Roomie"
      subtitle="Chọn vai trò và điền thông tin để bắt đầu sử dụng Roomie."
    >
      {formError ? (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-[12px] bg-[#FEE2E2] px-4 py-3 text-[13px] text-[#B91C1C]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <div>
          <span className="block text-[13px] font-semibold text-[#0F172A]">Vai trò tài khoản</span>
          <div className="mt-1.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {ROLE_CARDS.map(({ value, title, description, Icon }) => {
              const selected = role === value
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRole(value)}
                  aria-pressed={selected}
                  className={`flex flex-col items-start rounded-[14px] border p-3.5 text-left transition-all ${
                    selected
                      ? 'border-[#2457D6] bg-[#EFF6FF]/85 ring-1 ring-[#2457D6]'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#CBD5E1] hover:bg-white'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] ${
                          selected ? 'bg-[#2457D6] text-white' : 'bg-white text-[#2457D6]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="text-[14px] font-bold text-[#0F172A]">{title}</span>
                    </div>
                    <span
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        selected
                          ? 'border-[#2457D6] bg-[#2457D6] text-white'
                          : 'border-[#CBD5E1] bg-white text-transparent'
                      }`}
                    >
                      <Check className="h-3 w-3" />
                    </span>
                  </div>
                  <p className="mt-2 text-[12px] leading-snug text-[#64748B]">{description}</p>
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <label htmlFor="register-email" className="block text-[13px] font-semibold text-[#0F172A]">
            Email
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }))
              }}
              placeholder={
                role === RegisterRole.Landlord
                  ? 'chutro@phongtro.vn'
                  : 'sinhvien@university.edu.vn'
              }
              className={`h-11 w-full rounded-[12px] border bg-[#F8FAFC] pl-10 pr-4 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                fieldErrors.email
                  ? 'border-[#B91C1C]/60 focus:border-[#B91C1C] focus:ring-[#B91C1C]/20'
                  : 'border-[#E2E8F0] focus:border-[#2457D6] focus:ring-[#2457D6]/20'
              }`}
            />
          </div>
          {fieldErrors.email ? (
            <p className="mt-1 text-[12.5px] font-medium text-[#B91C1C]">{fieldErrors.email}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="register-password"
            className="block text-[13px] font-semibold text-[#0F172A]"
          >
            Mật khẩu
          </label>
          <div className="relative mt-1.5">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }))
                }
              }}
              placeholder="Tối thiểu 15 ký tự"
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

          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[12px]">
            <span
              className={`inline-flex items-center gap-1.5 ${
                hasMinLength ? 'font-semibold text-[#0F766E]' : 'text-[#64748B]'
              }`}
            >
              {hasMinLength ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-[#0F766E]" />
              ) : (
                <span className="h-1.5 w-1.5 rounded-full bg-[#94A3B8]" />
              )}
              <span>Từ 15 ký tự ({password.length}/15)</span>
            </span>
            <span
              className={`inline-flex items-center gap-1.5 ${
                exceedsMaxLength
                  ? 'font-semibold text-[#B91C1C]'
                  : hasMaxLength
                    ? 'font-semibold text-[#0F766E]'
                    : 'text-[#64748B]'
              }`}
            >
              {hasMaxLength ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-[#0F766E]" />
              ) : (
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    exceedsMaxLength ? 'bg-[#B91C1C]' : 'bg-[#94A3B8]'
                  }`}
                />
              )}
              <span>Tối đa 128 ký tự</span>
            </span>
          </div>

          {fieldErrors.password ? (
            <p className="mt-1 text-[12.5px] font-medium text-[#B91C1C]">
              {fieldErrors.password}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="register-confirm-password"
            className="block text-[13px] font-semibold text-[#0F172A]"
          >
            Xác nhận mật khẩu
          </label>
          <div className="relative mt-1.5">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              id="register-confirm-password"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value)
                if (fieldErrors.confirmPassword) {
                  setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }))
                }
              }}
              placeholder="Nhập lại mật khẩu"
              className={`h-11 w-full rounded-[12px] border bg-[#F8FAFC] pl-10 pr-11 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                fieldErrors.confirmPassword
                  ? 'border-[#B91C1C]/60 focus:border-[#B91C1C] focus:ring-[#B91C1C]/20'
                  : 'border-[#E2E8F0] focus:border-[#2457D6] focus:ring-[#2457D6]/20'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={showConfirm ? 'Ẩn mật khẩu xác nhận' : 'Hiện mật khẩu xác nhận'}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#64748B] hover:bg-[#E2E8F0]/60 hover:text-[#0F172A]"
            >
              {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {fieldErrors.confirmPassword ? (
            <p className="mt-1 text-[12.5px] font-medium text-[#B91C1C]">
              {fieldErrors.confirmPassword}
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
              <span>Đang tạo tài khoản...</span>
            </>
          ) : (
            <span>Đăng ký tài khoản</span>
          )}
        </button>
      </form>

      <div className="mt-4 border-t border-[#F1F5F9] pt-4 text-center text-[13.5px] text-[#64748B]">
        Đã có tài khoản?{' '}
        <Link to="/auth" className="font-semibold text-[#2457D6] hover:underline">
          Đăng nhập
        </Link>
      </div>
    </AuthLayout>
  )
}
