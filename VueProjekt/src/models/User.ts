// Benutzer, wie ihn das Frontend verwendet (ohne Passwort)
export interface User {
  id: number
  name: string
  email: string
  school: string
  schoolClass: string
}

// eingeloggter Benutzer
export type AuthUser = User & {
  isAdmin: boolean
}

// Daten für die Registrierung
export type NewUser = Omit<User, 'id'> & {
  password: string
}
