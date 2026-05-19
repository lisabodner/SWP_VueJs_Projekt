import { reactive } from 'vue'
import type { AuthUser } from '@/models/User'

type AppDataState = {
  currentUser: AuthUser | null
}

const appData = reactive<AppDataState>({
  currentUser: null,
})

export function useAppData() {
  return appData
}

export function setCurrentUser(user: AuthUser) {
  appData.currentUser = user
}

export function clearCurrentUser() {
  appData.currentUser = null
}
