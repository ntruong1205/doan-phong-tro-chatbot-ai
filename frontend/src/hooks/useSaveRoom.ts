import { useState } from 'react'
import { useAuth } from './useAuth'
import { apiRequest } from '../services/apiClient'

export function useSaveRoom(id?: string) {
  const { user, accessToken } = useAuth()
  const [notice, setNotice] = useState<{ key: string; text: string }>()
  const key = user?.id + '/' + id
  const save = async () => {
    if (!id) return
    if (!accessToken || user?.role !== 'student') {
      setNotice({key, text: 'Vui lòng đăng nhập tài khoản sinh viên để lưu phòng.'})
      return
    }
    try {
      await apiRequest('/favorites/' + id, { token: accessToken, method: 'POST' })
      setNotice({key, text: 'Đã lưu vào Phòng đã lưu.'})
    } catch { setNotice({key, text: 'Không thể lưu phòng. Vui lòng thử lại.'}) }
  }
  return { save, favoriteHint: notice?.key === key ? notice.text : '' }
}
