import { reactive } from 'vue'
import { APIService, API_BASE_URL } from '@/services/APIService'
import { ChatTools } from '@/services/ChatTools'
import {
  CHAT_AUTHOR,
  type ApiChatMessage,
  type ChatApiRequest,
  type ChatApiResponse,
  type ChatMessageModel,
  type SavedChat,
} from '@/dto/ChatDto'

// KI-Anbieter mit OpenAI-kompatibler Schnittstelle (aktuell Groq), Einstellungen in .env.local
const CHAT_API_URL = import.meta.env.VITE_CHAT_API_URL ?? 'https://api.groq.com/openai'
const CHAT_ENDPOINT = `${CHAT_API_URL}/v1/chat/completions`
const CHAT_MODEL = import.meta.env.VITE_CHAT_MODEL ?? 'openai/gpt-oss-20b'
const CHAT_API_KEY = import.meta.env.VITE_CHAT_API_KEY ?? ''

const CHATS_ENDPOINT = `${API_BASE_URL}/chats`

// Liste der gespeicherten Chats (wird in der rechten Sidebar angezeigt)
export const chatState = reactive({
  chats: [] as SavedChat[],
})

export class ChatService {
  /**
   * Schickt die Nachricht samt Verlauf an die KI, führt enthaltene Aktionszeilen aus
   * und gibt die Antwort zurück. Fehler werden als Fehlernachricht zurückgegeben.
   */
  static async sendMessage(
    userMessage: string,
    history: ChatMessageModel[],
  ): Promise<ChatMessageModel> {
    const payload: ChatApiRequest = {
      model: CHAT_MODEL,
      messages: [
        // Anleitung mit der Syntax der Aktionszeilen
        { role: 'system', content: ChatTools.buildSystemPrompt() },
        // bisheriger Verlauf, damit die KI den Zusammenhang kennt (ohne Fehlermeldungen)
        ...history.filter((msg) => msg.author !== CHAT_AUTHOR.error).map(toApiMessage),
        // aktueller Stand (User + Termine) direkt vor der neuen Nachricht
        { role: 'system', content: ChatTools.buildContextPrompt() },
        { role: 'user', content: userMessage },
      ],
      max_tokens: 2048,
      temperature: 0.4,
      stream: false,
    }

    try {
      if (!CHAT_API_KEY) {
        throw new Error('Kein API-Key gesetzt (VITE_CHAT_API_KEY in .env.local)')
      }

      let answer: string
      try {
        answer = await ChatService.requestCompletion(payload)
      } catch (error) {
        // gpt-oss versucht manchmal einen nativen Function-Call -> einmal neu anfragen
        if (!(error instanceof Error) || !/tool/i.test(error.message)) throw error
        answer = await ChatService.requestCompletion(payload)
      }

      // Aktionszeilen ausführen und speichern, im Text bleibt nur die Zusammenfassung
      return { author: CHAT_AUTHOR.bot, text: await ChatTools.execute(answer) }
    } catch (error) {
      console.error('Failed to get chat response', error)
      const reason = error instanceof Error ? error.message : 'Unbekannter Fehler'
      return { author: CHAT_AUTHOR.error, text: `Fehler beim Abrufen der Antwort: ${reason}` }
    }
  }

  // schickt den Request an die Chat-API und gibt den Antworttext zurück
  private static async requestCompletion(payload: ChatApiRequest): Promise<string> {
    const response = await fetch(CHAT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${CHAT_API_KEY}`,
      },
      body: JSON.stringify(payload),
    })

    const data: ChatApiResponse = await response.json().catch(() => ({}))

    // Modell hat einen nativen Function-Call statt einer Aktionszeile geschickt -> umwandeln
    const failedGeneration = typeof data.error === 'object' ? data.error.failed_generation : null
    if (failedGeneration) {
      const converted = ChatTools.fromNativeCall(failedGeneration)
      if (converted) return converted
    }

    if (!response.ok || data.error) {
      const apiError =
        typeof data.error === 'string' ? data.error : (data.error?.message ?? data.error?.code)
      throw new Error(apiError ?? `HTTP ${response.status}: ${response.statusText}`)
    }
    return data.choices?.[0]?.message?.content ?? 'Keine Antwort erhalten'
  }

  // ===== Gespeicherte Chats im eigenen Backend =====

  // lädt alle Chats des Users in chatState.chats
  static async loadChats(userId: number): Promise<void> {
    try {
      chatState.chats = await APIService.get<SavedChat[]>(`${CHATS_ENDPOINT}/${userId}`)
    } catch (error) {
      console.error('Failed to load chats', error)
      chatState.chats = []
    }
  }

  static getChat(userId: number, chatId: number): Promise<SavedChat> {
    return APIService.get<SavedChat>(`${CHATS_ENDPOINT}/${userId}/${chatId}`)
  }

  static createChat(
    userId: number,
    title: string,
    messages: ChatMessageModel[],
  ): Promise<SavedChat> {
    return APIService.post<SavedChat>(`${CHATS_ENDPOINT}/${userId}`, { title, messages })
  }

  static async addMessages(
    userId: number,
    chatId: number,
    messages: ChatMessageModel[],
  ): Promise<void> {
    await APIService.post(`${CHATS_ENDPOINT}/${userId}/${chatId}/messages`, messages)
  }
}

function toApiMessage(message: ChatMessageModel): ApiChatMessage {
  if (message.author === CHAT_AUTHOR.user) {
    return { role: 'user', content: message.text }
  }
  // KI-Antworten ohne die ✅-Statuszeilen, aber mit den Aktionszeilen
  return { role: 'assistant', content: ChatTools.forHistory(message.text) }
}
