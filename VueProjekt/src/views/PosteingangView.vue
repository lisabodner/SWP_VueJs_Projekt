<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { SocialService, inbox } from '@/services/SocialService'
import type { ChangeRequest, Friendship } from '@/models/Social'
import { formatReadableDateTime } from '@/utils/date'

// Welche Einträge waren beim Öffnen ungelesen? Sie bleiben während des Besuchs markiert,
// auch wenn sie im Backend sofort als gelesen gespeichert werden.
const unreadKeys = ref(new Set<string>())
const message = ref('')
const errorMessage = ref('')

onMounted(async () => {
  try {
    await SocialService.refresh()
    unreadKeys.value = new Set([
      ...inbox.value.friendRequests.filter((r) => !r.isRead).map((r) => `friend-${r.id}`),
      ...inbox.value.changeRequests.filter((r) => !r.isRead).map((r) => `change-${r.id}`),
      ...inbox.value.decisions.filter((r) => !r.isRead).map((r) => `decision-${r.id}`),
    ])
    if (unreadKeys.value.size > 0) {
      await SocialService.markInboxAsRead()
    }
  } catch (error) {
    showError('Der Posteingang konnte nicht geladen werden.', error)
  }
})

async function decideFriendRequest(request: Friendship, accept: boolean) {
  await run(
    () =>
      accept
        ? SocialService.acceptFriendRequest(request.id)
        : SocialService.removeFriendship(request.id),
    accept ? `Du bist jetzt mit ${request.user.name} befreundet.` : 'Anfrage abgelehnt.',
  )
}

async function decideChangeRequest(request: ChangeRequest, accept: boolean) {
  await run(
    () => SocialService.decideChangeRequest(request.id, accept),
    accept ? `Termin „${request.appointmentTitle}" wurde verschoben.` : 'Anfrage abgelehnt.',
  )
}

async function run(action: () => Promise<void>, successMessage: string) {
  try {
    await action()
    errorMessage.value = ''
    message.value = successMessage
  } catch (error) {
    showError('Das hat leider nicht geklappt.', error)
  }
}

function showError(text: string, error: unknown) {
  console.error(text, error)
  message.value = ''
  errorMessage.value = text
}
</script>

<template>
  <article class="posteingang-view">
    <section class="page-hero p-4 p-md-5 rounded-4 mb-4">
      <h1 class="display-6 fw-semibold mb-2">Posteingang</h1>
      <p class="lead text-secondary mb-0">
        Hier landen Freundschaftsanfragen, Anfragen von Freunden, deine Termine zu verschieben, und
        die Antworten auf deine eigenen Anfragen. Neue Einträge sind markiert.
      </p>
    </section>

    <div v-if="message" class="alert alert-success mb-4" role="status">{{ message }}</div>
    <div v-if="errorMessage" class="alert alert-danger mb-4" role="alert">{{ errorMessage }}</div>

    <p
      v-if="
        inbox.friendRequests.length === 0 &&
        inbox.changeRequests.length === 0 &&
        inbox.decisions.length === 0
      "
      class="text-secondary"
    >
      Keine Nachrichten. 🎉
    </p>

    <div class="d-flex flex-column gap-3">
      <!-- Verschiebe-Anfragen -->
      <div
        v-for="request in inbox.changeRequests"
        :key="`change-${request.id}`"
        class="card paper-card inbox-item"
        :class="{ 'inbox-item-unread': unreadKeys.has(`change-${request.id}`) }"
      >
        <div class="card-body p-3 p-md-4">
          <span v-if="unreadKeys.has(`change-${request.id}`)" class="unread-stamp">NEU</span>
          <h2 class="h5 mb-2">
            {{ request.requester.name }} möchte „{{ request.appointmentTitle }}“ verschieben
          </h2>
          <p class="mb-1">
            <span class="text-secondary">Bisher:</span>
            <s>
              {{ formatReadableDateTime(request.oldStartTime) }} bis
              {{ formatReadableDateTime(request.oldEndTime) }}
            </s>
          </p>
          <p class="mb-3">
            <span class="text-secondary">Neu:</span>
            {{ formatReadableDateTime(request.newStartTime) }} bis
            {{ formatReadableDateTime(request.newEndTime) }}
          </p>
          <div class="d-flex gap-2">
            <button class="btn btn-sm btn-primary" @click="decideChangeRequest(request, true)">
              Verschieben
            </button>
            <button
              class="btn btn-sm btn-outline-secondary"
              @click="decideChangeRequest(request, false)"
            >
              Ablehnen
            </button>
          </div>
        </div>
      </div>

      <!-- Antworten auf eigene Verschiebe-Anfragen (bleiben 14 Tage sichtbar) -->
      <div
        v-for="decision in inbox.decisions"
        :key="`decision-${decision.id}`"
        class="card paper-card inbox-item"
        :class="{ 'inbox-item-unread': unreadKeys.has(`decision-${decision.id}`) }"
      >
        <div class="card-body p-3 p-md-4">
          <span v-if="unreadKeys.has(`decision-${decision.id}`)" class="unread-stamp">NEU</span>
          <h2 class="h5 mb-2">
            {{ decision.status === 'accepted' ? '✅' : '❌' }}
            {{ decision.owner.name }} hat deine Anfrage für „{{ decision.appointmentTitle }}“
            {{ decision.status === 'accepted' ? 'angenommen' : 'abgelehnt' }}
          </h2>
          <p class="text-secondary mb-0">
            Vorgeschlagen: {{ formatReadableDateTime(decision.newStartTime) }} bis
            {{ formatReadableDateTime(decision.newEndTime) }}
            <template v-if="decision.decidedAt">
              · beantwortet am {{ formatReadableDateTime(decision.decidedAt) }}
            </template>
          </p>
        </div>
      </div>

      <!-- Freundschaftsanfragen -->
      <div
        v-for="request in inbox.friendRequests"
        :key="`friend-${request.id}`"
        class="card paper-card inbox-item"
        :class="{ 'inbox-item-unread': unreadKeys.has(`friend-${request.id}`) }"
      >
        <div class="card-body p-3 p-md-4">
          <span v-if="unreadKeys.has(`friend-${request.id}`)" class="unread-stamp">NEU</span>
          <h2 class="h5 mb-2">{{ request.user.name }} möchte mit dir befreundet sein</h2>
          <p class="text-secondary mb-3">
            {{ request.user.school }} {{ request.user.schoolClass }} · gesendet am
            {{ formatReadableDateTime(request.createdAt) }}
          </p>
          <div class="d-flex gap-2">
            <button class="btn btn-sm btn-primary" @click="decideFriendRequest(request, true)">
              Annehmen
            </button>
            <button
              class="btn btn-sm btn-outline-secondary"
              @click="decideFriendRequest(request, false)"
            >
              Ablehnen
            </button>
          </div>
        </div>
      </div>
    </div>
  </article>
</template>
