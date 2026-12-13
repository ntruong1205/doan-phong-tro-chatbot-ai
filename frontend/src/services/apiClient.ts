import type { ApiErrorPayload, ValidationErrorDetail } from '../types/api'

export class ApiClientError extends Error {
  readonly status: number
  readonly code: string
  readonly requestId?: string
  readonly details?: ValidationErrorDetail[]
  readonly isUnavailable: boolean

  constructor(
    message: string,
    options: {
      status: number
      code: string
      requestId?: string
      details?: ValidationErrorDetail[]
      isUnavailable?: boolean
    },
  ) {
    super(message)
    this.name = 'ApiClientError'
    this.status = options.status
    this.code = options.code
    this.requestId = options.requestId
    this.details = options.details
    this.isUnavailable = Boolean(options.isUnavailable)
  }
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') || '/api/v1'

let onUnauthorizedHandler: (() => void) | null = null

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorizedHandler = handler
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
  token?: string | null
  timeoutMs?: number
}

function getHttpStatusFallback(status: number): {
  code: string
  message: string
  isUnavailable: boolean
} {
  if (status === 400) {
    return { code: 'BAD_REQUEST', message: 'Dữ liệu gửi lên chưa hợp lệ.', isUnavailable: false }
  }
  if (status === 401) {
    return {
      code: 'UNAUTHENTICATED',
      message: 'Phiên đăng nhập chưa được xác thực hoặc đã hết hạn.',
      isUnavailable: false,
    }
  }
  if (status === 403) {
    return {
      code: 'FORBIDDEN',
      message: 'Bạn không có quyền thực hiện thao tác này.',
      isUnavailable: false,
    }
  }
  if (status === 404) {
    return {
      code: 'NOT_FOUND',
      message: 'Không tìm thấy dữ liệu yêu cầu.',
      isUnavailable: false,
    }
  }
  if (status === 409) {
    return {
      code: 'CONFLICT',
      message: 'Trạng thái dữ liệu hiện tại không cho phép thao tác này.',
      isUnavailable: false,
    }
  }
  if (status === 422) {
    return {
      code: 'UNPROCESSABLE_ENTITY',
      message: 'Dữ liệu gửi lên chưa hợp lệ, vui lòng kiểm tra lại.',
      isUnavailable: false,
    }
  }
  if (status === 429) {
    return {
      code: 'RATE_LIMITED',
      message: 'Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút.',
      isUnavailable: false,
    }
  }
  if (status >= 500) {
    return {
      code: 'BACKEND_UNAVAILABLE',
      message: 'Dịch vụ máy chủ hiện chưa sẵn sàng.',
      isUnavailable: true,
    }
  }
  return {
    code: 'HTTP_ERROR',
    message: `Yêu cầu không thành công (${status}).`,
    isUnavailable: false,
  }
}

function isApiErrorPayload(value: unknown): value is ApiErrorPayload {
  if (!value || typeof value !== 'object') return false
  const err = (value as { error?: unknown }).error
  return Boolean(
    err &&
      typeof err === 'object' &&
      typeof (err as { code?: unknown }).code === 'string' &&
      typeof (err as { message?: unknown }).message === 'string',
  )
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, token, headers, timeoutMs = 15000, signal: callerSignal, ...rest } = options
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const url = `${API_BASE_URL}${normalizedPath}`

  const requestHeaders = new Headers(headers)
  if (body !== undefined && !(body instanceof FormData) && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json')
  }
  if (token) {
    requestHeaders.set('Authorization', `Bearer ${token}`)
  }

  const controller = new AbortController()
  let timedOut = false
  const onCallerAbort = () => controller.abort()
  if (callerSignal) {
    if (callerSignal.aborted) {
      controller.abort()
    } else {
      callerSignal.addEventListener('abort', onCallerAbort, { once: true })
    }
  }
  const timerId =
    timeoutMs > 0
      ? window.setTimeout(() => {
          timedOut = true
          controller.abort()
        }, timeoutMs)
      : null

  let response: Response
  try {
    response = await fetch(url, {
      ...rest,
      signal: controller.signal,
      headers: requestHeaders,
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch (error: unknown) {
    if (timedOut) {
      throw new ApiClientError('Yêu cầu quá thời gian chờ phản hồi.', {
        status: 408,
        code: 'REQUEST_TIMEOUT',
        isUnavailable: true,
      })
    }
    if (callerSignal?.aborted && error instanceof Error && error.name === 'AbortError') {
      throw error
    }
    throw new ApiClientError('Không thể kết nối tới máy chủ.', {
      status: 0,
      code: 'CONNECTION_FAILED',
      isUnavailable: true,
    })
  } finally {
    if (timerId !== null) window.clearTimeout(timerId)
    if (callerSignal) callerSignal.removeEventListener('abort', onCallerAbort)
  }

  const contentType = response.headers.get('content-type') || ''
  let parsed: unknown = null
  if (contentType.includes('application/json')) {
    try {
      parsed = await response.json()
    } catch {
      parsed = null
    }
  }

  if (!response.ok) {
    if (response.status === 401 && Boolean(token)) {
      onUnauthorizedHandler?.()
    }

    if (isApiErrorPayload(parsed)) {
      throw new ApiClientError(parsed.error.message, {
        status: response.status,
        code: parsed.error.code,
        requestId: parsed.error.requestId,
        details: parsed.error.details,
        isUnavailable: response.status === 503 || response.status === 502 || response.status === 504,
      })
    }

    const fallback = getHttpStatusFallback(response.status)
    throw new ApiClientError(fallback.message, {
      status: response.status,
      code: fallback.code,
      isUnavailable: fallback.isUnavailable,
    })
  }

  if (parsed === null && contentType.includes('application/json')) {
    throw new ApiClientError('Phản hồi dữ liệu không hợp lệ.', {
      status: response.status,
      code: 'INVALID_RESPONSE',
    })
  }

  return parsed as T
}
