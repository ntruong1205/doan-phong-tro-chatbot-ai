import { Fragment } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

function isSafeInternalPath(href: string): boolean {
  return href.startsWith('/') && !href.startsWith('//')
}

function isSafeExternalUrl(href: string): boolean {
  return href.startsWith('https://') || href.startsWith('http://')
}

function renderInlineTokens(text: string): ReactNode[] {
  const tokens: ReactNode[] = []
  // Match markdown links [label](url), bold **text**, italic *text*, or inline `code`
  const pattern = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index))
    }

    const token = match[0]
    const key = `${match.index}-${token.length}`

    if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={key} className="font-semibold text-[#0F172A]">
          {token.slice(2, -2)}
        </strong>,
      )
    } else if (token.startsWith('*') && token.endsWith('*')) {
      tokens.push(
        <em key={key} className="italic">
          {token.slice(1, -1)}
        </em>,
      )
    } else if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={key}
          className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[12px] font-medium text-[#0F172A]"
        >
          {token.slice(1, -1)}
        </code>,
      )
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token)
      if (linkMatch) {
        const [, label, rawHref] = linkMatch
        const href = rawHref.trim()
        if (isSafeInternalPath(href)) {
          tokens.push(
            <Link
              key={key}
              to={href}
              className="font-semibold text-[#2457D6] underline decoration-[#2457D6]/40 underline-offset-2 hover:decoration-[#2457D6]"
            >
              {label}
            </Link>,
          )
        } else if (isSafeExternalUrl(href)) {
          tokens.push(
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#2457D6] underline decoration-[#2457D6]/40 underline-offset-2 hover:decoration-[#2457D6]"
            >
              {label}
            </a>,
          )
        } else {
          tokens.push(label)
        }
      } else {
        tokens.push(token)
      }
    }

    lastIndex = pattern.lastIndex
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex))
  }

  return tokens
}

/**
 * Renders a safe subset of Markdown (paragraphs, lists, bold, italic, inline code, safe links)
 * without parsing raw HTML or allowing unsafe URL schemes.
 */
export function SafeMarkdown({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []

  let i = 0
  while (i < lines.length) {
    const line = lines[i].trimEnd()

    if (!line.trim()) {
      i += 1
      continue
    }

    if (/^[-*]\s+/.test(line.trimStart())) {
      const items: string[] = []
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trimStart())) {
        items.push(lines[i].trimStart().replace(/^[-*]\s+/, ''))
        i += 1
      }
      blocks.push(
        <ul key={`ul-${i}`} className="list-disc space-y-1 pl-5">
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineTokens(item)}</li>
          ))}
        </ul>,
      )
      continue
    }

    if (/^\d+\.\s+/.test(line.trimStart())) {
      const items: string[] = []
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trimStart())) {
        items.push(lines[i].trimStart().replace(/^\d+\.\s+/, ''))
        i += 1
      }
      blocks.push(
        <ol key={`ol-${i}`} className="list-decimal space-y-1 pl-5">
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineTokens(item)}</li>
          ))}
        </ol>,
      )
      continue
    }

    const paragraphLines: string[] = [line]
    i += 1
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^[-*]\s+/.test(lines[i].trimStart()) &&
      !/^\d+\.\s+/.test(lines[i].trimStart())
    ) {
      paragraphLines.push(lines[i].trimEnd())
      i += 1
    }

    blocks.push(
      <p key={`p-${i}`} className="leading-relaxed">
        {paragraphLines.map((pLine, idx) => (
          <Fragment key={idx}>
            {idx > 0 ? <br /> : null}
            {renderInlineTokens(pLine)}
          </Fragment>
        ))}
      </p>,
    )
  }

  return <div className="space-y-2 text-[13.5px] leading-relaxed text-[#334155]">{blocks}</div>
}
