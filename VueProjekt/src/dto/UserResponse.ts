export class UserResponse {
  id: number
  name: string
  email: string
  password: string
  school: string
  schoolClass: string

  constructor(
    id: number,
    name: string,
    email: string,
    password: string,
    school: string,
    schoolClass: string,
  ) {
    this.id = id
    this.name = name
    this.email = email
    this.password = password
    this.school = school
    this.schoolClass = schoolClass
  }

  static fromApi(response: UserApiResponse) {
    const id = toNumber(response.id ?? response.userId ?? response.UserId ?? response.UserID)

    return new UserResponse(
      id,
      String(response.name ?? response.Name ?? ''),
      String(response.email ?? response.Email ?? ''),
      String(response.password ?? response.Password ?? ''),
      String(response.school ?? response.School ?? ''),
      String(response.class ?? response.Class ?? response.klasseName ?? response.KlasseName ?? ''),
    )
  }

  toAuthUser() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      school: this.school,
      schoolClass: this.schoolClass,
    }
  }
}

export type UserApiResponse = {
  id?: number | string | null
  userId?: number | string | null
  UserId?: number | string | null
  UserID?: number | string | null
  name?: string | null
  Name?: string | null
  email?: string | null
  Email?: string | null
  password?: string | null
  Password?: string | null
  school?: string | null
  School?: string | null
  class?: string | null
  Class?: string | null
  klasseName?: string | null
  KlasseName?: string | null
}

function toNumber(value: number | string | null | undefined): number {
  const parsedValue = Number(value)
  return Number.isFinite(parsedValue) ? parsedValue : 0
}
