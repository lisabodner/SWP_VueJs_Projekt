import { reactive } from 'vue'
import type { AuthUser } from '@/models/User'
import type { AppointmentSchedulerEvent } from '@/dto/Appointment'
import { AppointmentService } from '@/services/AppointmentService'
import { formatLocalDateTime, formatWeekday } from '@/utils/date'

type PendingChange = 'create' | 'update' | 'delete'

// Änderbare Felder eines Termins (wird vom Chatbot verwendet)
export type AppointmentChanges = {
  title?: string
  start?: Date
  end?: Date
  location?: string
}

export type SaveResult = {
  errors: string[]
  // vorläufige (negative) ID -> ID aus der Datenbank
  createdIds: Record<number, number>
}

type UserContextState = {
  user: AuthUser | null
  appointments: AppointmentSchedulerEvent[]
  // vorgemerkte, noch nicht gespeicherte Änderungen (Termin-ID -> Art der Änderung)
  pendingChanges: Record<number, PendingChange>
  isLoading: boolean
  loadError: string
}

/**
 * Zentraler, statischer Kontext mit allen Daten über den eingeloggten User und seine Termine.
 * Views und Chatbot lesen und ändern die Daten ausschließlich hier, dadurch gibt es nur einen
 * gültigen Stand.
 *
 * - createAppointment / updateAppointment / deleteAppointment: speichern sofort (für die Views)
 * - stageCreate / stageUpdate / stageDelete: ändern nur lokal, save() schreibt alles in die DB
 */
export class UserContext {
  private static readonly state = reactive<UserContextState>({
    user: null,
    appointments: [],
    pendingChanges: {},
    isLoading: false,
    loadError: '',
  })

  // negative IDs für Termine, die noch nicht in der DB sind
  private static nextTempId = -1
  // verhindert, dass eine ältere Ladeanfrage einen neueren Stand überschreibt
  private static loadToken = 0

  private constructor() {}

  // ===== Lesen =====

  static get userId(): number | null {
    return UserContext.state.user?.id ?? null
  }

  static get appointments(): readonly AppointmentSchedulerEvent[] {
    return UserContext.state.appointments
  }

  static get isLoading(): boolean {
    return UserContext.state.isLoading
  }

  static get loadError(): string {
    return UserContext.state.loadError
  }

  static get hasPendingChanges(): boolean {
    return Object.keys(UserContext.state.pendingChanges).length > 0
  }

  static findAppointment(id: number): AppointmentSchedulerEvent | undefined {
    return UserContext.state.appointments.find((item) => item.Id === id)
  }

  // ===== Laden =====

  static async load(user: AuthUser): Promise<void> {
    UserContext.state.user = { ...user }
    await UserContext.reload()
  }

  // lädt die Termine neu aus der DB, nicht gespeicherte Änderungen werden verworfen
  static async reload(): Promise<void> {
    const userId = UserContext.userId
    if (userId === null) {
      UserContext.clear()
      return
    }

    const token = ++UserContext.loadToken
    try {
      UserContext.state.isLoading = true
      UserContext.state.loadError = ''
      const response = await AppointmentService.getByUserId(userId)
      if (token !== UserContext.loadToken) return

      UserContext.setAppointments(response)
      UserContext.state.pendingChanges = {}
    } catch (error) {
      if (token !== UserContext.loadToken) return
      console.error('Failed to load user context', error)
      UserContext.state.loadError =
        'Die Termine konnten nicht geladen werden. Bitte Backend und API prüfen.'
      UserContext.state.appointments = []
    } finally {
      if (token === UserContext.loadToken) {
        UserContext.state.isLoading = false
      }
    }
  }

  static clear(): void {
    UserContext.loadToken++
    UserContext.state.user = null
    UserContext.state.appointments = []
    UserContext.state.pendingChanges = {}
    UserContext.state.isLoading = false
    UserContext.state.loadError = ''
  }

  // ===== Sofort speichern (Views) =====

  static async createAppointment(
    appointment: Omit<AppointmentSchedulerEvent, 'Id'>,
  ): Promise<AppointmentSchedulerEvent> {
    const created = await AppointmentService.create(UserContext.requireUserId(), appointment)
    UserContext.upsert(created)
    return created
  }

  static async updateAppointment(appointment: AppointmentSchedulerEvent): Promise<void> {
    await AppointmentService.update(UserContext.requireUserId(), appointment)
    UserContext.upsert({ ...appointment })
  }

  static async deleteAppointment(appointmentId: number): Promise<void> {
    await AppointmentService.delete(UserContext.requireUserId(), appointmentId)
    UserContext.remove(appointmentId)
  }

  // ===== Lokal vormerken, später mit save() speichern (Chatbot) =====

  static stageCreate(
    changes: Required<Pick<AppointmentChanges, 'title' | 'start' | 'end'>> & AppointmentChanges,
  ): AppointmentSchedulerEvent {
    const userId = UserContext.requireUserId()
    const appointment: AppointmentSchedulerEvent = {
      Id: UserContext.nextTempId--,
      Subject: changes.title,
      StartTime: changes.start,
      EndTime: changes.end,
      Location: changes.location ?? '',
      Latitude: null,
      Longitude: null,
      UserId: userId,
    }
    UserContext.upsert(appointment)
    UserContext.state.pendingChanges[appointment.Id] = 'create'
    return appointment
  }

  static stageUpdate(id: number, changes: AppointmentChanges): AppointmentSchedulerEvent {
    const existing = UserContext.findAppointment(id)
    if (!existing) {
      throw new Error(`Termin #${id} existiert nicht.`)
    }

    const updated: AppointmentSchedulerEvent = {
      ...existing,
      Subject: changes.title ?? existing.Subject,
      StartTime: changes.start ?? existing.StartTime,
      EndTime: changes.end ?? existing.EndTime,
      Location: changes.location ?? existing.Location,
    }
    if (updated.EndTime.getTime() <= updated.StartTime.getTime()) {
      throw new Error('Das Ende muss nach dem Start liegen.')
    }

    UserContext.upsert(updated)
    if (UserContext.state.pendingChanges[id] !== 'create') {
      UserContext.state.pendingChanges[id] = 'update'
    }
    return updated
  }

  static stageDelete(id: number): AppointmentSchedulerEvent {
    const existing = UserContext.findAppointment(id)
    if (!existing) {
      throw new Error(`Termin #${id} existiert nicht.`)
    }

    UserContext.remove(id)
    if (UserContext.state.pendingChanges[id] === 'create') {
      // war noch gar nicht in der DB
      delete UserContext.state.pendingChanges[id]
    } else {
      UserContext.state.pendingChanges[id] = 'delete'
    }
    return existing
  }

  /**
   * Schreibt alle vorgemerkten Änderungen in die Datenbank.
   * Gibt die Fehlermeldungen (leer = alles gespeichert) und die neuen Datenbank-IDs der angelegten
   * Termine (vorläufige ID -> echte ID) zurück. Bei Fehlern wird der Stand neu aus der DB geladen,
   * damit Kontext und Datenbank wieder übereinstimmen.
   */
  static async save(): Promise<SaveResult> {
    const userId = UserContext.requireUserId()
    const errors: string[] = []
    const createdIds: Record<number, number> = {}

    for (const [idKey, change] of Object.entries(UserContext.state.pendingChanges)) {
      const id = Number(idKey)
      try {
        const appointment = UserContext.findAppointment(id)
        if (change === 'delete') {
          await AppointmentService.delete(userId, id)
        } else if (change === 'create' && appointment) {
          const created = await AppointmentService.create(userId, appointment)
          // vorläufigen Termin durch den gespeicherten (mit echter ID) ersetzen
          UserContext.remove(id)
          UserContext.upsert(created)
          createdIds[id] = created.Id
        } else if (change === 'update' && appointment) {
          await AppointmentService.update(userId, appointment)
        }
        delete UserContext.state.pendingChanges[id]
      } catch (error) {
        console.error(`Failed to save change (${change}) for appointment ${id}`, error)
        errors.push(`Termin #${id} (${change}) konnte nicht gespeichert werden.`)
      }
    }

    if (errors.length > 0) {
      await UserContext.reload()
    }
    return { errors, createdIds }
  }

  // ===== Kontext für den Chatbot =====

  static toPromptContext(): string {
    const user = UserContext.state.user
    if (!user) {
      return 'Es ist kein Benutzer eingeloggt.'
    }

    const now = new Date()
    const appointmentLines = UserContext.state.appointments.map(
      (item) =>
        `- id=${item.Id} | ${formatWeekday(item.StartTime)} ${formatLocalDateTime(item.StartTime)} bis ` +
        `${formatLocalDateTime(item.EndTime)} | Titel: ${item.Subject || '-'}` +
        ` | Ort: ${item.Location || '-'}`,
    )

    // Kalender der nächsten 14 Tage, damit das Modell Wochentage nicht selbst ausrechnen muss
    const calendarLines = Array.from({ length: 14 }, (_, offset) => {
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)
      const label = offset === 0 ? ' (heute)' : offset === 1 ? ' (morgen)' : ''
      return `- ${formatWeekday(day)} ${formatLocalDateTime(day).slice(0, 10)}${label}`
    })

    return [
      `Aktuelles Datum: ${formatWeekday(now)} ${formatLocalDateTime(now)}`,
      'Kalender:',
      calendarLines.join('\n'),
      `Benutzer: ${user.name} (E-Mail: ${user.email}, Schule: ${user.school}, Klasse: ${user.schoolClass})`,
      `Termine des Benutzers (${appointmentLines.length}):`,
      appointmentLines.length > 0 ? appointmentLines.join('\n') : '- keine Termine',
    ].join('\n')
  }

  // ===== Interne Helfer =====

  private static requireUserId(): number {
    const userId = UserContext.userId
    if (userId === null) {
      throw new Error('Kein Benutzer eingeloggt.')
    }
    return userId
  }

  // Arrays werden immer ersetzt (nicht verändert), damit Watcher in den Views zuverlässig feuern
  private static setAppointments(appointments: AppointmentSchedulerEvent[]) {
    UserContext.state.appointments = [...appointments].sort(
      (left, right) => left.StartTime.getTime() - right.StartTime.getTime(),
    )
  }

  private static upsert(appointment: AppointmentSchedulerEvent) {
    const others = UserContext.state.appointments.filter((item) => item.Id !== appointment.Id)
    UserContext.setAppointments([...others, appointment])
  }

  private static remove(appointmentId: number) {
    UserContext.state.appointments = UserContext.state.appointments.filter(
      (item) => item.Id !== appointmentId,
    )
  }
}
