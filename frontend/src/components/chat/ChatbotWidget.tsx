import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  History,
  LogIn,
  RotateCcw,
  Send,
  SquarePen,
  X,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { apiRequest, ApiClientError } from '../../services/apiClient'
import { chatService } from '../../services/chatService'
import type { ChatConversationSummary, ChatMessage } from '../../types/chat'
import { UserRole } from '../../types/api'
import type { Listing } from '../../types/api'
import {
  buildRoomsFallbackUrl,
  extractValidRentFiltersFromText,
  ROOMIE_AI_SUGGESTED_PROMPTS,
} from '../../utils/chatHelpers'
import { ConfirmDialog } from '../common/ConfirmDialog'
import { ViolationReportModal } from '../listings/ViolationReportModal'
import { ChatRoomRecommendationCard } from './ChatRoomRecommendationCard'
import { RoomieAILogo } from './RoomieAILogo'
import { SafeMarkdown } from './SafeMarkdown'

interface ChatbotWidgetProps {
  isOpen: boolean
  onToggle: () => void
  onClose: () => void
}

const SESSION_STORAGE_KEY = 'roomie_chat_guest_v2'

function loadSessionMessages(): ChatMessage[] {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is ChatMessage =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as ChatMessage).id === 'string' &&
        ((item as ChatMessage).role === 'user' || (item as ChatMessage).role === 'assistant') &&
        typeof (item as ChatMessage).content === 'string',
    )
  } catch {
    return []
  }
}

function saveSessionMessages(messages: ChatMessage[]) {
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(messages))
  } catch {
    // Ignore storage quota or private mode failures
  }
}

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function formatTimeNow(): string {
  return new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
}

export function ChatbotWidget(props: ChatbotWidgetProps) {
  const { user } = useAuth()
  return <ChatSession key={user?.id ?? 'guest'} {...props} />
}

function ChatSession({ isOpen, onToggle, onClose }: ChatbotWidgetProps) {
  const { status: authStatus, user, accessToken } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const [messages, setMessages] = useState<ChatMessage[]>(() => user ? [] : loadSessionMessages())
  const [draft, setDraft] = useState('')
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [isSending, setIsSending] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [showNewMessageJump, setShowNewMessageJump] = useState(false)

  // Logged-in conversation history drawer state
  const [historyOpen, setHistoryOpen] = useState(false)
  const [historyItems, setHistoryItems] = useState<ChatConversationSummary[]>([])
  const [historyNotice, setHistoryNotice] = useState<string | null>(null)
  const [historyLoading, setHistoryLoading] = useState(false)

  // Interactive permission & confirmation states
  const [authNotice, setAuthNotice] = useState<string | null>(null)
  const [actionNotice, setActionNotice] = useState<string | null>(null)
  const [saveConfirmListing, setSaveConfirmListing] = useState<Listing | null>(null)
  const [reportListing, setReportListing] = useState<Listing | null>(null)

  const scrollContainerRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLTextAreaElement | null>(null)
  const isNearBottomRef = useRef(true)
  const lastSubmittedRef = useRef<string | null>(null)
  const copyTimerRef = useRef<number | null>(null)

  const isAuthenticated = authStatus === 'authenticated' && Boolean(user)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!user) saveSessionMessages(messages.filter(msg => msg.status !== 'pending'))
  }, [messages, user])

  useEffect(() => {
    if (!isOpen) return undefined
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !saveConfirmListing && !reportListing) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose, saveConfirmListing, reportListing])

  useEffect(() => {
    if (!isOpen) return
    const timer = window.setTimeout(() => {
      inputRef.current?.focus()
    }, 60)
    return () => window.clearTimeout(timer)
  }, [isOpen])

  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    const maxHeight = 112
    const nextHeight = Math.min(el.scrollHeight, maxHeight)
    el.style.height = `${nextHeight}px`
    el.style.overflowY = el.scrollHeight > maxHeight ? 'auto' : 'hidden'
  }, [draft, isOpen])

  const scrollToBottom = (force = false) => {
    const el = scrollContainerRef.current
    if (!el) return
    if (!force && !isNearBottomRef.current) {
      setShowNewMessageJump(true)
      return
    }
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({
      top: el.scrollHeight,
      behavior: prefersReducedMotion || force ? 'auto' : 'smooth',
    })
    setShowNewMessageJump(false)
  }

  useEffect(() => {
    if (isOpen && messages.length > 0) {
      scrollToBottom(false)
    }
  }, [messages, isOpen])

  const handleScroll = () => {
    const el = scrollContainerRef.current
    if (!el) return
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    const nearBottom = distanceFromBottom < 72
    isNearBottomRef.current = nearBottom
    if (nearBottom && showNewMessageJump) {
      setShowNewMessageJump(false)
    }
  }

  const dispatchQuery = async (text: string, isRetry = false) => {
    const trimmed = text.trim()
    if (!trimmed || isSending) return
    if (!isRetry && lastSubmittedRef.current === trimmed) {
      const lastMsg = messages[messages.length - 1]
      if (lastMsg && lastMsg.role === 'user' && lastMsg.content === trimmed) return
    }

    setAuthNotice(null)
    setActionNotice(null)

    const extractedFilters = extractValidRentFiltersFromText(trimmed)
    lastSubmittedRef.current = trimmed
    isNearBottomRef.current = true

    if (!isRetry) {
      const userMsg: ChatMessage = {
        id: createId('user'),
        role: 'user',
        content: trimmed,
        createdAt: formatTimeNow(),
        status: 'sent',
      }
      setMessages((prev) => [...prev, userMsg])
      setDraft('')
    }

    const pendingAssistantId = createId('ai')
    const pendingMsg: ChatMessage = {
      id: pendingAssistantId,
      role: 'assistant',
      content: '',
      createdAt: formatTimeNow(),
      status: 'pending',
      searchFilters: extractedFilters,
    }
    setMessages((prev) => [...prev, pendingMsg])
    setIsSending(true)

    try {
      const response = await chatService.sendMessage(
        { conversationId, message: trimmed },
        user?.role === UserRole.Student ? accessToken : null,
      )
      setConversationId(response.conversationId)
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === pendingAssistantId
            ? {
                ...msg,
                status: 'sent',
                content: response.reply,
                rooms: response.rooms,
                searchFilters: response.searchFilters ?? extractedFilters,
                actionIntent: response.actionIntent,
              }
            : msg,
        ),
      )
    } catch (error: unknown) {
      const isUnavailable =
        (error instanceof ApiClientError && error.isUnavailable)
      const isRateLimited = error instanceof ApiClientError && error.status === 429
      const isTimeout = error instanceof ApiClientError && error.code === 'REQUEST_TIMEOUT'

      const friendlyContent = isRateLimited
        ? 'Bạn đang gửi yêu cầu khá nhanh. Vui lòng đợi một chút rồi thử gửi lại hoặc chuyển sang trang Tìm phòng.'
        : isTimeout
          ? 'Trợ lý phản hồi chậm hơn dự kiến. Bạn có thể bấm Gửi lại hoặc chuyển sang trang Tìm phòng.'
          : isUnavailable
            ? 'Không kết nối được máy chủ Roomie. Vui lòng thử lại.'
            : error instanceof ApiClientError ? error.message : 'Kết nối trợ lý đang gặp gián đoạn. Bạn có thể thử gửi lại hoặc chuyển sang trang Tìm phòng để tiếp tục tra cứu.'

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === pendingAssistantId
            ? {
                ...msg,
                status: isUnavailable ? 'unavailable' : 'error',
                content: friendlyContent,
                errorMessage: trimmed,
                searchFilters: extractedFilters,
              }
            : msg,
        ),
      )
    } finally {
      setIsSending(false)
    }
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    void dispatchQuery(draft, false)
  }

  const handleTextareaKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      void dispatchQuery(draft, false)
    }
  }

  const handleRetry = (failedMsg: ChatMessage) => {
    if (!failedMsg.errorMessage || isSending) return
    setMessages((prev) => prev.filter((msg) => msg.id !== failedMsg.id))
    void dispatchQuery(failedMsg.errorMessage, true)
  }

  const handleNewConversation = () => {
    setDraft('')
    setMessages([])
    setConversationId(null)
    setAuthNotice(null)
    setActionNotice(null)
    setHistoryOpen(false)
    lastSubmittedRef.current = null
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY)
    } catch {
      // Ignore
    }
    inputRef.current?.focus()
  }

  const handleSelectSuggestion = (promptText: string) => {
    setDraft(promptText)
    inputRef.current?.focus()
  }

  const handleCopyMessage = async (msgId: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content)
      setCopiedId(msgId)
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedId((current) => (current === msgId ? null : current))
        copyTimerRef.current = null
      }, 1800)
    } catch {
      // Clipboard unsupported
    }
  }

  const handleToggleHistory = async () => {
    const nextOpen = !historyOpen
    setHistoryOpen(nextOpen)
    if (!nextOpen || !accessToken) return

    setHistoryItems([])
    setHistoryLoading(true)
    setHistoryNotice(null)
    try {
      const list = await chatService.listConversations(accessToken)
      setHistoryItems(list)
    } catch (error: unknown) {
      setHistoryNotice(
        error instanceof Error
          ? error.message
          : 'Lịch sử hội thoại chưa khả dụng vào lúc này.',
      )
    } finally {
      setHistoryLoading(false)
    }
  }

  const openHistory = async (id: string) => {
    if (!accessToken || isSending) return
    setHistoryLoading(true)
    try {
      const rows = await chatService.history(id, accessToken)
      setMessages(rows)
      setConversationId(id)
      setHistoryOpen(false)
      setDraft('')
      setActionNotice(null)
    } catch {
      setHistoryItems([])
      setHistoryNotice('Không thể tải hội thoại này.')
    } finally {
      setHistoryLoading(false)
    }
  }

  const requireAuthForAction = (actionLabel: string): boolean => {
    if (isAuthenticated) return true
    setAuthNotice(`Vui lòng đăng nhập tài khoản để ${actionLabel}.`)
    return false
  }

  const handleSaveRoom = (listing: Listing) => {
    setActionNotice(null)
    if (!requireAuthForAction('lưu phòng yêu thích')) return
    if (user?.role !== UserRole.Student) {
      setAuthNotice('Chỉ tài khoản Sinh viên mới có thể lưu phòng vào danh sách yêu thích.')
      return
    }
    setSaveConfirmListing(listing)
  }

  const handleConfirmSaveRoom = async () => {
    if (!saveConfirmListing || !accessToken) return
    setSaveConfirmListing(null)
    try {
      await apiRequest('/favorites/' + saveConfirmListing.id, { method: 'POST', token: accessToken })
      setActionNotice('Đã lưu phòng ' + saveConfirmListing.title + '.')
    } catch {
      setActionNotice('Không thể lưu phòng. Vui lòng thử lại.')
    }
  }

  const handleContactLandlord = (listing: Listing) => {
    setActionNotice(null)
    if (!requireAuthForAction('xem thông tin liên hệ chủ trọ')) return
    navigate(`/listings/${listing.id}`)
  }

  const handleReportListing = (listing: Listing) => {
    setActionNotice(null)
    if (!requireAuthForAction('gửi báo cáo vi phạm')) return
    if (user?.role !== UserRole.Student) {
      setAuthNotice('Chỉ sinh viên mới có thể gửi báo cáo.')
      return
    }
    setReportListing(listing)
  }

  return (
    <div
      className={
        isOpen
          ? 'fixed inset-2 z-50 flex flex-col items-end justify-end gap-2.5 sm:inset-auto sm:bottom-6 sm:right-6'
          : 'fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6'
      }
    >
      {isOpen ? (
        <section
          aria-label="Trợ lý Roomie AI"
          className="flex h-full max-h-full w-full flex-col overflow-hidden rounded-[20px] border border-[#E2E8F0] bg-white shadow-[0_24px_60px_rgba(15,23,42,0.18)] transition-all duration-200 motion-reduce:transition-none sm:h-[min(680px,calc(100dvh-108px))] sm:w-[480px]"
        >
          {/* Header */}
          <header className="flex shrink-0 items-center justify-between bg-[#2457D6] px-4 py-3.5 text-white">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-white/18">
                <RoomieAILogo tone="inverse" size={22} />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[15px] font-bold tracking-[-0.01em]">Roomie AI</span>
                  <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10.5px] font-semibold text-white">
                    {user?.role === UserRole.Student ? 'Trò chuyện' : 'Tìm phòng'}
                  </span>
                </div>
                <p className="truncate text-[11.5px] text-white/80">
                  Trợ lý tìm phòng thông minh
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {user?.role === UserRole.Student ? (
                <button
                  type="button"
                  onClick={() => void handleToggleHistory()}
                  title="Lịch sử hội thoại"
                  aria-label="Xem lịch sử hội thoại"
                  aria-expanded={historyOpen}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-[9px] transition-colors ${
                    historyOpen
                      ? 'bg-white/20 text-white'
                      : 'text-white/80 hover:bg-white/15 hover:text-white'
                  }`}
                >
                  <History className="h-4 w-4" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={handleNewConversation} disabled={isSending || historyLoading}
                title="Hội thoại mới"
                aria-label="Bắt đầu hội thoại mới"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[9px] text-white/80 transition-colors hover:bg-white/15 hover:text-white"
              >
                <SquarePen className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                title="Đóng"
                aria-label="Đóng trợ lý Roomie AI"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[9px] text-white/80 transition-colors hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Optional Conversation History Drawer for Logged-in Users */}
          {historyOpen && isAuthenticated ? (
            <div className="shrink-0 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
              <div className="flex items-center justify-between">
                <p className="text-[11.5px] font-bold uppercase tracking-[0.05em] text-[#475569]">
                  Lịch sử hội thoại
                </p>
                <button
                  type="button"
                  onClick={() => setHistoryOpen(false)}
                  className="text-[12px] font-semibold text-[#2457D6] hover:underline"
                >
                  Thu gọn
                </button>
              </div>
              {historyLoading ? (
                <p className="mt-2 text-[12.5px] text-[#64748B]">Đang tải lịch sử...</p>
              ) : historyItems.length > 0 ? (
                <ul className="roomie-chat-scroll mt-2 max-h-32 space-y-1.5 overflow-y-auto">
                  {historyItems.map((conv) => (
                    <li
                      key={conv.id}
                      className="flex items-center justify-between rounded-[8px] bg-white px-3 py-2 text-[12.5px]"
                    >
                      <button type="button" disabled={isSending} onClick={() => void openHistory(conv.id)} className="truncate font-medium text-[#2457D6] hover:underline">{conv.title}</button>
                      <span className="ml-2 shrink-0 text-[11px] text-[#94A3B8]">
                        {conv.updatedAt}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-[#64748B]">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-[#2457D6]" />
                  <span>
                    {historyNotice ??
                      'Bạn chưa có hội thoại nào.'}
                  </span>
                </p>
              )}
            </div>
          ) : null}

          {/* Scrollable Body */}
          <div className="relative min-h-0 flex-1 overflow-hidden bg-[#F8FAFC]">
            <div
              ref={scrollContainerRef}
              onScroll={handleScroll}
              className="roomie-chat-scroll h-full space-y-3.5 overflow-y-auto overscroll-contain p-4"
            >
              {messages.length === 0 ? (
                <div className="flex min-h-full flex-col justify-between py-2">
                  <div className="my-auto px-2 py-4 text-center">
                    <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-[16px] bg-[#EFF6FF]">
                      <RoomieAILogo tone="brand" size={32} />
                    </span>
                    <p className="mt-3 text-[12.5px] font-semibold text-[#2457D6]">
                      Xin chào, mình là Roomie AI
                    </p>
                    <h2 className="mt-1 text-[18px] font-bold tracking-[-0.02em] text-[#0F172A]">
                      Bạn đang tìm phòng thế nào?
                    </h2>
                    <p className="mx-auto mt-1.5 max-w-[340px] text-[13px] leading-relaxed text-[#64748B]">
                      Hãy chia sẻ khu vực học tập, ngân sách hoặc tiện ích mong muốn để mình gợi ý phòng phù hợp.
                    </p>
                  </div>

                  <div className="pt-3">
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.06em] text-[#64748B]">
                      Gợi ý nhanh (nhấn để chỉnh sửa)
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {ROOMIE_AI_SUGGESTED_PROMPTS.map((item) => (
                        <button
                          key={item.category}
                          type="button"
                          onClick={() => handleSelectSuggestion(item.text)}
                          className="flex flex-col items-start rounded-[12px] border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-left transition-colors hover:border-[#BFDBFE] hover:bg-[#EFF6FF]/60"
                        >
                          <span className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#2457D6]">
                            {item.category}
                          </span>
                          <span className="mt-0.5 text-[13px] font-medium leading-snug text-[#0F172A]">
                            {item.text}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {messages.map((msg) => {
                    if (msg.role === 'user') {
                      return (
                        <div key={msg.id} className="flex flex-col items-end">
                          <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-[16px] rounded-br-[4px] bg-[#2457D6] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-white shadow-[0_4px_12px_rgba(36,87,214,0.18)]">
                            {msg.content}
                          </div>
                          <span className="mt-1 px-1 text-[11px] text-[#94A3B8]">
                            {msg.createdAt}
                          </span>
                        </div>
                      )
                    }

                    const isPending = msg.status === 'pending'
                    const isFallback = msg.status === 'error' || msg.status === 'unavailable'
                    const fallbackUrl = buildRoomsFallbackUrl(msg.searchFilters)

                    return (
                      <div key={msg.id} className="flex flex-col items-start">
                        <div className="mb-1 flex items-center gap-1.5 px-0.5">
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#EFF6FF]">
                            <RoomieAILogo tone="brand" size={16} />
                          </span>
                          <span className="text-[11.5px] font-bold text-[#0F172A]">Roomie AI</span>
                          <span className="text-[11px] text-[#94A3B8]">{msg.createdAt}</span>
                        </div>

                        <div className="w-full max-w-[94%] space-y-3 rounded-[16px] rounded-tl-[4px] border border-[#E2E8F0]/90 bg-white p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
                          {isPending ? (
                            <div
                              role="status"
                              className="flex items-center gap-2 text-[13px] font-medium text-[#64748B]"
                            >
                              <span className="inline-flex gap-1">
                                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#2457D6]" />
                                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#2457D6] [animation-delay:150ms]" />
                                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#2457D6] [animation-delay:300ms]" />
                              </span>
                              <span>Roomie AI đang phản hồi...</span>
                            </div>
                          ) : (
                            <>
                              <SafeMarkdown content={msg.content} />

                              {msg.rooms && msg.rooms.length > 0 ? (
                                <div className="space-y-2.5 pt-1">
                                  {msg.rooms.map((room) => (
                                    <ChatRoomRecommendationCard
                                      key={room.id}
                                      listing={room}
                                      onSaveRoom={handleSaveRoom}
                                      onContactLandlord={handleContactLandlord}
                                      onReportListing={handleReportListing}
                                    />
                                  ))}
                                </div>
                              ) : null}

                              {isFallback ? (
                                <div className="flex flex-wrap items-center gap-2 border-t border-[#F1F5F9] pt-2.5">
                                  {msg.errorMessage ? (
                                    <button
                                      type="button"
                                      onClick={() => handleRetry(msg)}
                                      disabled={isSending}
                                      className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-[12px] font-semibold text-[#0F172A] transition-colors hover:bg-[#EFF6FF] disabled:opacity-50"
                                    >
                                      <RotateCcw className="h-3.5 w-3.5" />
                                      <span>Gửi lại</span>
                                    </button>
                                  ) : null}
                                  <Link
                                    to={fallbackUrl}
                                    className="inline-flex h-8 items-center gap-1 rounded-[8px] bg-[#EFF6FF] px-3 text-[12px] font-semibold text-[#2457D6] transition-colors hover:bg-[#DBEAFE]"
                                  >
                                    <span>Chuyển sang Tìm phòng</span>
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                  </Link>
                                </div>
                              ) : (
                                <div className="flex items-center justify-end border-t border-[#F1F5F9] pt-2">
                                  <button
                                    type="button"
                                    onClick={() => void handleCopyMessage(msg.id, msg.content)}
                                    className="inline-flex items-center gap-1 rounded-[6px] px-2 py-1 text-[11.5px] font-medium text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                                  >
                                    {copiedId === msg.id ? (
                                      <>
                                        <Check className="h-3.5 w-3.5 text-[#0F766E]" />
                                        <span className="text-[#0F766E]">Đã sao chép</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="h-3.5 w-3.5" />
                                        <span>Sao chép</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              {authNotice ? (
                <div
                  role="status"
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[#BFDBFE] bg-[#EFF6FF] px-3.5 py-2.5 text-[12.5px] text-[#1E3A8A]"
                >
                  <span>{authNotice}</span>
                  {!isAuthenticated ? (
                    <Link
                      to="/login"
                      state={{ from: location }}
                      className="inline-flex items-center gap-1 rounded-[8px] bg-[#2457D6] px-2.5 py-1 text-[12px] font-semibold text-white hover:bg-[#1D46B3]"
                    >
                      <LogIn className="h-3.5 w-3.5" />
                      <span>Đăng nhập</span>
                    </Link>
                  ) : null}
                </div>
              ) : null}

              {actionNotice ? (
                <div
                  role="status"
                  className="rounded-[12px] bg-[#FEF3C7] px-3.5 py-2.5 text-[12.5px] font-medium text-[#92400E]"
                >
                  {actionNotice}
                </div>
              ) : null}
            </div>

            {showNewMessageJump ? (
              <button
                type="button"
                onClick={() => scrollToBottom(true)}
                className="absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#0F172A] px-3 py-1.5 text-[11.5px] font-semibold text-white shadow-[0_8px_20px_rgba(15,23,42,0.22)] hover:bg-[#1E293B]"
              >
                <ArrowDown className="h-3 w-3" />
                <span>Tin nhắn mới</span>
              </button>
            ) : null}
          </div>

          {/* Input Composer */}
          <form
            onSubmit={handleSubmit}
            className="shrink-0 border-t border-[#E2E8F0] bg-white p-3"
          >
            <label htmlFor="roomie-chat-input" className="sr-only">
              Nhập nhu cầu tìm phòng
            </label>
            <div className="flex items-center gap-2 rounded-[14px] border border-[#E2E8F0] bg-[#F8FAFC] p-1.5 pl-3 transition-colors focus-within:border-[#2457D6] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#2457D6]/15">
              <textarea
                ref={inputRef}
                id="roomie-chat-input"
                rows={1}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={handleTextareaKeyDown}
                placeholder="Nhập nhu cầu tìm phòng..."
                className="roomie-chat-scroll w-full flex-1 resize-none bg-transparent py-1.5 text-[13.5px] leading-[1.45] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Gửi tin nhắn"
                disabled={!draft.trim() || isSending}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#2457D6] text-white transition-colors hover:bg-[#1D46B3] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        </section>
      ) : null}

      {!isOpen ? (
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-label="Mở trợ lý Roomie AI"
          className="inline-flex items-center gap-2.5 rounded-full bg-[#2457D6] px-4 py-3 text-[13.5px] font-semibold text-white shadow-[0_12px_28px_rgba(36,87,214,0.32)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1D46B3] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/18">
            <RoomieAILogo tone="inverse" size={19} />
          </span>
          <span>Roomie AI</span>
        </button>
      ) : null}

      <ConfirmDialog
        open={Boolean(saveConfirmListing)}
        title="Xác nhận lưu phòng yêu thích?"
        description={`Bạn muốn lưu phòng "${saveConfirmListing?.title ?? ''}" vào danh sách phòng đã lưu của mình?`}
        confirmLabel="Xác nhận lưu"
        onConfirm={handleConfirmSaveRoom}
        onCancel={() => setSaveConfirmListing(null)}
      />

      <ViolationReportModal
        open={Boolean(reportListing)}
        onSubmitReport={async (reason, description) => {
          if (!reportListing || !accessToken) throw new Error()
          await apiRequest('/reports', { method: 'POST', token: accessToken,
            body: { targetType: 'listing', targetId: reportListing.id, reason, description } })
          setReportListing(null)
          setActionNotice('Đã gửi báo cáo cho quản trị viên.')
        }}
        targetType="listing"
        targetTitle={reportListing?.title ?? ''}
        onClose={() => setReportListing(null)}
      />
    </div>
  )
}
