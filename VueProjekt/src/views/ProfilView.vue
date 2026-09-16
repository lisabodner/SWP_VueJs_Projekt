<script setup lang="ts">
import { computed, provide, ref, watch } from 'vue'
import {
  ScheduleComponent,
  Week,
  WorkWeek,
  Month,
  Agenda,
  DragAndDrop,
  Resize,
} from '@syncfusion/ej2-vue-schedule'
import { useAppData } from '@/services/AppData'
import { AppointmentService } from '@/services/AppointmentService'
import type { AppointmentSchedulerEvent } from '@/dto/AppointmentResponse'

provide('schedule', [Week, WorkWeek, Month, Agenda, DragAndDrop, Resize])

const appData = useAppData()
const schedulerEvents = ref<AppointmentSchedulerEvent[]>([])
const isLoadingAppointments = ref(false)
const appointmentsError = ref('')
const schedulerSaveError = ref('')
const schedulerSaveMessage = ref('')
const isSavingAppointment = ref(false)

type SchedulerActionBeginArgs = {
  requestType?: string
  data?: AppointmentSchedulerEvent | AppointmentSchedulerEvent[]
  cancel?: boolean
}

type SchedulerDragResizeArgs = {
  data?: AppointmentSchedulerEvent | AppointmentSchedulerEvent[]
}

const selectedDate = computed(() => schedulerEvents.value[0]?.StartTime ?? new Date())

function normalizeEvent(raw: AppointmentSchedulerEvent): AppointmentSchedulerEvent {
  return {
    Id: Number(raw.Id),
    Subject: String(raw.Subject ?? ''),
    StartTime: new Date(raw.StartTime),
    EndTime: new Date(raw.EndTime),
    Description: String(raw.Description ?? raw.Subject ?? ''),
    Location: String(raw.Location ?? ''),
    Latitude: raw.Latitude == null ? null : Number(raw.Latitude),
    Longitude: raw.Longitude == null ? null : Number(raw.Longitude),
    UserId: Number(raw.UserId ?? appData.currentUser?.id ?? 0),
  }
}

async function loadAppointments() {
  const userId = appData.currentUser?.id

  if (typeof userId !== 'number') {
    schedulerEvents.value = []
    appointmentsError.value = ''
    return
  }

  try {
    isLoadingAppointments.value = true
    appointmentsError.value = ''
    schedulerSaveError.value = ''
    schedulerSaveMessage.value = ''

    const appointments = await AppointmentService.getByUserId(userId)
    schedulerEvents.value = appointments
      .map((appointment) => appointment.toSchedulerEvent())
      .sort((left, right) => left.StartTime.getTime() - right.StartTime.getTime())
  } catch (error) {
    console.error('Failed to load appointments', error)
    appointmentsError.value =
      'Die Termine konnten nicht geladen werden. Bitte Backend und API prüfen.'
    schedulerEvents.value = []
  } finally {
    isLoadingAppointments.value = false
  }
}

async function persistAppointment(appointment: AppointmentSchedulerEvent) {
  const userId = appData.currentUser?.id

  if (typeof userId !== 'number') {
    schedulerSaveError.value = 'Keine eingeloggte Session gefunden.'
    return
  }

  try {
    isSavingAppointment.value = true
    schedulerSaveError.value = ''
    schedulerSaveMessage.value = ''

    const updatedAppointment = await AppointmentService.patchForScheduler(userId, appointment)
    const updatedEvent = updatedAppointment.toSchedulerEvent()

    schedulerEvents.value = schedulerEvents.value
      .map((item) => (item.Id === updatedEvent.Id ? updatedEvent : item))
      .sort((left, right) => left.StartTime.getTime() - right.StartTime.getTime())

    schedulerSaveMessage.value = 'Termin wurde gespeichert.'
  } catch (error) {
    console.error('Failed to persist appointment', error)
    schedulerSaveError.value = 'Termin konnte nicht gespeichert werden.'
  } finally {
    isSavingAppointment.value = false
  }
}

async function createAppointment(appointment: Omit<AppointmentSchedulerEvent, 'Id'>) {
  const userId = appData.currentUser?.id

  if (typeof userId !== 'number') {
    schedulerSaveError.value = 'Keine eingeloggte Session gefunden.'
    return
  }

  try {
    isSavingAppointment.value = true
    schedulerSaveError.value = ''
    schedulerSaveMessage.value = ''

    const createdAppointment = await AppointmentService.createForScheduler(userId, appointment)
    const createdEvent = createdAppointment.toSchedulerEvent()

    schedulerEvents.value = [...schedulerEvents.value, createdEvent].sort(
      (left, right) => left.StartTime.getTime() - right.StartTime.getTime(),
    )

    schedulerSaveMessage.value = 'Termin wurde erstellt.'
  } catch (error) {
    console.error('Failed to create appointment', error)
    schedulerSaveError.value = 'Termin konnte nicht erstellt werden.'
  } finally {
    isSavingAppointment.value = false
  }
}

async function deleteAppointment(appointmentId: number) {
  const userId = appData.currentUser?.id

  if (typeof userId !== 'number') {
    schedulerSaveError.value = 'Keine eingeloggte Session gefunden.'
    return
  }

  try {
    isSavingAppointment.value = true
    schedulerSaveError.value = ''
    schedulerSaveMessage.value = ''

    await AppointmentService.deleteForScheduler(userId, appointmentId)

    schedulerEvents.value = schedulerEvents.value.filter((item) => item.Id !== appointmentId)

    schedulerSaveMessage.value = 'Termin wurde gelöscht.'
  } catch (error) {
    console.error('Failed to delete appointment', error)
    schedulerSaveError.value = 'Termin konnte nicht gelöscht werden.'
  } finally {
    isSavingAppointment.value = false
  }
}

function handleDragStop(args: SchedulerDragResizeArgs) {
  const raw = Array.isArray(args.data) ? args.data[0] : args.data
  if (!raw?.Id) return
  void persistAppointment(normalizeEvent(raw))
}

function handleResizeStop(args: SchedulerDragResizeArgs) {
  const raw = Array.isArray(args.data) ? args.data[0] : args.data
  if (!raw?.Id) return
  void persistAppointment(normalizeEvent(raw))
}

function handleSchedulerActionBegin(args: SchedulerActionBeginArgs) {
  if (args.requestType === 'eventCreate') {
    if (!Array.isArray(args.data) || args.data.length === 0) return
    args.cancel = true

    const newEvent = args.data[0]
    void createAppointment({
      Subject: String(newEvent.Subject ?? 'Neuer Termin'),
      StartTime: new Date(newEvent.StartTime),
      EndTime: new Date(newEvent.EndTime),
      Description: String(newEvent.Description ?? newEvent.Subject ?? 'Neuer Termin'),
      Location: String(newEvent.Location ?? ''),
      Latitude: newEvent.Latitude == null ? null : Number(newEvent.Latitude),
      Longitude: newEvent.Longitude == null ? null : Number(newEvent.Longitude),
      UserId: Number(newEvent.UserId ?? appData.currentUser?.id ?? 0),
    })
  } else if (args.requestType === 'eventRemove') {
    if (!Array.isArray(args.data) || args.data.length === 0) return
    args.cancel = true

    const removedEvent = args.data[0]
    if (!removedEvent?.Id) return
    void deleteAppointment(Number(removedEvent.Id))
  }
}
watch(
  () => appData.currentUser?.id,
  () => {
    void loadAppointments()
  },
  { immediate: true },
)
</script>

<template>
  <div class="profil-view">
    <section class="apple-hero p-4 p-md-5 rounded-4 mb-4">
      <div class="d-flex flex-column flex-lg-row align-items-lg-end justify-content-between gap-3">
        <div>
          <h1 class="display-6 fw-semibold mb-2">Wochenplan</h1>
          <p class="lead text-secondary mb-0">
            Der Wochenplan zeigt deine Termine in der Wochenansicht und kann später mit echten
            Backend-Daten verbunden werden.
          </p>
        </div>
        <div class="text-lg-end">
          <p class="text-secondary small mb-1">Aktuelle Ansicht</p>
          <p class="fw-semibold mb-0">Syncfusion Vue Scheduler</p>
        </div>
      </div>
    </section>

    <section class="card glass-card mb-4">
      <div class="card-body p-4 p-md-5">
        <div
          class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
        >
          <div>
            <p class="text-secondary small mb-1">Eingeloggter Benutzer</p>
            <h2 class="h4 fw-semibold mb-0">
              {{ appData.currentUser?.name ?? 'Kein Benutzer geladen' }}
            </h2>
          </div>
          <div class="text-md-end text-secondary small">
            <div v-if="appData.currentUser">
              <div>
                <span class="fw-semibold text-body">Schule:</span> {{ appData.currentUser.school }}
              </div>
              <div>
                <span class="fw-semibold text-body">Klasse:</span>
                {{ appData.currentUser.schoolClass }}
              </div>
              <div>
                <span class="fw-semibold text-body">User ID:</span> {{ appData.currentUser.id }}
              </div>
            </div>
            <div v-else>Bitte melde dich an, um deine Profildaten zu sehen.</div>
          </div>
        </div>
      </div>
    </section>

    <section class="card glass-card overflow-hidden">
      <div class="card-body p-0">
        <div class="px-4 pt-4 pb-2">
          <div v-if="isSavingAppointment" class="text-secondary small">
            Termin wird gespeichert ...
          </div>
          <div v-else-if="schedulerSaveMessage" class="alert alert-success mb-0" role="status">
            {{ schedulerSaveMessage }}
          </div>
          <div v-else-if="schedulerSaveError" class="alert alert-danger mb-0" role="alert">
            {{ schedulerSaveError }}
          </div>
          <div v-else-if="isLoadingAppointments" class="text-secondary small">
            Termine werden geladen ...
          </div>
          <div v-else-if="appointmentsError" class="alert alert-danger mb-0" role="alert">
            {{ appointmentsError }}
          </div>
          <div v-else-if="schedulerEvents.length === 0" class="text-secondary small">
            Keine Termine für den eingeloggten Benutzer gefunden.
          </div>
        </div>

        <div class="profil-scheduler-frame px-2 px-sm-3 pb-3 pb-sm-4">
          <ScheduleComponent
            :allowDragAndDrop="true"
            :allowResizing="true"
            height="100%"
            width="100%"
            :selectedDate="selectedDate"
            currentView="WorkWeek"
            :views="['Week', 'WorkWeek', 'Month', 'Agenda']"
            :eventSettings="{ dataSource: schedulerEvents }"
            :dragStop="handleDragStop"
            :resizeStop="handleResizeStop"
            :actionBegin="handleSchedulerActionBegin"
          />
        </div>
      </div>
    </section>
  </div>
</template>
