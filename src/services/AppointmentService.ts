import { APIService } from '@/services/APIService'
import {
  AppointmentResponse,
  type AppUpdateApiPayload,
  type AppointmentApiResponse,
  type AppointmentPutApiPayload,
  type AppointmentSchedulerEvent,
} from '@/dto/AppointmentResponse'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api'
const APPOINTMENTS_ENDPOINT = `${API_BASE_URL}/appointments`

export class AppointmentService {
  static async getByUserId(userId: number): Promise<AppointmentResponse[]> {
    const response = await APIService.getAll<AppointmentApiResponse>(
      `${APPOINTMENTS_ENDPOINT}/${userId}`,
    )

    return response.map((appointment) => AppointmentResponse.fromApi(appointment))
  }

  static async patchForScheduler(
    userId: number,
    appointment: AppointmentSchedulerEvent,
  ): Promise<AppointmentResponse> {
    const payload = AppointmentResponse.fromSchedulerEvent(appointment).toUpdatePayload()
    const response = await APIService.patch<AppUpdateApiPayload, AppointmentApiResponse>(
      `${APPOINTMENTS_ENDPOINT}/${userId}/${appointment.Id}`,
      payload,
    )

    if (!response) {
      return AppointmentResponse.fromSchedulerEvent(appointment)
    }

    return AppointmentResponse.fromApi(response)
  }

  static async putForOverview(
    userId: number,
    appointment: AppointmentSchedulerEvent,
  ): Promise<AppointmentResponse> {
    const payload = AppointmentResponse.fromSchedulerEvent(appointment).toApiPayload()
    const response = await APIService.update<AppointmentPutApiPayload, AppointmentApiResponse>(
      `${APPOINTMENTS_ENDPOINT}/${userId}/${appointment.Id}`,
      payload,
    )

    if (!response) {
      return AppointmentResponse.fromSchedulerEvent(appointment)
    }

    return AppointmentResponse.fromApi(response)
  }
  // analog zu patchForScheduler, aber als POST
  static async createForScheduler(
    userId: number,
    appointment: Omit<AppointmentSchedulerEvent, 'Id'>,
  ): Promise<AppointmentResponse> {
    const payload = AppointmentResponse.fromSchedulerEvent(
      appointment as AppointmentSchedulerEvent,
    ).toApiPayload()

    const response = await APIService.post<AppointmentPutApiPayload, AppointmentApiResponse>(
      `${APPOINTMENTS_ENDPOINT}/${userId}`,
      payload,
    )

    if (!response) {
      return AppointmentResponse.fromSchedulerEvent(appointment as AppointmentSchedulerEvent)
    }

    return AppointmentResponse.fromApi(response)
  }

  static async deleteForScheduler(userId: number, appointmentId: number): Promise<void> {
    await APIService.delete(`${APPOINTMENTS_ENDPOINT}/${userId}/${appointmentId}`)
  }
}
