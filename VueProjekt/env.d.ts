/// <reference types="vite/client" />

// Umgebungsvariablen aus .env / .env.local
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string
  readonly VITE_SYNCFUSION_LICENSE_KEY?: string
  readonly VITE_CHAT_API_URL?: string
  readonly VITE_CHAT_API_KEY?: string
  readonly VITE_CHAT_MODEL?: string
}
