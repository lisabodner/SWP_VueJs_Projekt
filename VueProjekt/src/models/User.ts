export interface User {
  id?: number
  name: string
  email: string
  password: string
  school: string
  schoolClass: string
}

export type AuthUser = Omit<User, 'password'> & {
  isAdmin: boolean
}
