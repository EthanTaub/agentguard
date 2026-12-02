import type { ChatMessage } from './types.js'

function messageContent(message: ChatMessage): string {
  const content = message.content
  if (content == null) return ''
  if (typeof content === 'string') return content
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === 'string') return part
        if (part && part.type === 'text' && part.text) return part.text
        return ''
      })
      .join('')
  }
  return String(content)
}

/** Return the last non-empty user message content. */
export function lastUserMessage(messages: ChatMessage[] | undefined): string {
  if (!messages?.length) return ''
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i]
    if (msg?.role === 'user') {
      const text = messageContent(msg)
      if (text) return text
    }
  }
  return ''
}
