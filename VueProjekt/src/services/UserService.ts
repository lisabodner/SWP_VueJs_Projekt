import { APIService, API_BASE_URL } from '@/services/APIService'
import type { NewUser, User } from '@/models/User'

const USERS_ENDPOINT = `${API_BASE_URL}/users`

// So schickt das Backend einen User (UserDto, ohne Passwort)
export type UserApiResponse = {
  userId: number
  name: string
  email: string
  school: string
  class: string
}

export function toUser(response: UserApiResponse): User {
  return {
    id: response.userId,
    name: response.name,
    email: response.email,
    school: response.school,
    schoolClass: response.class,
  }
}

export class UserService {
  static async register(user: NewUser): Promise<User> {
    const response = await APIService.post<UserApiResponse>(USERS_ENDPOINT, {
      name: user.name,
      email: user.email,
      password: user.password,
      school: user.school,
      class: user.schoolClass,
    })
    return toUser(response)
  }

  // Das Passwort wird im Backend geprüft. Bei falschen Daten kommt ein ApiError mit Status 401.
  static async login(email: string, password: string): Promise<User> {
    const response = await APIService.post<UserApiResponse>(`${USERS_ENDPOINT}/login`, {
      email: email.trim(),
      password,
    })
    return toUser(response)
  }

  static async getAll(): Promise<User[]> {
    const response = await APIService.get<UserApiResponse[]>(USERS_ENDPOINT)
    return response.map(toUser)
  }

  // Suche nach Name (ohne den eigenen User)
  static async search(name: string, ownUserId: number): Promise<User[]> {
    const query = `name=${encodeURIComponent(name)}&excludeId=${ownUserId}`
    const response = await APIService.get<UserApiResponse[]>(`${USERS_ENDPOINT}/search?${query}`)
    return response.map(toUser)
  }

  static async delete(userId: number): Promise<void> {
    await APIService.delete(`${USERS_ENDPOINT}/${userId}`)
  }
}
