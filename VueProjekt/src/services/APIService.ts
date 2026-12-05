// Basis-URL des eigenen Backends (Vite leitet /api an das .NET-Backend weiter, siehe vite.config.ts)
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api'

// Fehler mit HTTP-Statuscode (z. B. 401 = falsches Passwort) und dem Fehlertext vom Backend
export class ApiError extends Error {
  constructor(
    public status: number,
    public serverMessage = '',
  ) {
    super(`HTTP error! status: ${status}`)
  }
}

export class APIService {
  static get<TResponse>(url: string): Promise<TResponse> {
    return APIService.request<TResponse>('GET', url)
  }

  static post<TResponse>(url: string, data: unknown): Promise<TResponse> {
    return APIService.request<TResponse>('POST', url, data)
  }

  static put<TResponse>(url: string, data: unknown): Promise<TResponse> {
    return APIService.request<TResponse>('PUT', url, data)
  }

  static delete(url: string): Promise<void> {
    return APIService.request<void>('DELETE', url)
  }

  // Gemeinsame Logik für alle Requests: senden, Fehler prüfen, JSON lesen
  private static async request<TResponse>(
    method: string,
    url: string,
    data?: unknown,
  ): Promise<TResponse> {
    const response = await fetch(url, {
      method,
      headers: data === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: data === undefined ? undefined : JSON.stringify(data),
    })

    if (!response.ok) {
      throw new ApiError(response.status, await response.text())
    }

    // manche Endpunkte (PUT, DELETE) antworten ohne Inhalt (204 No Content)
    const text = await response.text()
    return (text ? JSON.parse(text) : undefined) as TResponse
  }
}
