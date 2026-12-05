import { reactive } from 'vue'
import type { AuthUser, User } from '@/models/User'

const ADMIN_USER_ID = 24 // User mit dieser ID ist Admin
const CURRENT_USER_STORAGE_KEY = 'vueprojekt-current-user'

// eingeloggter User, bleibt über localStorage auch nach einem Neuladen der Seite erhalten
const appData = reactive<{ currentUser: AuthUser | null }>({
  currentUser: readStoredUser(),
})

function toAuthUser(user: User): AuthUser {
  return { ...user, isAdmin: user.id === ADMIN_USER_ID }
}

function readStoredUser(): AuthUser | null {
  const storedUser = window.localStorage.getItem(CURRENT_USER_STORAGE_KEY)
  if (!storedUser) {
    return null
  }

  try {
    return toAuthUser(JSON.parse(storedUser) as User)
  } catch {
    window.localStorage.removeItem(CURRENT_USER_STORAGE_KEY)
    return null
  }
}

export function useAppData() {
  return appData
}

export function setCurrentUser(user: User) {
  appData.currentUser = toAuthUser(user)
  window.localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(user))
}

export function clearCurrentUser() {
  appData.currentUser = null
  window.localStorage.removeItem(CURRENT_USER_STORAGE_KEY)
}
