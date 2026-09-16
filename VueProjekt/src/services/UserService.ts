import { APIService } from '@/services/APIService'
import { UserRequest } from '@/dto/UserRequest'
import { UserResponse, type UserApiResponse } from '@/dto/UserResponse'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api'
const USERS_ENDPOINT = `${API_BASE_URL}/users`

type IdentityPasswordHashInfo = {
  prf: number
  iterations: number
  salt: Uint8Array
  subkey: Uint8Array
}

function toUserResponse(response: UserApiResponse): UserResponse {
  return UserResponse.fromApi(response)
}

async function hashSha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)

  return Array.from(new Uint8Array(hashBuffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

function base64ToBytes(value: string): Uint8Array {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }

  return bytes
}

function readUInt32BigEndian(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset]! << 24) |
      (bytes[offset + 1]! << 16) |
      (bytes[offset + 2]! << 8) |
      bytes[offset + 3]!) >>>
    0
  )
}

function parseIdentityPasswordHash(hash: string): IdentityPasswordHashInfo | null {
  try {
    const bytes = base64ToBytes(hash)

    if (bytes.length < 13 || bytes[0] !== 1) {
      return null
    }

    const prf = readUInt32BigEndian(bytes, 1)
    const iterations = readUInt32BigEndian(bytes, 5)
    const saltLength = readUInt32BigEndian(bytes, 9)
    const saltStart = 13
    const saltEnd = saltStart + saltLength

    if (bytes.length <= saltEnd) {
      return null
    }

    return {
      prf,
      iterations,
      salt: bytes.slice(saltStart, saltEnd),
      subkey: bytes.slice(saltEnd),
    }
  } catch {
    return null
  }
}

function identityPrfToHash(prf: number): 'SHA-1' | 'SHA-256' | 'SHA-512' | null {
  switch (prf) {
    case 0:
      return 'SHA-1'
    case 1:
      return 'SHA-256'
    case 2:
      return 'SHA-512'
    default:
      return null
  }
}

async function verifyIdentityPasswordHash(password: string, hash: string): Promise<boolean> {
  const parsedHash = parseIdentityPasswordHash(hash)

  if (!parsedHash) {
    return false
  }

  const hashAlgorithm = identityPrfToHash(parsedHash.prf)

  if (!hashAlgorithm) {
    return false
  }

  const derivedKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: hashAlgorithm,
      salt: parsedHash.salt.buffer.slice(
        parsedHash.salt.byteOffset,
        parsedHash.salt.byteOffset + parsedHash.salt.byteLength,
      ) as ArrayBuffer,
      iterations: parsedHash.iterations,
    },
    derivedKey,
    parsedHash.subkey.length * 8,
  )

  const derivedSubkey = new Uint8Array(derivedBits)

  if (derivedSubkey.length !== parsedHash.subkey.length) {
    return false
  }

  let mismatch = 0

  for (let index = 0; index < derivedSubkey.length; index += 1) {
    mismatch |= derivedSubkey[index]! ^ parsedHash.subkey[index]!
  }

  return mismatch === 0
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
    const user = await UserService.getByEmail(email.trim())
    const storedPassword = typeof user.password === 'string' ? user.password.trim() : ''

    if (!storedPassword) {
      throw new Error('HTTP error! status: 401')
    }

    const passwordHash = await hashSha256Hex(password)

    const passwordMatches =
      storedPassword === password ||
      storedPassword === passwordHash ||
      (await verifyIdentityPasswordHash(password, storedPassword))

    if (!passwordMatches) {
      throw new Error('HTTP error! status: 401')
    }

    return user
  }

  static async getByEmail(email: string): Promise<UserResponse> {
    const response = await APIService.get<UserApiResponse>(
      `${USERS_ENDPOINT}/email/${encodeURIComponent(email)}`,
    )

    return toUserResponse(response)
  }
  static async getAll(): Promise<UserResponse[]> {
    const response = await APIService.getAll<UserApiResponse>(USERS_ENDPOINT)
    return response.map(toUserResponse)
  }

  static async create(user: Omit<UserApiResponse, 'id'>): Promise<UserResponse> {
    const response = await APIService.post<Omit<UserApiResponse, 'id'>, UserApiResponse>(
      USERS_ENDPOINT,
      user,
    )
    return toUserResponse(response)
  }

  static async delete(userId: number): Promise<void> {
    await APIService.delete(`${USERS_ENDPOINT}/${userId}`)
  }
}
