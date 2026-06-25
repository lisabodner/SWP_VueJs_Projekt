<script setup lang="ts">
import { ref, watch } from 'vue'
import { useAppData } from '@/services/AppData'
import { ChatService } from '@/services/ChatService'
import type { ChatServiceResponse, ChatMessageModel } from '@/dto/ChatDto'

const appData = useAppData()
const messages = ref<ChatMessageModel[]>([])
const isLoadingChat = ref(false)
const chatError = ref('')
const isSendingMessage = ref(false)
const currentPrompt = ref('')

async function loadChatHistory() {
  const userId = appData.currentUser?.id
  if (typeof userId !== 'number') {
    messages.value = []
    chatError.value = ''
    return
  }

  try {
    isLoadingChat.value = true
    chatError.value = ''
    // derzeit keine persistente Historie in ChatService; placeholder
    messages.value = []
  } catch (error) {
    console.error('Failed to load chat history', error)
    chatError.value = 'Der Chatverlauf konnte nicht geladen werden.'
  } finally {
    isLoadingChat.value = false
  }
}

async function sendMessage() {
  const userId = appData.currentUser?.id
  if (typeof userId !== 'number') {
    chatError.value = 'Keine eingeloggte Session gefunden.'
    return
  }

  if (!currentPrompt.value.trim()) return

  try {
    isSendingMessage.value = true
    chatError.value = ''

    const result: ChatServiceResponse = await ChatService.sendMessage(userId, currentPrompt.value)
    messages.value.push(result.userMessage)
    messages.value.push(result.botMessage)
    currentPrompt.value = ''
  } catch (error) {
    console.error('SendMessage failed', error)
    chatError.value = 'Nachricht konnte nicht gesendet werden.'
  } finally {
    isSendingMessage.value = false
  }
}

watch(
  () => appData.currentUser?.id,
  () => {
    void loadChatHistory()
  },
  { immediate: true },
)
</script>

<template>
  <div class="chat-view">
    <section class="apple-hero p-4 p-md-5 rounded-4 mb-4">
      <div class="d-flex flex-column flex-lg-row align-items-lg-end justify-content-between gap-3">
        <div>
          <h1 class="display-6 fw-semibold mb-2">Support Chat</h1>
          <p class="lead text-secondary mb-0">
            Hier kannst du direkt mit unserem Support-Assistenten chatten.
          </p>
        </div>
        <div class="text-lg-end">
          <p class="text-secondary small mb-1">Aktuelle Ansicht</p>
          <p class="fw-semibold mb-0">Fallback Chat UI</p>
        </div>
      </div>
    </section>

    <section class="card glass-card mb-4">
      <div class="card-body p-4 p-md-5">
        <div
          class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
        >
          <div>
            <p class="text-secondary small mb-1">Aktiver Chat-Partner</p>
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
            </div>
            <div v-else>Bitte melde dich an, um den Chat zu nutzen.</div>
          </div>
        </div>
      </div>
    </section>

    <section class="card glass-card overflow-hidden">
      <div class="card-body p-0">
        <div class="px-4 pt-4 pb-2">
          <div v-if="isLoadingChat" class="text-secondary small">Chatverlauf wird geladen ...</div>
          <div v-else-if="chatError" class="alert alert-danger mb-0" role="alert">
            {{ chatError }}
          </div>
        </div>

        <div class="chat-frame px-2 px-sm-3 pb-3 pb-sm-4">
          <div class="mb-3">
            <div v-for="(msg, idx) in messages" :key="idx" class="mb-2">
              <div class="small text-muted">{{ msg.author ?? '' }}</div>
              <div class="p-2 bg-light rounded">{{ msg.text }}</div>
            </div>
          </div>

          <div class="d-flex gap-2">
            <input
              v-model="currentPrompt"
              type="text"
              class="form-control"
              :disabled="!appData.currentUser || isSendingMessage"
              @keyup.enter="sendMessage"
            />
            <button
              class="btn btn-primary"
              @click="sendMessage"
              :disabled="!currentPrompt.trim() || isSendingMessage"
            >
              Senden
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.chat-frame {
  min-height: 300px;
}
</style>
