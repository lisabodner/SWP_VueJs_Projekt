export interface AppointmentSchedulerEvent {
  Id: number
  Subject: string
  StartTime: Date
  EndTime: Date
  Description: string
  Location: string
  Latitude: number | null
  Longitude: number | null
  UserId: number
}

export type AppUpdateApiPayload = {
  id: number
  startTime: string
  endTime: string
  userId?: number | null
}

export type AppointmentPutApiPayload = {
  id: number
  startTime?: string
  endTime?: string
  description?: string
  latitude?: number | null
  locationName?: string
  longitude?: number | null
  userId?: number
}

export class AppointmentResponse {
  id: number
  startTime: Date
  endTime: Date
  description: string
  latitude: number | null
  locationName: string
  longitude: number | null
  userId: number

  constructor(
    id: number,
    startTime: Date,
    endTime: Date,
    description: string,
    latitude: number | null,
    locationName: string,
    longitude: number | null,
    userId: number,
  ) {
    this.id = id
    this.startTime = startTime
    this.endTime = endTime
    this.description = description
    this.latitude = latitude
    this.locationName = locationName
    this.longitude = longitude
    this.userId = userId
  }

  static fromApi(response: AppointmentApiResponse) {
    return new AppointmentResponse(
      Number(response.id ?? response.Id ?? 0),
      new Date(String(response.startTime ?? response.StartTime ?? '')),
      new Date(String(response.endTime ?? response.EndTime ?? '')),
      String(response.description ?? response.Description ?? ''),
      toNullableNumber(response.latitude ?? response.Latitude),
      String(response.locationName ?? response.LocationName ?? ''),
      toNullableNumber(response.longitude ?? response.Longitude),
      Number(response.userId ?? response.UserId ?? 0),
    )
  }

  toSchedulerEvent(): AppointmentSchedulerEvent {
    return {
      Id: this.id,
      Subject: this.description,
      StartTime: this.startTime,
      EndTime: this.endTime,
      Description: this.description,
      Location: this.locationName,
      Latitude: this.latitude,
      Longitude: this.longitude,
      UserId: this.userId,
    }
  }

  static fromSchedulerEvent(event: AppointmentSchedulerEvent) {
    return new AppointmentResponse(
      event.Id,
      event.StartTime,
      event.EndTime,
      event.Description,
      event.Latitude,
      event.Location,
      event.Longitude,
      event.UserId,
    )
  }

  toApiPayload(): AppointmentPutApiPayload {
    return {
      id: this.id,
      startTime: formatDateTimeForApi(this.startTime),
      endTime: formatDateTimeForApi(this.endTime),
      description: this.description,
      latitude: this.latitude,
      locationName: this.locationName,
      longitude: this.longitude,
      userId: this.userId,
    }
  }

  toUpdatePayload(): AppUpdateApiPayload {
    return {
      id: this.id,
      startTime: formatDateTimeForApi(this.startTime),
      endTime: formatDateTimeForApi(this.endTime),
      userId: this.userId,
    }
  }
}

function toNullableNumber(value: number | string | null | undefined): number | null {
  if (value === null || value === undefined || value === '') {
    return null
  }

  const parsedValue = Number(value)
  return Number.isNaN(parsedValue) ? null : parsedValue
}

function formatDateTimeForApi(value: Date) {
  const year = value.getFullYear()
  const month = String(value.getMonth() + 1).padStart(2, '0')
  const day = String(value.getDate()).padStart(2, '0')
  const hours = String(value.getHours()).padStart(2, '0')
  const minutes = String(value.getMinutes()).padStart(2, '0')
  const seconds = String(value.getSeconds()).padStart(2, '0')

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`
}

export type AppointmentApiResponse = {
  id?: number
  Id?: number
  startTime?: string
  StartTime?: string
  endTime?: string
  EndTime?: string
  description?: string
  Description?: string
  latitude?: number | string | null
  Latitude?: number | string | null
  locationName?: string
  LocationName?: string
  longitude?: number | string | null
  Longitude?: number | string | null
  userId?: number
  UserId?: number
}
