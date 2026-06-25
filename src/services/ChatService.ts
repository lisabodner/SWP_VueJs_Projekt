import type {
  ChatApiRequest,
  ChatApiResponse,
  ChatServiceResponse,
  ChatMessageModel,
} from '@/dto/ChatDto'

const API_BASE_URL = import.meta.env.VITE_CHAT_API_URL ?? 'https://api.apifree.ai'
const CHAT_ENDPOINT = `${API_BASE_URL}/v1/chat/completions`
const API_KEY = 'sk-pYTGMmrPZCsASNCTMr6ehEarF7MZ8'

export class ChatService {
  static async sendMessage(userId: number, userMessage: string): Promise<ChatServiceResponse> {
    const payload: ChatApiRequest = {
      max_tokens: 4096,
      messages: [{ content: userMessage, role: 'user' }],
      model: 'openai/gpt-4o-mini',
      stream: false,
      temperature: 1,
      top_p: 1,
    }

    try {
      const response = await fetch(CHAT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${API_KEY}`,
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data: ChatApiResponse = await response.json()
      const botContent = data?.choices?.[0]?.message?.content ?? 'Keine Antwort erhalten'

      return {
        userMessage: { text: userMessage, author: 'Ich', avatarUrl: '' },
        botMessage: {
          text: botContent,
          author: 'AI Assistant',
          avatarUrl:
            'https://cdn.syncfusion.com/content/images/common/identity/syncfusion-logo.svg',
        },
      }
    } catch (error) {
      console.error('Failed to get chat response', error)
      return {
        userMessage: { text: userMessage, author: 'Ich' },
        botMessage: {
          text: `Fehler beim Abrufen der Antwort: ${error instanceof Error ? error.message : 'Unbekannter Fehler'}`,
          author: 'System/Fehler',
        },
      }
    }
  }

  static async getByUserId(_userId: number): Promise<ChatMessageModel[]> {
    return []
  }
}
