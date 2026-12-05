import { formatLocalDateTime } from '@/utils/date'

// Termin im Format des Syncfusion-Schedulers (Feldnamen groß geschrieben).
// Dieses Format wird im ganzen Frontend verwendet.
// Das Backend kennt nur eine "description" - sie wird als Titel (Subject) angezeigt.
export interface AppointmentSchedulerEvent {
  Id: number
  Subject: string
  StartTime: Date
  EndTime: Date
  Location: string
  Latitude: number | null
  Longitude: number | null
  UserId: number
}

// Daten, die der Syncfusion-Scheduler bei actionBegin übergibt (data ist je nach Aktion Objekt oder Array)
export type SchedulerActionArgs = {
  requestType?: string
  data?: Partial<AppointmentSchedulerEvent> | Partial<AppointmentSchedulerEvent>[]
  cancel?: boolean
}

// Daten aus dem Scheduler in einen vollständigen Termin umwandeln
export function fromSchedulerData(
  raw: Partial<AppointmentSchedulerEvent>,
  userId: number,
): AppointmentSchedulerEvent {
  return {
    Id: Number(raw.Id ?? 0),
    Subject: raw.Subject || 'Neuer Termin',
    StartTime: new Date(raw.StartTime ?? Date.now()),
    EndTime: new Date(raw.EndTime ?? Date.now()),
    Location: raw.Location ?? '',
    Latitude: raw.Latitude ?? null,
    Longitude: raw.Longitude ?? null,
    UserId: userId,
  }
}

// Termin im Format des Backends (JSON)
export type AppointmentApi = {
  id: number
  startTime: string
  endTime: string
  description: string
  locationName: string | null
  latitude: number | null
  longitude: number | null
  userId: number
}

export function fromApi(appointment: AppointmentApi): AppointmentSchedulerEvent {
  return {
    Id: appointment.id,
    Subject: appointment.description,
    StartTime: new Date(appointment.startTime),
    EndTime: new Date(appointment.endTime),
    Location: appointment.locationName ?? '',
    Latitude: appointment.latitude,
    Longitude: appointment.longitude,
    UserId: appointment.userId,
  }
}

export function toApi(event: AppointmentSchedulerEvent): AppointmentApi {
  return {
    id: event.Id,
    startTime: formatLocalDateTime(event.StartTime),
    endTime: formatLocalDateTime(event.EndTime),
    // das Backend verlangt eine Beschreibung
    description: event.Subject.trim() || 'Ohne Titel',
    locationName: event.Location,
    latitude: toNumberOrNull(event.Latitude),
    longitude: toNumberOrNull(event.Longitude),
    userId: event.UserId,
  }
}

// leere Eingabefelder (v-model.number liefert dann '') werden zu null
function toNumberOrNull(value: number | string | null): number | null {
  if (value === null || value === '') {
    return null
  }
  const number = Number(value)
  return Number.isNaN(number) ? null : number
}
