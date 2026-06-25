<script setup lang="ts">
import { ref, watch } from 'vue'
import { useAppData } from '@/services/AppData'
import { AppointmentService } from '@/services/AppointmentService'
import type { AppointmentSchedulerEvent } from '@/dto/AppointmentResponse'

const appData = useAppData()
const appointments = ref<AppointmentSchedulerEvent[]>([])
const isLoadingAppointments = ref(false)
const loadError = ref('')
const saveError = ref('')
const saveMessage = ref('')
const savingIds = ref<Record<number, boolean>>({})

function cloneAppointment(appointment: AppointmentSchedulerEvent): AppointmentSchedulerEvent {
  return {
    ...appointment,
    StartTime: new Date(appointment.StartTime),
    EndTime: new Date(appointment.EndTime),
  }
}

function formatDateTimeForInput(value: Date) {
  const localDate = new Date(value.getTime() - value.getTimezoneOffset() * 60 * 1000)
  return localDate.toISOString().slice(0, 16)
}

function parseDateTimeInput(value: string) {
  return new Date(value)
}

function updateStartTime(appointment: AppointmentSchedulerEvent, value: string) {
  appointment.StartTime = parseDateTimeInput(value)
}

function updateEndTime(appointment: AppointmentSchedulerEvent, value: string) {
  appointment.EndTime = parseDateTimeInput(value)
}

function handleStartTimeChange(appointment: AppointmentSchedulerEvent, event: Event) {
  const target = event.target as HTMLInputElement | null
  if (target) {
    updateStartTime(appointment, target.value)
  }
}

function handleEndTimeChange(appointment: AppointmentSchedulerEvent, event: Event) {
  const target = event.target as HTMLInputElement | null
  if (target) {
    updateEndTime(appointment, target.value)
  }
}

function handleStartTimeCommit(appointment: AppointmentSchedulerEvent, event: Event) {
  handleStartTimeChange(appointment, event)
  void persistAppointment(appointment)
}

function handleEndTimeCommit(appointment: AppointmentSchedulerEvent, event: Event) {
  handleEndTimeChange(appointment, event)
  void persistAppointment(appointment)
}

async function loadAppointments() {
  const userId = appData.currentUser?.id

  if (typeof userId !== 'number') {
    appointments.value = []
    loadError.value = ''
    saveError.value = ''
    saveMessage.value = ''
    return
  }

  try {
    isLoadingAppointments.value = true
    loadError.value = ''
    saveError.value = ''
    saveMessage.value = ''

    const response = await AppointmentService.getByUserId(userId)
    appointments.value = response
      .map((appointment) => cloneAppointment(appointment.toSchedulerEvent()))
      .sort((left, right) => left.StartTime.getTime() - right.StartTime.getTime())
  } catch (error) {
    console.error('Failed to load appointment overview', error)
    loadError.value = 'Termine konnten nicht geladen werden.'
    appointments.value = []
  } finally {
    isLoadingAppointments.value = false
  }
}

async function persistAppointment(appointment: AppointmentSchedulerEvent) {
  const userId = appData.currentUser?.id

  if (typeof userId !== 'number') {
    saveError.value = 'Keine eingeloggte Session gefunden.'
    return
  }

  try {
    savingIds.value = { ...savingIds.value, [appointment.Id]: true }
    saveError.value = ''
    saveMessage.value = ''

    const updatedAppointment = await AppointmentService.putForOverview(userId, appointment)
    const updatedEvent = cloneAppointment(updatedAppointment.toSchedulerEvent())

    appointments.value = appointments.value
      .map((item) => (item.Id === updatedEvent.Id ? updatedEvent : item))
      .sort((left, right) => left.StartTime.getTime() - right.StartTime.getTime())

    saveMessage.value = 'Termin wurde gespeichert.'
  } catch (error) {
    console.error('Failed to persist appointment overview change', error)
    saveError.value = 'Änderung konnte nicht gespeichert werden.'
  } finally {
    const nextSavingIds = { ...savingIds.value }
    delete nextSavingIds[appointment.Id]
    savingIds.value = nextSavingIds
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
  <article class="termin-ueberblick-view">
    <section class="apple-hero p-4 p-md-5 rounded-4 mb-4">
      <div class="d-flex flex-column flex-lg-row align-items-lg-end justify-content-between gap-3">
        <div>
          <h1 class="display-6 fw-semibold mb-2">Terminüberblick</h1>
          <p class="lead text-secondary mb-0">
            Alle Termine werden hier untereinander angezeigt. Jedes Feld kann direkt bearbeitet und
            nach dem Verlassen automatisch gespeichert werden.
          </p>
        </div>
        <div class="text-lg-end">
          <p class="text-secondary small mb-1">Gespeicherter Modus</p>
          <p class="fw-semibold mb-0">Inline-Edit mit Autosave</p>
        </div>
      </div>
    </section>

    <section class="card glass-card mb-4">
      <div class="card-body p-4 p-md-5">
        <div v-if="isLoadingAppointments" class="text-secondary">Termine werden geladen ...</div>
        <div v-else-if="loadError" class="alert alert-danger mb-0" role="alert">
          {{ loadError }}
        </div>
        <div v-else-if="appointments.length === 0" class="text-secondary">
          Keine Termine für den eingeloggten Benutzer gefunden.
        </div>

        <div v-else class="d-flex flex-column gap-4">
          <div v-if="saveMessage" class="alert alert-success mb-0" role="alert">
            {{ saveMessage }}
          </div>
          <div v-if="saveError" class="alert alert-danger mb-0" role="alert">
            {{ saveError }}
          </div>

          <div
            v-for="appointment in appointments"
            :key="appointment.Id"
            class="card border border-primary-subtle bg-primary-subtle shadow-sm"
          >
            <div class="card-body p-3 p-md-4">
              <div class="d-flex flex-column flex-md-row justify-content-between gap-2 mb-3">
                <div>
                  <h2 class="h5 fw-semibold mb-1">Termin #{{ appointment.Id }}</h2>
                  <p class="text-secondary mb-0">
                    {{ appointment.Subject || 'Ohne Betreff' }}
                  </p>
                </div>
                <div class="text-md-end text-secondary small">
                  <div>
                    {{ savingIds[appointment.Id] ? 'Speichert ...' : 'Bereit zur Bearbeitung' }}
                  </div>
                  <div>User ID: {{ appointment.UserId }}</div>
                </div>
              </div>

              <div class="row g-3">
                <div class="col-12 col-md-6">
                  <label class="form-label fw-semibold" :for="`subject-${appointment.Id}`"
                    >Betreff</label
                  >
                  <input
                    :id="`subject-${appointment.Id}`"
                    v-model="appointment.Subject"
                    type="text"
                    class="form-control"
                    @blur="persistAppointment(appointment)"
                  />
                </div>

                <div class="col-12 col-md-6">
                  <label class="form-label fw-semibold" :for="`location-${appointment.Id}`"
                    >Ort</label
                  >
                  <input
                    :id="`location-${appointment.Id}`"
                    v-model="appointment.Location"
                    type="text"
                    class="form-control"
                    @blur="persistAppointment(appointment)"
                  />
                </div>

                <div class="col-12 col-md-6">
                  <label class="form-label fw-semibold" :for="`start-${appointment.Id}`"
                    >Start</label
                  >
                  <input
                    :id="`start-${appointment.Id}`"
                    :value="formatDateTimeForInput(appointment.StartTime)"
                    type="datetime-local"
                    class="form-control"
                    @change="handleStartTimeCommit(appointment, $event)"
                  />
                </div>

                <div class="col-12 col-md-6">
                  <label class="form-label fw-semibold" :for="`end-${appointment.Id}`">Ende</label>
                  <input
                    :id="`end-${appointment.Id}`"
                    :value="formatDateTimeForInput(appointment.EndTime)"
                    type="datetime-local"
                    class="form-control"
                    @change="handleEndTimeCommit(appointment, $event)"
                  />
                </div>

                <div class="col-12">
                  <label class="form-label fw-semibold" :for="`desc-${appointment.Id}`"
                    >Beschreibung</label
                  >
                  <textarea
                    :id="`desc-${appointment.Id}`"
                    v-model="appointment.Description"
                    rows="3"
                    class="form-control"
                    @blur="persistAppointment(appointment)"
                  ></textarea>
                </div>

                <div class="col-12 col-md-4">
                  <label class="form-label fw-semibold" :for="`lat-${appointment.Id}`"
                    >Latitude</label
                  >
                  <input
                    :id="`lat-${appointment.Id}`"
                    v-model.number="appointment.Latitude"
                    type="number"
                    step="0.000001"
                    class="form-control"
                    @blur="persistAppointment(appointment)"
                  />
                </div>

                <div class="col-12 col-md-4">
                  <label class="form-label fw-semibold" :for="`lng-${appointment.Id}`"
                    >Longitude</label
                  >
                  <input
                    :id="`lng-${appointment.Id}`"
                    v-model.number="appointment.Longitude"
                    type="number"
                    step="0.000001"
                    class="form-control"
                    @blur="persistAppointment(appointment)"
                  />
                </div>

                <div class="col-12 col-md-4">
                  <label class="form-label fw-semibold" :for="`user-${appointment.Id}`"
                    >User ID</label
                  >
                  <input
                    :id="`user-${appointment.Id}`"
                    v-model.number="appointment.UserId"
                    type="number"
                    class="form-control"
                    @blur="persistAppointment(appointment)"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </article>
</template>
