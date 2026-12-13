import type { ChatConversationSummary, ChatMessage, ChatSendRequest, ChatSendResponse } from '../types/chat'
import type { Listing } from '../types/api'
import { extractValidRentFiltersFromText } from '../utils/chatHelpers'
import { apiRequest } from './apiClient'

type CatalogItem = { id: string; name: string }
type HistoryRow = { id: string; message: string; role: 'student' | 'assistant'; createdAt: string }

const normalize = (text: string) => text.toLowerCase().normalize('NFD')
  .replace(/\p{M}/gu, '').replaceAll('đ', 'd').replaceAll('wi-fi', 'wifi').replaceAll('may lanh', 'dieu hoa')

async function publicSearch(message: string): Promise<ChatSendResponse> {
  const text = normalize(message)
  const base = { conversationId: null }
  if (/^(luu|bao cao|xac nhan|lien he)\b/.test(text)) {
    return { ...base, reply: 'Hãy đăng nhập bằng tài khoản sinh viên để thực hiện thao tác này.' }
  }
  const [areas, amenities] = await Promise.all([
    apiRequest<CatalogItem[]>('/areas', { method: 'GET' }),
    apiRequest<CatalogItem[]>('/amenities', { method: 'GET' }),
  ])
  const filters = extractValidRentFiltersFromText(message)
  if (filters.maxRent && /\bduoi\b/.test(text)) filters.maxRent = String(Number(filters.maxRent) - 1)
  if (filters.minRent && /\btren\b/.test(text)) filters.minRent = String(Number(filters.minRent) + 1)
  const area = areas.find(row => text.includes(normalize(row.name)))
  if (area) filters.areaId = area.id
  const ids = amenities.filter(row => text.includes(normalize(row.name))).map(row => row.id)
  if (ids.length) filters.amenityIds = ids.join(',')
  const query = new URLSearchParams({ ...filters })
  if (text.includes('studio')) query.set('roomType', 'studio')
  if (text.includes('chung cu')) query.set('roomType', 'apartment')
  if (text.includes('o ghep')) query.set('roomType', 'shared')
  const size = text.match(/(\d+)\s*m[2²]/)
  if (size) query.set('minSize', size[1])
  if (!query.size && !/^(tim )?phong( tro)?$/.test(text)) {
    return { ...base, reply: 'Bạn muốn tìm phòng ở khu vực nào, giá bao nhiêu hoặc cần tiện ích gì?' }
  }
  query.set('pageSize', '5')
  const rooms = await apiRequest<Listing[]>('/listings?' + query.toString(), { method: 'GET' })
  const reply = rooms.length ? 'Mình tìm thấy ' + rooms.length + ' phòng phù hợp.'
    : 'Chưa có phòng công khai phù hợp. Bạn có thể thử mức giá hoặc khu vực khác.'
  return { ...base, reply, rooms, searchFilters: filters }
}

export const chatService = {
  async listConversations(token: string): Promise<ChatConversationSummary[]> {
    const rows = await apiRequest<{ id: string; updatedAt: string }[]>('/chat/conversations', { token })
    return rows.map((row, i) => ({
      id: row.id, title: 'Cuộc trò chuyện ' + (rows.length - i),
      updatedAt: new Date(row.updatedAt).toLocaleString('vi-VN'),
    }))
  },

  async history(id: string, token: string): Promise<ChatMessage[]> {
    const rows = await apiRequest<HistoryRow[]>('/chat/conversations/' + encodeURIComponent(id) + '/messages', { token })
    return rows.map(row => ({
      id: row.id, content: row.message, role: row.role === 'student' ? 'user' : 'assistant',
      status: 'sent', createdAt: new Date(row.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    }))
  },

  async sendMessage(request: ChatSendRequest, token?: string | null): Promise<ChatSendResponse> {
    if (!token) return publicSearch(request.message)
    return apiRequest<ChatSendResponse>('/chat/messages', {
      method: 'POST', token, body: { ...request, conversationId: request.conversationId ?? undefined },
    })
  },
}
