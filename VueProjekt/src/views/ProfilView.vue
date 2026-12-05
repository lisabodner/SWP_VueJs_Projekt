<script setup lang="ts">
import { computed, provide, ref } from 'vue'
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
import { UserContext } from '@/services/UserContext'
import { fromSchedulerData, type SchedulerActionArgs } from '@/dto/Appointment'

provide('schedule', [Week, WorkWeek, Month, Agenda, DragAndDrop, Resize])

const appData = useAppData()

// Termine kommen aus dem UserContext (Kopien, weil der Scheduler die Objekte verändert)
const schedulerEvents = computed(() => UserContext.appointments.map((item) => ({ ...item })))
const selectedDate = computed(() => schedulerEvents.value[0]?.StartTime ?? new Date())

const saveMessage = ref('')
const saveError = ref('')
const isSaving = ref(false)

// Wird vom Scheduler vor jeder Änderung aufgerufen:
// eventCreate = neuer Termin, eventChange = verschoben/Größe geändert/im Editor bearbeitet,
// eventRemove = gelöscht
function handleSchedulerAction(args: SchedulerActionArgs) {
  const raw = Array.isArray(args.data) ? args.data[0] : args.data
  if (!raw) return

  if (args.requestType === 'eventCreate') {
    // nicht selbst einfügen, der neue Termin kommt nach dem Speichern über den UserContext
    args.cancel = true
    void save(
      () => UserContext.createAppointment(fromSchedulerData(raw, ownUserId())),
      'Termin wurde erstellt.',
    )
  } else if (args.requestType === 'eventChange') {
    void save(
      () => UserContext.updateAppointment(fromSchedulerData(raw, ownUserId())),
      'Termin wurde gespeichert.',
    )
  } else if (args.requestType === 'eventRemove') {
    args.cancel = true
    void save(() => UserContext.deleteAppointment(Number(raw.Id)), 'Termin wurde gelöscht.')
  }
}

function ownUserId(): number {
  return appData.currentUser?.id ?? 0
}

// führt eine Speicher-Aktion aus und zeigt Erfolg oder Fehler an
async function save(action: () => Promise<unknown>, successMessage: string) {
  try {
    isSaving.value = true
    saveError.value = ''
    saveMessage.value = ''
    await action()
    saveMessage.value = successMessage
  } catch (error) {
    console.error('Failed to save appointment', error)
    saveError.value = 'Termin konnte nicht gespeichert werden.'
    // Scheduler wieder auf den Stand der Datenbank bringen
    void UserContext.reload()
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <div class="profil-view">
    <section class="page-hero p-4 p-md-5 rounded-4 mb-4">
      <div class="d-flex flex-column flex-lg-row align-items-lg-end justify-content-between gap-3">
        <div>
          <h1 class="display-6 fw-semibold mb-2">Wochenplan</h1>
          <p class="lead text-secondary mb-0">
            Der Wochenplan zeigt deine Termine in der Wochenansicht. Termine lassen sich hier
            anlegen, verschieben, bearbeiten und löschen.
          </p>
        </div>
        <div class="text-lg-end">
          <p class="text-secondary small mb-1">Aktuelle Ansicht</p>
          <p class="fw-semibold mb-0">Syncfusion Vue Scheduler</p>
        </div>
      </div>
    </section>

    <section class="card paper-card mb-4">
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

    <section class="card paper-card overflow-hidden">
      <div class="card-body p-0">
        <div class="px-4 pt-4 pb-2">
          <div v-if="isSaving" class="text-secondary small">Termin wird gespeichert ...</div>
          <div v-else-if="saveMessage" class="alert alert-success mb-0" role="status">
            {{ saveMessage }}
          </div>
          <div v-else-if="saveError" class="alert alert-danger mb-0" role="alert">
            {{ saveError }}
          </div>
          <div v-else-if="UserContext.isLoading" class="text-secondary small">
            Termine werden geladen ...
          </div>
          <div v-else-if="UserContext.loadError" class="alert alert-danger mb-0" role="alert">
            {{ UserContext.loadError }}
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
            :actionBegin="handleSchedulerAction"
          />
        </div>
      </div>
    </section>
  </div>
</template>
