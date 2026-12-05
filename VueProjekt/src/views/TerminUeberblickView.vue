<script setup lang="ts">
import { ref, watch } from 'vue'
import { UserContext } from '@/services/UserContext'
import { toApi, type AppointmentSchedulerEvent } from '@/dto/Appointment'
import { formatLocalDateTime } from '@/utils/date'

// lokale, bearbeitbare Kopien der Termine aus dem UserContext (für v-model)
const appointments = ref<AppointmentSchedulerEvent[]>([])
const saveError = ref('')
const saveMessage = ref('')
const savingId = ref<number | null>(null)

// Kopien mit dem UserContext abgleichen. Unveränderte Termine behalten ihre lokale Kopie,
// damit gerade eingetippte Werte in anderen Feldern nicht überschrieben werden.
let lastSources = new Map<number, AppointmentSchedulerEvent>()
watch(
  () => UserContext.appointments,
  (sources) => {
    const localById = new Map(appointments.value.map((item) => [item.Id, item]))
    appointments.value = sources.map((source) => {
      const local = localById.get(source.Id)
      return local && lastSources.get(source.Id) === source ? local : { ...source }
    })
    lastSources = new Map(sources.map((source) => [source.Id, source]))
  },
  { immediate: true },
)

// Start- oder Endzeit aus einem datetime-local-Feld übernehmen und speichern
function updateTime(
  appointment: AppointmentSchedulerEvent,
  field: 'StartTime' | 'EndTime',
  event: Event,
) {
  const value = (event.target as HTMLInputElement).value
  if (!value) return
  appointment[field] = new Date(value)
  void persistAppointment(appointment)
}

async function persistAppointment(appointment: AppointmentSchedulerEvent) {
  // nichts geändert -> nicht speichern
  const saved = lastSources.get(appointment.Id)
  if (saved && JSON.stringify(toApi(saved)) === JSON.stringify(toApi(appointment))) {
    return
  }
  if (appointment.EndTime <= appointment.StartTime) {
    saveError.value = 'Das Ende muss nach dem Start liegen.'
    return
  }

  try {
    savingId.value = appointment.Id
    saveError.value = ''
    saveMessage.value = ''
    await UserContext.updateAppointment(appointment)
    saveMessage.value = 'Termin wurde gespeichert.'
  } catch (error) {
    console.error('Failed to save appointment', error)
    saveError.value = 'Änderung konnte nicht gespeichert werden.'
  } finally {
    savingId.value = null
  }
}
</script>

<template>
  <article class="termin-ueberblick-view">
    <section class="page-hero p-4 p-md-5 rounded-4 mb-4">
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

    <section class="card paper-card mb-4">
      <div class="card-body p-4 p-md-5">
        <div v-if="UserContext.isLoading" class="text-secondary">Termine werden geladen ...</div>
        <div v-else-if="UserContext.loadError" class="alert alert-danger mb-0" role="alert">
          {{ UserContext.loadError }}
        </div>
        <div v-else-if="appointments.length === 0" class="text-secondary">
          Keine Termine für den eingeloggten Benutzer gefunden.
        </div>

        <div v-else class="d-flex flex-column gap-4">
          <div v-if="saveMessage" class="alert alert-success mb-0" role="status">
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
              <div class="d-flex justify-content-between gap-2 mb-3">
                <h2 class="h5 fw-semibold mb-0">Termin #{{ appointment.Id }}</h2>
                <span class="text-secondary small">
                  {{ savingId === appointment.Id ? 'Speichert ...' : 'Bereit zur Bearbeitung' }}
                </span>
              </div>

              <div class="row g-3">
                <div class="col-12 col-md-6">
                  <label class="form-label fw-semibold" :for="`subject-${appointment.Id}`">
                    Titel
                  </label>
                  <input
                    :id="`subject-${appointment.Id}`"
                    v-model="appointment.Subject"
                    type="text"
                    class="form-control"
                    @blur="persistAppointment(appointment)"
                  />
                </div>

                <div class="col-12 col-md-6">
                  <label class="form-label fw-semibold" :for="`location-${appointment.Id}`">
                    Ort
                  </label>
                  <input
                    :id="`location-${appointment.Id}`"
                    v-model="appointment.Location"
                    type="text"
                    class="form-control"
                    @blur="persistAppointment(appointment)"
                  />
                </div>

                <div class="col-12 col-md-6">
                  <label class="form-label fw-semibold" :for="`start-${appointment.Id}`">
                    Start
                  </label>
                  <input
                    :id="`start-${appointment.Id}`"
                    :value="formatLocalDateTime(appointment.StartTime)"
                    type="datetime-local"
                    class="form-control"
                    @change="updateTime(appointment, 'StartTime', $event)"
                  />
                </div>

                <div class="col-12 col-md-6">
                  <label class="form-label fw-semibold" :for="`end-${appointment.Id}`">Ende</label>
                  <input
                    :id="`end-${appointment.Id}`"
                    :value="formatLocalDateTime(appointment.EndTime)"
                    type="datetime-local"
                    class="form-control"
                    @change="updateTime(appointment, 'EndTime', $event)"
                  />
                </div>

                <div class="col-12 col-md-6">
                  <label class="form-label fw-semibold" :for="`lat-${appointment.Id}`">
                    Latitude
                  </label>
                  <input
                    :id="`lat-${appointment.Id}`"
                    v-model.number="appointment.Latitude"
                    type="number"
                    step="0.000001"
                    class="form-control"
                    @blur="persistAppointment(appointment)"
                  />
                </div>

                <div class="col-12 col-md-6">
                  <label class="form-label fw-semibold" :for="`lng-${appointment.Id}`">
                    Longitude
                  </label>
                  <input
                    :id="`lng-${appointment.Id}`"
                    v-model.number="appointment.Longitude"
                    type="number"
                    step="0.000001"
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
