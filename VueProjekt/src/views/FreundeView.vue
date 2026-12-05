<script setup lang="ts">
import { ref } from 'vue'
import { useAppData } from '@/services/AppData'
import { UserService } from '@/services/UserService'
import { ApiError } from '@/services/APIService'
import {
  SocialService,
  friends,
  incomingFriendRequests,
  outgoingFriendRequests,
} from '@/services/SocialService'
import type { User } from '@/models/User'
import type { Friendship } from '@/models/Social'

const appData = useAppData()

const searchText = ref('')
const searchResults = ref<User[]>([])
const hasSearched = ref(false)
const message = ref('')
const errorMessage = ref('')

async function search() {
  const userId = appData.currentUser?.id
  if (userId === undefined || !searchText.value.trim()) return

  try {
    searchResults.value = await UserService.search(searchText.value.trim(), userId)
    hasSearched.value = true
  } catch (error) {
    showError('Die Suche ist fehlgeschlagen.', error)
  }
}

// Wie steht der gefundene User zu mir? (für den Button in der Suchliste)
function findFriendship(user: User): Friendship | undefined {
  return [...friends.value, ...incomingFriendRequests.value, ...outgoingFriendRequests.value].find(
    (friendship) => friendship.user.id === user.id,
  )
}

async function sendRequest(user: User) {
  await run(() => SocialService.sendFriendRequest(user.id), `Anfrage an ${user.name} gesendet.`)
}

async function accept(friendship: Friendship) {
  await run(
    () => SocialService.acceptFriendRequest(friendship.id),
    `Du bist jetzt mit ${friendship.user.name} befreundet.`,
  )
}

async function removeFriend(friendship: Friendship) {
  if (!confirm(`Freundschaft mit ${friendship.user.name} beenden?`)) return
  await run(() => SocialService.removeFriendship(friendship.id), 'Freundschaft beendet.')
}

// führt eine Aktion aus und zeigt Erfolg oder Fehler an
async function run(action: () => Promise<void>, successMessage: string) {
  try {
    await action()
    errorMessage.value = ''
    message.value = successMessage
  } catch (error) {
    // Fehlertext vom Backend anzeigen, z. B. "Ihr seid schon befreundet."
    const text = error instanceof ApiError && error.serverMessage ? error.serverMessage : ''
    showError(text || 'Das hat leider nicht geklappt.', error)
  }
}

function showError(text: string, error: unknown) {
  console.error(text, error)
  message.value = ''
  errorMessage.value = text
}
</script>

<template>
  <article class="freunde-view">
    <section class="page-hero p-4 p-md-5 rounded-4 mb-4">
      <h1 class="display-6 fw-semibold mb-2">Freunde</h1>
      <p class="lead text-secondary mb-0">
        Suche nach Mitschülerinnen und Mitschülern und schick ihnen eine Freundschaftsanfrage. Mit
        Freunden kannst du unter „Gemeinsam planen“ Termine abstimmen.
      </p>
    </section>

    <div v-if="message" class="alert alert-success mb-4" role="status">{{ message }}</div>
    <div v-if="errorMessage" class="alert alert-danger mb-4" role="alert">{{ errorMessage }}</div>

    <!-- Suche -->
    <section class="card paper-card mb-4">
      <div class="card-body p-4">
        <h2 class="h4 mb-3">User suchen</h2>
        <form class="d-flex gap-2 mb-3" @submit.prevent="search">
          <input
            v-model="searchText"
            type="search"
            class="form-control"
            placeholder="Name eingeben, z. B. Lisa"
          />
          <button type="submit" class="btn btn-primary" :disabled="!searchText.trim()">
            Suchen
          </button>
        </form>

        <p v-if="hasSearched && searchResults.length === 0" class="text-secondary mb-0">
          Niemand gefunden.
        </p>
        <ul class="list-unstyled mb-0">
          <li
            v-for="user in searchResults"
            :key="user.id"
            class="friend-row d-flex justify-content-between align-items-center gap-2"
          >
            <span>
              {{ user.name }}
              <span class="text-secondary small">· {{ user.school }} {{ user.schoolClass }}</span>
            </span>

            <span v-if="findFriendship(user)?.isAccepted" class="text-secondary">Befreundet</span>
            <button
              v-else-if="findFriendship(user)?.incoming"
              class="btn btn-sm btn-primary"
              @click="accept(findFriendship(user)!)"
            >
              Anfrage annehmen
            </button>
            <span v-else-if="findFriendship(user)" class="text-secondary">Angefragt</span>
            <button v-else class="btn btn-sm btn-outline-secondary" @click="sendRequest(user)">
              Anfrage senden
            </button>
          </li>
        </ul>
      </div>
    </section>

    <!-- eigene Freunde -->
    <section class="card paper-card">
      <div class="card-body p-4">
        <h2 class="h4 mb-3">Meine Freunde ({{ friends.length }})</h2>
        <p v-if="friends.length === 0" class="text-secondary mb-0">
          Du hast noch keine Freunde hinzugefügt.
        </p>
        <ul class="list-unstyled mb-0">
          <li
            v-for="friendship in friends"
            :key="friendship.id"
            class="friend-row d-flex justify-content-between align-items-center gap-2"
          >
            <span>
              {{ friendship.user.name }}
              <span class="text-secondary small">
                · {{ friendship.user.school }} {{ friendship.user.schoolClass }}
              </span>
            </span>
            <button class="btn btn-sm btn-outline-secondary" @click="removeFriend(friendship)">
              Entfernen
            </button>
          </li>
        </ul>
      </div>
    </section>
  </article>
</template>
