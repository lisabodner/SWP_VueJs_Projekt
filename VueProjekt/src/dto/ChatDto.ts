// Absender einer Chat-Nachricht (so werden sie auch in der Datenbank gespeichert)
export const CHAT_AUTHOR = {
  user: 'Ich',
  bot: 'AI Assistant',
  error: 'System/Fehler',
} as const

export interface ChatMessageModel {
  text: string
  author: string
}

// Gespeicherter Chat aus unserem Backend (/api/chats)
export interface SavedChat {
  id: number
  userId: number
  title: string
  updatedAt: string
  messages: ChatMessageModel[]
}

// ===== OpenAI-kompatible Chat-API (Groq) =====

export interface ApiChatMessage {
  content: string
  role: 'user' | 'assistant' | 'system'
}

export interface ChatApiRequest {
  model: string
  messages: ApiChatMessage[]
  max_tokens: number
  temperature: number
  stream: boolean
}

export interface ChatApiResponse {
  choices?: {
    message: ApiChatMessage
  }[]
  // Fehler kommen je nach Anbieter als String oder Objekt
  error?:
    | string
    | {
        code?: string
        message?: string
        // Groq: Inhalt eines abgelehnten nativen Function-Calls
        failed_generation?: string
      }
}
