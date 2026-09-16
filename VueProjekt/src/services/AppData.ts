import { reactive } from 'vue'
import type { AuthUser } from '@/models/User'
// Wo du currentUser setzt, temporär isAdmin hinzufügen:
const ADMIN_USER_ID = 20 // <-- deine Admin-User-ID eintragen

const CURRENT_USER_STORAGE_KEY = 'vueprojekt-current-user'

type AppDataState = {
  currentUser: AuthUser | null
}

const appData = reactive<AppDataState>({
  currentUser: readStoredUser(),
})

function readStoredUser(): AuthUser | null {
  if (typeof window === 'undefined') {
    return null
  }

  const storedUser = window.localStorage.getItem(CURRENT_USER_STORAGE_KEY)
  if (!storedUser) {
    return null
  }

  try {
    return JSON.parse(storedUser) as AuthUser
  } catch {
    window.localStorage.removeItem(CURRENT_USER_STORAGE_KEY)
    return null
  }
}

export function useAppData() {
  return appData
}

export function setCurrentUser(user: AuthUser) {
  appData.currentUser = {
    ...user,
    isAdmin: user.id === ADMIN_USER_ID,
  }
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(user))
  }
}

export function clearCurrentUser() {
  appData.currentUser = null

  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(CURRENT_USER_STORAGE_KEY)
  }
}
