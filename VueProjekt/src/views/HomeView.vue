<script setup lang="ts">
import { computed, provide } from 'vue'
import { RouterLink } from 'vue-router'
import { ScheduleComponent, Agenda } from '@syncfusion/ej2-vue-schedule'
import { useAppData } from '@/services/AppData'
import { UserContext } from '@/services/UserContext'
import {
  SocialService,
  friends,
  incomingFriendRequests,
  outgoingFriendRequests,
} from '@/services/SocialService'
import type { Friendship } from '@/models/Social'

provide('schedule', [Agenda])

const appData = useAppData()
// Termine kommen aus dem UserContext (Kopien, weil der Scheduler die Daten verändert)
const schedulerEvents = computed(() => UserContext.appointments.map((item) => ({ ...item })))

// Freundschaftsanfrage annehmen oder ablehnen/zurückziehen
async function decide(request: Friendship, accept: boolean) {
  try {
    if (accept) {
      await SocialService.acceptFriendRequest(request.id)
    } else {
      await SocialService.removeFriendship(request.id)
    }
  } catch (error) {
    console.error('Failed to update friend request', error)
  }
}

const highlights = [
  {
    title: 'Saubere Projektstruktur',
    text: 'Klare Trennung zwischen Layout, Navigation und einzelnen Views.',
  },
  {
    title: 'Vue 3 mit TypeScript',
    text: 'Moderne Komponenten mit Composition API und nachvollziehbaren Datenflüssen.',
  },
  {
    title: 'Bootstrap als Basis',
    text: 'Ein einfaches, responsives Layout, das sich schnell weiter ausbauen lässt.',
  },
]
</script>

<template>
  <div class="home-view">
    <section class="page-hero p-4 p-md-5 rounded-4 mb-4">
      <p class="text-uppercase text-secondary small mb-2">PlanPal</p>
      <h1 class="display-6 fw-semibold mb-3">Willkommen auf der Startseite</h1>
      <p class="lead text-secondary mb-4">
        Diese Home-Komponente liefert einen einfachen Einstieg mit Überblick über das Projekt und
        schnellen Zugriff auf die wichtigsten Bereiche.
      </p>

      <div class="d-grid gap-2 d-sm-flex">
        <RouterLink class="btn btn-primary rounded-pill px-4" to="/profil">Zum Profil</RouterLink>
        <RouterLink class="btn btn-outline-secondary rounded-pill px-4" to="/ueber-uns"
          >Über uns</RouterLink
        >
      </div>
    </section>

    <section v-if="appData.currentUser" class="card paper-card overflow-hidden mb-4">
      <div class="profil-scheduler-frame p-2 p-sm-3">
        <ScheduleComponent
          height="100%"
          width="100%"
          :readonly="true"
          currentView="Agenda"
          :views="['Agenda']"
          :eventSettings="{ dataSource: schedulerEvents }"
        />
      </div>
    </section>

    <!-- Freunde und offene Freundschaftsanfragen -->
    <section v-if="appData.currentUser" class="row g-3 mb-4">
      <div class="col-12 col-md-6">
        <div class="card paper-card h-100">
          <div class="card-body">
            <h2 class="h4 mb-3">Meine Freunde</h2>
            <p v-if="friends.length === 0" class="text-secondary mb-0">
              Noch keine Freunde -
              <RouterLink to="/freunde">jetzt welche suchen</RouterLink>.
            </p>
            <ul class="list-unstyled mb-0">
              <li v-for="friendship in friends" :key="friendship.id" class="friend-row">
                {{ friendship.user.name }}
                <span class="text-secondary small">· {{ friendship.user.schoolClass }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div class="col-12 col-md-6">
        <div class="card paper-card h-100">
          <div class="card-body">
            <h2 class="h4 mb-3">Freundschaftsanfragen</h2>
            <p
              v-if="incomingFriendRequests.length === 0 && outgoingFriendRequests.length === 0"
              class="text-secondary mb-0"
            >
              Keine offenen Anfragen.
            </p>
            <ul class="list-unstyled mb-0">
              <li
                v-for="request in incomingFriendRequests"
                :key="request.id"
                class="friend-row d-flex justify-content-between align-items-center gap-2"
              >
                <span>{{ request.user.name }} möchte befreundet sein</span>
                <span class="d-flex gap-1">
                  <button class="btn btn-sm btn-primary" @click="decide(request, true)">
                    Annehmen
                  </button>
                  <button class="btn btn-sm btn-outline-secondary" @click="decide(request, false)">
                    Ablehnen
                  </button>
                </span>
              </li>
              <li
                v-for="request in outgoingFriendRequests"
                :key="request.id"
                class="friend-row d-flex justify-content-between align-items-center gap-2"
              >
                <span>
                  {{ request.user.name }}
                  <span class="text-secondary small">· wartet auf Antwort</span>
                </span>
                <button class="btn btn-sm btn-outline-secondary" @click="decide(request, false)">
                  Zurückziehen
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="row g-3">
      <div v-for="item in highlights" :key="item.title" class="col-12 col-md-4">
        <div class="card paper-card h-100">
          <div class="card-body">
            <h2 class="h5 card-title">{{ item.title }}</h2>
            <p class="card-text text-secondary mb-0">{{ item.text }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
