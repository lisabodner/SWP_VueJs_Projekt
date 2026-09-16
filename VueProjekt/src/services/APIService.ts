export class APIService {
  // asynchron programmieren, Exceptionhandling

  private static async readJsonResponse<T>(response: Response): Promise<T | undefined> {
    const responseText = await response.text()

    if (!responseText.trim()) {
      return undefined
    }

    return JSON.parse(responseText) as T
  }

  // Post
  static async post<TRequest, TResponse>(url: string, data: TRequest): Promise<TResponse> {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return (await response.json()) as TResponse
    } catch (error) {
      console.error('Error in POST request:', error)
      throw error
    }
  }

  // Get (ein Datensatz)
  static async get<TResponse>(url: string): Promise<TResponse> {
    try {
      const response = await fetch(url, {
        method: 'GET',
      })
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return (await response.json()) as TResponse
    } catch (error) {
      console.error('Error in GET request:', error)
      throw error
    }
  }

  // GetAll (mehrere Datensätze)
  static async getAll<TResponse>(url: string): Promise<TResponse[]> {
    try {
      const response = await fetch(url, {
        method: 'GET',
      })
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return (await response.json()) as TResponse[]
    } catch (error) {
      console.error('Error in GETALL request:', error)
      throw error
    }
  }

  // Delete
  static async delete(url: string): Promise<void> {
    try {
      const response = await fetch(url, {
        method: 'DELETE',
      })
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return
    } catch (error) {
      console.error('Error in DELETE request:', error)
      throw error
    }
  }

  // Update (PUT)
  static async update<TRequest, TResponse>(url: string, data: TRequest): Promise<TResponse> {
    try {
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const parsedResponse = await APIService.readJsonResponse<TResponse>(response)
      return parsedResponse as TResponse
    } catch (error) {
      console.error('Error in UPDATE request:', error)
      throw error
    }
  }

  // Patch
  static async patch<TRequest, TResponse>(url: string, data: TRequest): Promise<TResponse> {
    try {
      const response = await fetch(url, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const parsedResponse = await APIService.readJsonResponse<TResponse>(response)
      return parsedResponse as TResponse
    } catch (error) {
      console.error('Error in PATCH request:', error)
      throw error
    }
  }
}
