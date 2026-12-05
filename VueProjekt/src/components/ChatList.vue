<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'
import { chatState } from '@/services/ChatService'

// Liste der gespeicherten Chats. Wird in der rechten Spalte (breiter Bildschirm)
// und im ausklappbaren Chat-Menü (schmaler Bildschirm) verwendet.

// "navigate" wird bei jedem Klick auf einen Link gemeldet, damit das Menü zugehen kann
const emit = defineEmits<{ navigate: [] }>()
const route = useRoute()
</script>

<template>
  <RouterLink class="chat-sidebar-link" to="/chat" @click="emit('navigate')">
    <span class="chat-sidebar-brand" aria-hidden="true">+</span>
    Neuer Chat
  </RouterLink>

  <ul class="list-unstyled mt-3 mb-0">
    <li v-for="chat in chatState.chats" :key="chat.id">
      <RouterLink
        class="chat-sidebar-link"
        :class="{ active: route.path === '/chat' && route.query.id === String(chat.id) }"
        :to="{ path: '/chat', query: { id: chat.id } }"
        @click="emit('navigate')"
      >
        <span aria-hidden="true">💬</span>
        <span class="text-truncate">{{ chat.title }}</span>
      </RouterLink>
    </li>
  </ul>
</template>
