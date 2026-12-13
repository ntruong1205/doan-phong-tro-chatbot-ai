import type { Listing, ListingSearchParams } from './api'

export type ChatRole = 'user' | 'assistant'

export type ChatMessageStatus = 'sent' | 'pending' | 'error' | 'unavailable'

export interface ChatActionIntent {
  type: 'save_listing' | 'contact_landlord' | 'report_violation'
  listingId?: string
  listingTitle?: string
}

export interface ChatMessage {
  id: string
  role: ChatRole
  content: string
  createdAt: string
  status?: ChatMessageStatus
  errorMessage?: string
  rooms?: Listing[]
  searchFilters?: ListingSearchParams
  actionIntent?: ChatActionIntent
}

export interface ChatConversationSummary {
  id: string
  title: string
  updatedAt: string
}

export interface ChatSendRequest {
  conversationId?: string | null
  message: string
}

export interface ChatSendResponse {
  conversationId: string
  reply: string
  rooms?: Listing[]
  searchFilters?: ListingSearchParams
  actionIntent?: ChatActionIntent
}
