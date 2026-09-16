<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAppData } from '@/services/AppData'
import { UserService } from '@/services/UserService'
import type { UserResponse } from '@/dto/UserResponse' // statt '@/services/UserService'
import { AppointmentService } from '@/services/AppointmentService'
import type { AppointmentSchedulerEvent } from '@/dto/AppointmentResponse'
import { AppointmentResponse } from '@/dto/AppointmentResponse'

const appData = useAppData()

// --- State ---
const users = ref<UserApiResponse[]>([])
const appointmentsByUser = ref<Record<number, AppointmentSchedulerEvent[]>>({})
const isLoading = ref(false)
const error = ref('')
const saveMessage = ref('')
const saveError = ref('')

// Für neuen User
const showAddUser = ref(false)
const newUserName = ref('')
const newUserSchool = ref('')
const newUserSchoolClass = ref('')

// Für inline-Bearbeitung: speichert geänderte Felder pro Termin-ID
const editedEvents = ref<Record<number, Partial<AppointmentSchedulerEvent>>>({})

// --- Laden ---
async function loadAll() {
  try {
    isLoading.value = true
    error.value = ''

    const allUsers = await UserService.getAll()
    users.value = allUsers

    const results = await Promise.all(
      allUsers.map(async (user) => {
        const appointments = await AppointmentService.getByUserId(user.id)
        return {
          userId: user.id,
          events: appointments
            .map((a) => a.toSchedulerEvent())
            .sort((a, b) => a.StartTime.getTime() - b.StartTime.getTime()),
        }
      }),
    )

    appointmentsByUser.value = Object.fromEntries(
      results.map(({ userId, events }) => [userId, events]),
    )
  } catch (e) {
    console.error('Failed to load admin data', e)
    error.value = 'Daten konnten nicht geladen werden.'
  } finally {
    isLoading.value = false
  }
}

// --- Termin löschen ---
async function deleteAppointment(userId: number, appointmentId: number) {
  try {
    saveError.value = ''
    saveMessage.value = ''
    await AppointmentService.deleteForScheduler(userId, appointmentId)
    appointmentsByUser.value[userId] = appointmentsByUser.value[userId].filter(
      (e) => e.Id !== appointmentId,
    )
    saveMessage.value = 'Termin gelöscht.'
  } catch (e) {
    console.error('Failed to delete appointment', e)
    saveError.value = 'Termin konnte nicht gelöscht werden.'
  }
}

// --- Termin speichern ---
async function saveAppointment(userId: number, event: AppointmentSchedulerEvent) {
  try {
    saveError.value = ''
    saveMessage.value = ''

    const merged: AppointmentSchedulerEvent = {
      ...event,
      ...editedEvents.value[event.Id],
    }

    const updated = await AppointmentService.patchForScheduler(userId, merged)
    const updatedEvent = updated.toSchedulerEvent()

    appointmentsByUser.value[userId] = appointmentsByUser.value[userId]
      .map((e) => (e.Id === updatedEvent.Id ? updatedEvent : e))
      .sort((a, b) => a.StartTime.getTime() - b.StartTime.getTime())

    delete editedEvents.value[event.Id]
    saveMessage.value = 'Termin gespeichert.'
  } catch (e) {
    console.error('Failed to save appointment', e)
    saveError.value = 'Termin konnte nicht gespeichert werden.'
  }
}

function setField(eventId: number, field: keyof AppointmentSchedulerEvent, value: string) {
  if (!editedEvents.value[eventId]) editedEvents.value[eventId] = {}
  if (field === 'StartTime' || field === 'EndTime') {
    editedEvents.value[eventId][field] = new Date(value) as never
  } else {
    editedEvents.value[eventId][field] = value as never
  }
}

function getField(event: AppointmentSchedulerEvent, field: keyof AppointmentSchedulerEvent) {
  return editedEvents.value[event.Id]?.[field] ?? event[field]
}

function formatDateTimeLocal(date: Date): string {
  const d = new Date(date)
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

// --- User löschen ---
async function deleteUser(userId: number) {
  try {
    saveError.value = ''
    saveMessage.value = ''
    await UserService.delete(userId)
    users.value = users.value.filter((u) => u.id !== userId)
    delete appointmentsByUser.value[userId]
    saveMessage.value = 'Benutzer gelöscht.'
  } catch (e) {
    console.error('Failed to delete user', e)
    saveError.value = 'Benutzer konnte nicht gelöscht werden.'
  }
}

// --- User hinzufügen ---
async function addUser() {
  if (!newUserName.value.trim()) return

  try {
    saveError.value = ''
    saveMessage.value = ''

    const created = await UserService.create({
      name: newUserName.value.trim(),
      school: newUserSchool.value.trim(),
      schoolClass: newUserSchoolClass.value.trim(),
    })

    users.value.push(created)
    appointmentsByUser.value[created.id] = []

    newUserName.value = ''
    newUserSchool.value = ''
    newUserSchoolClass.value = ''
    showAddUser.value = false
    saveMessage.value = 'Benutzer erstellt.'
  } catch (e) {
    console.error('Failed to create user', e)
    saveError.value = 'Benutzer konnte nicht erstellt werden.'
  }
}

onMounted(loadAll)
</script>

<template>
  <div class="admin-view">
    <section class="apple-hero p-4 p-md-5 rounded-4 mb-4">
      <div class="d-flex flex-column flex-lg-row align-items-lg-end justify-content-between gap-3">
        <div>
          <h1 class="display-6 fw-semibold mb-2">Admin-Übersicht</h1>
          <p class="lead text-secondary mb-0">Alle Benutzer und ihre Termine auf einen Blick.</p>
        </div>
        <button class="btn btn-primary" @click="showAddUser = !showAddUser">
          {{ showAddUser ? 'Abbrechen' : '+ Benutzer hinzufügen' }}
        </button>
      </div>
    </section>

    <!-- Statusmeldungen -->
    <div v-if="saveMessage" class="alert alert-success mb-4" role="status">{{ saveMessage }}</div>
    <div v-if="saveError" class="alert alert-danger mb-4" role="alert">{{ saveError }}</div>
    <div v-if="error" class="alert alert-danger mb-4" role="alert">{{ error }}</div>

    <!-- Neuen User hinzufügen -->
    <section v-if="showAddUser" class="card glass-card mb-4">
      <div class="card-body p-4">
        <h2 class="h5 fw-semibold mb-3">Neuer Benutzer</h2>
        <div class="row g-3">
          <div class="col-12 col-md-4">
            <label class="form-label small text-secondary">Name</label>
            <input v-model="newUserName" class="form-control" placeholder="Max Mustermann" />
          </div>
          <div class="col-12 col-md-4">
            <label class="form-label small text-secondary">Schule</label>
            <input v-model="newUserSchool" class="form-control" placeholder="HTL Innsbruck" />
          </div>
          <div class="col-12 col-md-4">
            <label class="form-label small text-secondary">Klasse</label>
            <input v-model="newUserSchoolClass" class="form-control" placeholder="5AHIF" />
          </div>
        </div>
        <button class="btn btn-success mt-3" @click="addUser">Erstellen</button>
      </div>
    </section>

    <!-- Ladezustand -->
    <div v-if="isLoading" class="text-secondary small mb-4">Daten werden geladen ...</div>

    <!-- User-Spalten -->
    <div v-else class="admin-columns">
      <div v-for="user in users" :key="user.id" class="admin-user-column card glass-card">
        <!-- User-Header -->
        <div class="card-body pb-2 d-flex justify-content-between align-items-start">
          <div>
            <h2 class="h5 fw-semibold mb-0">{{ user.name }}</h2>
            <p class="text-secondary small mb-0">{{ user.school }} · {{ user.schoolClass }}</p>
            <p class="text-secondary small mb-0">ID: {{ user.id }}</p>
          </div>
          <button
            class="btn btn-sm btn-outline-danger"
            title="Benutzer löschen"
            @click="deleteUser(user.id)"
          >
            &times;
          </button>
        </div>

        <!-- Termine -->
        <div class="card-body pt-0">
          <div v-if="!appointmentsByUser[user.id]?.length" class="text-secondary small">
            Keine Termine.
          </div>

          <div
            v-for="event in appointmentsByUser[user.id]"
            :key="event.Id"
            class="admin-appointment-card mb-3 p-3 rounded-3 border position-relative"
          >
            <!-- X-Button -->
            <button
              class="btn-close position-absolute top-0 end-0 m-2"
              title="Termin löschen"
              @click="deleteAppointment(user.id, event.Id)"
            />

            <!-- Felder -->
            <div class="mb-2">
              <label class="form-label small text-secondary mb-1">Titel</label>
              <input
                class="form-control form-control-sm"
                :value="getField(event, 'Subject')"
                @input="setField(event.Id, 'Subject', ($event.target as HTMLInputElement).value)"
              />
            </div>
            <div class="mb-2">
              <label class="form-label small text-secondary mb-1">Beschreibung</label>
              <input
                class="form-control form-control-sm"
                :value="getField(event, 'Description')"
                @input="
                  setField(event.Id, 'Description', ($event.target as HTMLInputElement).value)
                "
              />
            </div>
            <div class="mb-2">
              <label class="form-label small text-secondary mb-1">Ort</label>
              <input
                class="form-control form-control-sm"
                :value="getField(event, 'Location')"
                @input="setField(event.Id, 'Location', ($event.target as HTMLInputElement).value)"
              />
            </div>
            <div class="row g-2 mb-3">
              <div class="col-6">
                <label class="form-label small text-secondary mb-1">Start</label>
                <input
                  type="datetime-local"
                  class="form-control form-control-sm"
                  :value="formatDateTimeLocal(event.StartTime)"
                  @input="
                    setField(event.Id, 'StartTime', ($event.target as HTMLInputElement).value)
                  "
                />
              </div>
              <div class="col-6">
                <label class="form-label small text-secondary mb-1">Ende</label>
                <input
                  type="datetime-local"
                  class="form-control form-control-sm"
                  :value="formatDateTimeLocal(event.EndTime)"
                  @input="setField(event.Id, 'EndTime', ($event.target as HTMLInputElement).value)"
                />
              </div>
            </div>

            <button
              class="btn btn-sm btn-primary w-100"
              :disabled="!editedEvents[event.Id]"
              @click="saveAppointment(user.id, event)"
            >
              Speichern
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-columns {
  display: flex;
  flex-direction: row;
  gap: 1.5rem;
  overflow-x: auto;
  align-items: flex-start;
  padding-bottom: 1rem;
}

.admin-user-column {
  min-width: 320px;
  max-width: 360px;
  flex-shrink: 0;
}

.admin-appointment-card {
  background: var(--bs-body-bg);
}
</style>
