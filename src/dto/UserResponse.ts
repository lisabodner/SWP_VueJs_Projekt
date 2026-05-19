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
    return new UserResponse(
      response.id,
      response.name,
      response.email,
      response.password,
      response.school,
      response.class,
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
  id: number
  name: string
  email: string
  password: string
  school: string
  class: string
}
