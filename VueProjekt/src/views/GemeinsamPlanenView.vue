<script setup lang="ts">
import { computed, onMounted, provide, ref, watch } from 'vue'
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
import { AppointmentService } from '@/services/AppointmentService'
import { SocialService, friends } from '@/services/SocialService'
import { ApiError } from '@/services/APIService'
import {
  fromSchedulerData,
  type AppointmentSchedulerEvent,
  type SchedulerActionArgs,
} from '@/dto/Appointment'
import type { ChangeRequest } from '@/models/Social'

provide('schedule', [Week, WorkWeek, Month, Agenda, DragAndDrop, Resize])

// eigene Termine in Füller-Blau, jeder Freund bekommt eine eigene Farbe
const OWN_COLOR = '#1f4fae'
const FRIEND_COLORS = ['#2e8b57', '#d9822b', '#8e44ad', '#c0392b', '#16a085', '#b8860b', '#d63384']

// Termin im Kalender: zusätzlich wem er gehört und wie er aussieht
type CalendarEvent = AppointmentSchedulerEvent & {
  Color: string
  IsReadonly: boolean // Syncfusion: Termin kann nicht verschoben/bearbeitet werden
  IsPreview: boolean // gestrichelte Vorschau einer offenen Verschiebe-Anfrage
}

const appData = useAppData()
const selectedFriendIds = ref<number[]>([])
const friendAppointments = ref<Record<number, AppointmentSchedulerEvent[]>>({})
const outgoingRequests = ref<ChangeRequest[]>([])
const message = ref('')
const errorMessage = ref('')

function ownUserId(): number {
  return appData.currentUser?.id ?? 0
}

function colorFor(userId: number): string {
  if (userId === ownUserId()) return OWN_COLOR
  const index = friends.value.findIndex((friendship) => friendship.user.id === userId)
  return FRIEND_COLORS[index % FRIEND_COLORS.length] ?? OWN_COLOR
}

function nameOf(userId: number): string {
  return friends.value.find((friendship) => friendship.user.id === userId)?.user.name ?? 'Freund'
}

// ===== Laden =====

// beim ersten Laden der Freundesliste sind alle Freunde ausgewählt
let isFirstFriendList = true
watch(
  friends,
  (list) => {
    if (isFirstFriendList && list.length > 0) {
      selectedFriendIds.value = list.map((friendship) => friendship.user.id)
      isFirstFriendList = false
    }
  },
  { immediate: true },
)

// Termine neu ausgewählter Freunde laden
watch(selectedFriendIds, (ids) => {
  for (const id of ids) {
    if (!friendAppointments.value[id]) void loadFriendAppointments(id)
  }
})

async function loadFriendAppointments(friendId: number) {
  try {
    friendAppointments.value[friendId] = await AppointmentService.getByUserId(friendId)
  } catch (error) {
    showError(`Die Termine von ${nameOf(friendId)} konnten nicht geladen werden.`, error)
  }
}

async function loadOutgoingRequests() {
  try {
    outgoingRequests.value = await SocialService.getOutgoingChangeRequests()
  } catch (error) {
    showError('Deine offenen Anfragen konnten nicht geladen werden.', error)
  }
}

// alles neu laden, z. B. nachdem ein Freund eine Anfrage angenommen hat
async function reloadAll() {
  await Promise.all([
    UserContext.reload(),
    loadOutgoingRequests(),
    ...selectedFriendIds.value.map(loadFriendAppointments),
  ])
}

onMounted(loadOutgoingRequests)

// ===== Termine für den Kalender =====

const calendarEvents = computed<CalendarEvent[]>(() => {
  const own = UserContext.appointments.map((appointment) => ({
    ...appointment,
    Color: OWN_COLOR,
    IsReadonly: false,
    IsPreview: false,
  }))

  const ofFriends = selectedFriendIds.value.flatMap((friendId) =>
    (friendAppointments.value[friendId] ?? []).map((appointment) => ({
      ...appointment,
      Subject: `${nameOf(friendId)}: ${appointment.Subject}`,
      Color: colorFor(friendId),
      IsReadonly: false,
      IsPreview: false,
    })),
  )

  // offene Verschiebe-Anfragen als Vorschau an der neuen Stelle
  const previews = outgoingRequests.value
    .filter((request) => selectedFriendIds.value.includes(request.owner.id))
    .map((request) => ({
      Id: -1_000_000 - request.id, // eigene ID-Reihe, damit sie nicht mit echten Terminen kollidiert
      Subject: `Vorschlag: ${request.owner.name}: ${request.appointmentTitle}`,
      StartTime: request.newStartTime,
      EndTime: request.newEndTime,
      Location: '',
      Latitude: null,
      Longitude: null,
      UserId: request.owner.id,
      Color: colorFor(request.owner.id),
      IsReadonly: true,
      IsPreview: true,
    }))

  return [...own, ...ofFriends, ...previews]
})

// Farbe pro Person setzen (wird von Syncfusion für jeden Termin aufgerufen)
function handleEventRendered(args: { data: CalendarEvent; element: HTMLElement }) {
  args.element.style.backgroundColor = args.data.Color
  if (args.data.IsPreview) {
    args.element.classList.add('preview-event')
  }
}

// ===== Änderungen im Kalender =====

function handleSchedulerAction(args: SchedulerActionArgs) {
  const raw = Array.isArray(args.data) ? args.data[0] : args.data
  if (!raw) return
  const ownerId = Number(raw.UserId ?? ownUserId())
  const isOwn = ownerId === ownUserId()

  if (args.requestType === 'eventCreate') {
    // neue Termine gehören immer einem selbst
    args.cancel = true
    void run(
      () => UserContext.createAppointment(fromSchedulerData(raw, ownUserId())),
      'Termin wurde erstellt.',
    )
  } else if (args.requestType === 'eventChange' && isOwn) {
    void run(
      () => UserContext.updateAppointment(fromSchedulerData(raw, ownUserId())),
      'Termin wurde gespeichert.',
    )
  } else if (args.requestType === 'eventChange') {
    // Termin eines Freundes: nicht wirklich verschieben, sondern eine Anfrage schicken
    args.cancel = true
    void run(
      async () => {
        await SocialService.requestAppointmentChange(
          Number(raw.Id),
          new Date(raw.StartTime ?? Date.now()),
          new Date(raw.EndTime ?? Date.now()),
        )
        await loadOutgoingRequests()
      },
      `Anfrage an ${nameOf(ownerId)} gesendet. Der Termin wird verschoben, sobald sie angenommen wird.`,
    )
  } else if (args.requestType === 'eventRemove' && isOwn) {
    args.cancel = true
    void run(() => UserContext.deleteAppointment(Number(raw.Id)), 'Termin wurde gelöscht.')
  } else if (args.requestType === 'eventRemove') {
    args.cancel = true
    showError('Termine von Freunden kannst du nicht löschen.', null)
  }
}

// führt eine Aktion aus und zeigt Erfolg oder Fehler an
async function run(action: () => Promise<unknown>, successMessage: string) {
  try {
    await action()
    errorMessage.value = ''
    message.value = successMessage
  } catch (error) {
    const text = error instanceof ApiError && error.serverMessage ? error.serverMessage : ''
    showError(text || 'Das hat leider nicht geklappt.', error)
    void UserContext.reload()
  }
}

function showError(text: string, error: unknown) {
  if (error) console.error(text, error)
  message.value = ''
  errorMessage.value = text
}
</script>

<template>
  <article class="gemeinsam-planen-view">
    <section class="page-hero p-4 p-md-5 rounded-4 mb-4">
      <h1 class="display-6 fw-semibold mb-2">Gemeinsam planen</h1>
      <p class="lead text-secondary mb-0">
        Hier siehst du deine Termine und die deiner Freunde. Eigene Termine kannst du direkt
        verschieben. Verschiebst du einen Termin eines Freundes, bekommt er eine Anfrage in seinen
        Posteingang - bis dahin siehst du deinen Vorschlag gestrichelt.
      </p>
    </section>

    <!-- Auswahl der Freunde -->
    <section class="card paper-card mb-4">
      <div class="card-body p-4">
        <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
          <h2 class="h4 mb-0">Wer soll angezeigt werden?</h2>
          <button class="btn btn-sm btn-outline-secondary" @click="reloadAll">Aktualisieren</button>
        </div>

        <div class="d-flex flex-wrap gap-3">
          <span class="person-option">
            <span class="color-dot" :style="{ backgroundColor: OWN_COLOR }"></span>
            Ich
          </span>
          <label v-for="friendship in friends" :key="friendship.id" class="person-option">
            <input v-model="selectedFriendIds" type="checkbox" :value="friendship.user.id" />
            <span
              class="color-dot"
              :style="{ backgroundColor: colorFor(friendship.user.id) }"
            ></span>
            {{ friendship.user.name }}
          </label>
        </div>
        <p v-if="friends.length === 0" class="text-secondary mb-0 mt-2">
          Du hast noch keine Freunde. Unter „Freunde“ kannst du welche hinzufügen.
        </p>
      </div>
    </section>

    <div v-if="message" class="alert alert-success mb-4" role="status">{{ message }}</div>
    <div v-if="errorMessage" class="alert alert-danger mb-4" role="alert">{{ errorMessage }}</div>

    <section class="card paper-card overflow-hidden">
      <div class="profil-scheduler-frame px-2 px-sm-3 py-3">
        <ScheduleComponent
          :allowDragAndDrop="true"
          :allowResizing="true"
          height="100%"
          width="100%"
          currentView="WorkWeek"
          :views="['Week', 'WorkWeek', 'Month', 'Agenda']"
          :eventSettings="{ dataSource: calendarEvents }"
          :eventRendered="handleEventRendered"
          :actionBegin="handleSchedulerAction"
        />
      </div>
    </section>
  </article>
</template>
