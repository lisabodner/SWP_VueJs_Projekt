<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppData } from '@/services/AppData'
import { ChatService } from '@/services/ChatService'
import { ChatTools } from '@/services/ChatTools'
import { CHAT_AUTHOR, type ChatMessageModel } from '@/dto/ChatDto'

const appData = useAppData()
const route = useRoute()
const router = useRouter()
const messages = ref<ChatMessageModel[]>([])
const currentPrompt = ref('')
const isLoadingChat = ref(false)
const isSendingMessage = ref(false)
const chatError = ref('')

// /chat?id=5 -> Chat 5 öffnen, /chat -> neuer (leerer) Chat
const chatId = computed(() => (route.query.id ? Number(route.query.id) : null))

async function loadChatHistory() {
  const userId = appData.currentUser?.id
  chatError.value = ''
  if (userId === undefined || chatId.value === null) {
    messages.value = []
    return
  }

  try {
    isLoadingChat.value = true
    const chat = await ChatService.getChat(userId, chatId.value)
    messages.value = chat.messages
  } catch (error) {
    console.error('Failed to load chat history', error)
    chatError.value = 'Der Chatverlauf konnte nicht geladen werden.'
  } finally {
    isLoadingChat.value = false
  }
}

async function sendMessage() {
  const userId = appData.currentUser?.id
  const prompt = currentPrompt.value.trim()
  if (userId === undefined || !prompt || isSendingMessage.value) return

  try {
    isSendingMessage.value = true
    chatError.value = ''

    const userMessage: ChatMessageModel = { author: CHAT_AUTHOR.user, text: prompt }
    const botMessage = await ChatService.sendMessage(prompt, messages.value)
    const newMessages = [userMessage, botMessage]
    messages.value.push(...newMessages)
    currentPrompt.value = ''

    // speichern: neuer Chat wird angelegt, bestehender Chat wird ergänzt
    if (chatId.value === null) {
      const chat = await ChatService.createChat(userId, prompt.slice(0, 40), newMessages)
      await router.replace({ path: '/chat', query: { id: chat.id } })
    } else {
      await ChatService.addMessages(userId, chatId.value, newMessages)
    }
    await ChatService.loadChats(userId)
  } catch (error) {
    console.error('Failed to save chat', error)
    chatError.value = 'Der Chat konnte nicht gespeichert werden.'
  } finally {
    isSendingMessage.value = false
  }
}

watch([() => appData.currentUser?.id, chatId], loadChatHistory, { immediate: true })
</script>

<template>
  <div class="chat-view">
    <section class="page-hero p-4 p-md-5 rounded-4 mb-4">
      <div class="d-flex flex-column flex-lg-row align-items-lg-end justify-content-between gap-3">
        <div>
          <h1 class="display-6 fw-semibold mb-2">Support Chat</h1>
          <p class="lead text-secondary mb-0">
            Hier kannst du mit dem KI-Assistenten chatten. Er kennt deine Termine und kann sie
            anlegen, verschieben und löschen.
          </p>
        </div>
        <div class="text-lg-end">
          <p class="text-secondary small mb-1">Aktuelle Ansicht</p>
          <p class="fw-semibold mb-0">KI-Terminassistent</p>
        </div>
      </div>
    </section>

    <section class="card paper-card mb-4">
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

    <section class="card paper-card overflow-hidden">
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
              <div class="small text-muted">{{ msg.author }}</div>
              <div class="chat-message p-2 bg-light rounded">
                {{ ChatTools.forDisplay(msg.text) }}
              </div>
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
              :disabled="!currentPrompt.trim() || isSendingMessage"
              @click="sendMessage"
            >
              {{ isSendingMessage ? 'Sendet ...' : 'Senden' }}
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

/* Zeilenumbrüche aus der KI-Antwort anzeigen */
.chat-message {
  white-space: pre-wrap;
}
</style>
