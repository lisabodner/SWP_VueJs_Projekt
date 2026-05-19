import { APIService } from '@/services/APIService'
import { UserRequest } from '@/dto/UserRequest'
import { UserResponse, type UserApiResponse } from '@/dto/UserResponse'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api'
const USERS_ENDPOINT = `${API_BASE_URL}/users`

function toUserResponse(response: UserApiResponse): UserResponse {
  return UserResponse.fromApi(response)
}

export class UserService {
  static async register(userRequest: UserRequest): Promise<UserResponse> {
    const response = await APIService.post<Record<string, unknown>, UserApiResponse>(
      USERS_ENDPOINT,
      userRequest.toApiPayload(),
    )

    return toUserResponse(response)
  }

  static async login(email: string, password: string): Promise<UserResponse> {
    try {
      const response = await APIService.post<
        { email: string; password: string },
        UserApiResponse | { user: UserApiResponse }
      >(`${USERS_ENDPOINT}/login`, {
        email,
        password,
      })

      if ('user' in response) {
        return toUserResponse(response.user)
      }

      return toUserResponse(response)
    } catch (error) {
      const message = error instanceof Error ? error.message : ''

      if (!message.includes('status: 404') && !message.includes('status: 405')) {
        throw error
      }

      const user = await UserService.getByEmail(email)

      if (user.password !== password) {
        throw new Error('HTTP error! status: 401')
      }

      return user
    }
  }

  static async getByEmail(email: string): Promise<UserResponse> {
    const response = await APIService.get<UserApiResponse>(
      `${USERS_ENDPOINT}/email/${encodeURIComponent(email)}`,
    )

    return toUserResponse(response)
  }
}
