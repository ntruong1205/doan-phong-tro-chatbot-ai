import type { ChatConversationSummary, ChatSendRequest, ChatSendResponse } from '../types/chat'

export class ChatServiceUnavailableError extends Error {
  constructor(
    message = 'Trợ lý Roomie AI hiện đang được hoàn thiện và chưa thể phản hồi tự động.',
  ) {
    super(message)
    this.name = 'ChatServiceUnavailableError'
  }
}

/**
 * Roomie AI service boundary for Phase 7.
 * Backend chat endpoints will be wired in Phase 8 once confirmed in OpenAPI/controllers.
 * No direct LLM keys or fake AI responses are allowed in the frontend.
 */
export const chatService = {
  isReady: false,

  async listConversations(token: string): Promise<ChatConversationSummary[]> {
    void token
    throw new ChatServiceUnavailableError(
      'Lịch sử hội thoại sẽ tự động đồng bộ khi tính năng trò chuyện hoàn thiện.',
    )
  },

  async sendMessage(request: ChatSendRequest, token?: string | null): Promise<ChatSendResponse> {
    void request
    void token
    throw new ChatServiceUnavailableError()
  },
}
