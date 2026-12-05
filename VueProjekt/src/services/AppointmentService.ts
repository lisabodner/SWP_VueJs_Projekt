import { APIService, API_BASE_URL } from '@/services/APIService'
import {
  fromApi,
  toApi,
  type AppointmentApi,
  type AppointmentSchedulerEvent,
} from '@/dto/Appointment'

const APPOINTMENTS_ENDPOINT = `${API_BASE_URL}/appointments`

export class AppointmentService {
  static async getByUserId(userId: number): Promise<AppointmentSchedulerEvent[]> {
    const response = await APIService.get<AppointmentApi[]>(`${APPOINTMENTS_ENDPOINT}/${userId}`)
    return response.map(fromApi)
  }

  // gibt den gespeicherten Termin mit der neuen ID aus der Datenbank zurück
  static async create(
    userId: number,
    appointment: Omit<AppointmentSchedulerEvent, 'Id'>,
  ): Promise<AppointmentSchedulerEvent> {
    const response = await APIService.post<AppointmentApi>(
      `${APPOINTMENTS_ENDPOINT}/${userId}`,
      toApi({ ...appointment, Id: 0 }),
    )
    return fromApi(response)
  }

  // speichert alle Felder (PUT), das Backend antwortet ohne Inhalt
  static async update(userId: number, appointment: AppointmentSchedulerEvent): Promise<void> {
    await APIService.put(`${APPOINTMENTS_ENDPOINT}/${userId}/${appointment.Id}`, toApi(appointment))
  }

  static async delete(userId: number, appointmentId: number): Promise<void> {
    await APIService.delete(`${APPOINTMENTS_ENDPOINT}/${userId}/${appointmentId}`)
  }
}
