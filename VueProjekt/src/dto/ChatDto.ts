// Minimaler Chat-Message-Typ (lokal, vermeidet direkte Abhängigkeit von Syncfusion)
export interface ChatMessageModel {
  text: string
  author?: string
  avatarUrl?: string
}

// OpenAI-kompatible Schnittstellen (für den API-Request/Response)
export interface ApiChatMessage {
  content: string
  role: 'user' | 'assistant' | 'system'
}

export interface ChatApiRequest {
  max_tokens: number
  messages: ApiChatMessage[]
  model: string
  stream: boolean
  temperature: number
  top_p: number
}

export interface ChatApiResponse {
  choices: {
    message: ApiChatMessage
  }[]
}

// Wrapper für das Rückgabeformat an deine Vue-View
export interface ChatServiceResponse {
  userMessage: ChatMessageModel
  botMessage: ChatMessageModel
}
