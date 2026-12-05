<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { UserService } from '@/services/UserService'
import { AppointmentService } from '@/services/AppointmentService'
import { UserContext } from '@/services/UserContext'
import type { NewUser, User } from '@/models/User'
import type { AppointmentSchedulerEvent } from '@/dto/Appointment'
import { formatLocalDateTime } from '@/utils/date'

const users = ref<User[]>([])
// Termine pro User-ID (lokale Kopien, werden direkt per v-model bearbeitet)
const appointmentsByUser = ref<Record<number, AppointmentSchedulerEvent[]>>({})
const isLoading = ref(false)
const message = ref('')
const errorMessage = ref('')

const showAddUser = ref(false)
const newUser = reactive<NewUser>({
  name: '',
  email: '',
  password: '',
  school: '',
  schoolClass: '',
})

async function loadAll() {
  try {
    isLoading.value = true
    users.value = await UserService.getAll()

    const entries = await Promise.all(
      users.value.map(async (user) => [user.id, await AppointmentService.getByUserId(user.id)]),
    )
    appointmentsByUser.value = Object.fromEntries(entries)
  } catch (error) {
    showError('Daten konnten nicht geladen werden.', error)
  } finally {
    isLoading.value = false
  }
}

async function saveAppointment(userId: number, appointment: AppointmentSchedulerEvent) {
  try {
    await AppointmentService.update(userId, appointment)
    showMessage('Termin gespeichert.')
    refreshOwnContext(userId)
  } catch (error) {
    showError('Termin konnte nicht gespeichert werden.', error)
  }
}

async function deleteAppointment(userId: number, appointmentId: number) {
  try {
    await AppointmentService.delete(userId, appointmentId)
    appointmentsByUser.value[userId] = (appointmentsByUser.value[userId] ?? []).filter(
      (appointment) => appointment.Id !== appointmentId,
    )
    showMessage('Termin gelöscht.')
    refreshOwnContext(userId)
  } catch (error) {
    showError('Termin konnte nicht gelöscht werden.', error)
  }
}

async function addUser() {
  try {
    const created = await UserService.register(newUser)
    users.value.push(created)
    appointmentsByUser.value[created.id] = []
    Object.assign(newUser, { name: '', email: '', password: '', school: '', schoolClass: '' })
    showAddUser.value = false
    showMessage('Benutzer erstellt.')
  } catch (error) {
    showError('Benutzer konnte nicht erstellt werden (E-Mail schon vergeben?).', error)
  }
}

async function deleteUser(user: User) {
  if (user.id === UserContext.userId) {
    showError('Du kannst dich nicht selbst löschen.', null)
    return
  }
  if (!confirm(`Benutzer "${user.name}" mit allen Terminen und Chats löschen?`)) return

  try {
    await UserService.delete(user.id)
    users.value = users.value.filter((item) => item.id !== user.id)
    delete appointmentsByUser.value[user.id]
    showMessage('Benutzer gelöscht.')
  } catch (error) {
    showError('Benutzer konnte nicht gelöscht werden.', error)
  }
}

// Start- oder Endzeit aus einem datetime-local-Feld übernehmen
function setTime(
  appointment: AppointmentSchedulerEvent,
  field: 'StartTime' | 'EndTime',
  event: Event,
) {
  const value = (event.target as HTMLInputElement).value
  if (value) appointment[field] = new Date(value)
}

// eigene Termine geändert -> UserContext aktualisieren, damit die anderen Seiten stimmen
function refreshOwnContext(userId: number) {
  if (userId === UserContext.userId) void UserContext.reload()
}

function showMessage(text: string) {
  errorMessage.value = ''
  message.value = text
}

function showError(text: string, error: unknown) {
  console.error(text, error)
  message.value = ''
  errorMessage.value = text
}

onMounted(loadAll)
</script>

<template>
  <div class="admin-view">
    <section class="page-hero p-4 p-md-5 rounded-4 mb-4">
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

    <div v-if="message" class="alert alert-success mb-4" role="status">{{ message }}</div>
    <div v-if="errorMessage" class="alert alert-danger mb-4" role="alert">{{ errorMessage }}</div>

    <!-- Neuen User hinzufügen -->
    <section v-if="showAddUser" class="card paper-card mb-4">
      <form class="card-body p-4" @submit.prevent="addUser">
        <h2 class="h5 fw-semibold mb-3">Neuer Benutzer</h2>
        <div class="row g-3">
          <div class="col-12 col-md-4">
            <label class="form-label small text-secondary">Name</label>
            <input
              v-model="newUser.name"
              class="form-control"
              placeholder="Max Mustermann"
              required
            />
          </div>
          <div class="col-12 col-md-4">
            <label class="form-label small text-secondary">E-Mail</label>
            <input v-model="newUser.email" type="email" class="form-control" required />
          </div>
          <div class="col-12 col-md-4">
            <label class="form-label small text-secondary">Passwort</label>
            <input v-model="newUser.password" type="password" class="form-control" required />
          </div>
          <div class="col-12 col-md-6">
            <label class="form-label small text-secondary">Schule</label>
            <input
              v-model="newUser.school"
              class="form-control"
              placeholder="HTL Innsbruck"
              required
            />
          </div>
          <div class="col-12 col-md-6">
            <label class="form-label small text-secondary">Klasse</label>
            <input
              v-model="newUser.schoolClass"
              class="form-control"
              placeholder="5AHIF"
              required
            />
          </div>
        </div>
        <button type="submit" class="btn btn-success mt-3">Erstellen</button>
      </form>
    </section>

    <div v-if="isLoading" class="text-secondary small mb-4">Daten werden geladen ...</div>

    <!-- eine Spalte pro User -->
    <div v-else class="admin-columns">
      <div v-for="user in users" :key="user.id" class="admin-user-column card paper-card">
        <div class="card-body pb-2 d-flex justify-content-between align-items-start">
          <div>
            <h2 class="h5 fw-semibold mb-0">{{ user.name }}</h2>
            <p class="text-secondary small mb-0">{{ user.school }} · {{ user.schoolClass }}</p>
            <p class="text-secondary small mb-0">ID: {{ user.id }} · {{ user.email }}</p>
          </div>
          <button
            class="btn btn-sm btn-outline-danger"
            title="Benutzer löschen"
            @click="deleteUser(user)"
          >
            &times;
          </button>
        </div>

        <div class="card-body pt-0">
          <div v-if="!appointmentsByUser[user.id]?.length" class="text-secondary small">
            Keine Termine.
          </div>

          <div
            v-for="appointment in appointmentsByUser[user.id]"
            :key="appointment.Id"
            class="admin-appointment-card mb-3 p-3 rounded-3 border position-relative"
          >
            <button
              class="btn-close position-absolute top-0 end-0 m-2"
              title="Termin löschen"
              @click="deleteAppointment(user.id, appointment.Id)"
            />

            <div class="mb-2">
              <label class="form-label small text-secondary mb-1">Titel</label>
              <input v-model="appointment.Subject" class="form-control form-control-sm" />
            </div>
            <div class="mb-2">
              <label class="form-label small text-secondary mb-1">Ort</label>
              <input v-model="appointment.Location" class="form-control form-control-sm" />
            </div>
            <div class="row g-2 mb-3">
              <div class="col-6">
                <label class="form-label small text-secondary mb-1">Start</label>
                <input
                  type="datetime-local"
                  class="form-control form-control-sm"
                  :value="formatLocalDateTime(appointment.StartTime)"
                  @change="setTime(appointment, 'StartTime', $event)"
                />
              </div>
              <div class="col-6">
                <label class="form-label small text-secondary mb-1">Ende</label>
                <input
                  type="datetime-local"
                  class="form-control form-control-sm"
                  :value="formatLocalDateTime(appointment.EndTime)"
                  @change="setTime(appointment, 'EndTime', $event)"
                />
              </div>
            </div>

            <button
              class="btn btn-sm btn-primary w-100"
              @click="saveAppointment(user.id, appointment)"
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
