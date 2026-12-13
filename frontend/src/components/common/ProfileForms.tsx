import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { apiRequest } from '../../services/apiClient'

export function ProfileForms() {
  const { user, accessToken, logout } = useAuth()
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  if (!accessToken) return null

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    if (values.newPassword && values.newPassword !== values.repeat) return setNotice('Mật khẩu nhập lại chưa khớp.')
    delete values.repeat
    setBusy(true)
    try {
      await apiRequest(values.newPassword ? '/me/password' : '/me', { method: 'PATCH', token: accessToken, body: values })
      if (values.newPassword) logout()
      else setNotice('Đã cập nhật tên hiển thị.')
    } catch (err) { setNotice(err instanceof Error ? err.message : 'Không thể lưu thay đổi.') }
    finally { setBusy(false) }
  }
  const field = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5'
  const btn = 'rounded-xl bg-blue-700 px-4 py-2.5 font-medium text-white disabled:opacity-50'
  return <div className="mt-4 space-y-5 text-sm">
    <form onSubmit={submit} className="space-y-3">
      <label className="block font-semibold">Tên hiển thị
        <input className={field + ' mt-2'} required maxLength={80} name="displayName" defaultValue={user?.displayName} />
      </label>
      <button disabled={busy} className={btn}>Lưu hồ sơ</button>
    </form>
    <form onSubmit={submit} className="space-y-3 border-t border-slate-200 pt-4">
      <input className={field} required name="currentPassword" type="password" autoComplete="current-password" aria-label="Mật khẩu hiện tại" placeholder="Mật khẩu hiện tại" />
      <input className={field} required minLength={15} maxLength={128} name="newPassword" type="password" autoComplete="new-password" aria-label="Mật khẩu mới" placeholder="Mật khẩu mới (15–128 ký tự)" />
      <input className={field} required name="repeat" type="password" autoComplete="new-password" aria-label="Nhập lại mật khẩu" placeholder="Nhập lại mật khẩu mới" />
      <p className="text-slate-600">Sau khi đổi mật khẩu, bạn cần đăng nhập lại trên mọi thiết bị.</p>
      <button disabled={busy} className={btn}>Đổi mật khẩu</button>
    </form>
    <p role="status">{notice}</p>
  </div>
}
