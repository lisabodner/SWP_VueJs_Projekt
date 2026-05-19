export class UserRequest {
  userId: number
  name: string
  email: string
  password: string
  school: string
  schoolClass: string

  constructor(name: string, email: string, password: string, school: string, schoolClass: string) {
    this.userId = 0
    this.name = name
    this.email = email
    this.password = password
    this.school = school
    this.schoolClass = schoolClass
  }

  toApiPayload() {
    return {
      userId: this.userId,
      name: this.name,
      email: this.email,
      password: this.password,
      school: this.school,
      class: this.schoolClass,
      appointments: [],
    }
  }
}
