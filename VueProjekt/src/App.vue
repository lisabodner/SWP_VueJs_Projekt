<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { clearCurrentUser, useAppData } from '@/services/AppData'
import { ChatService, chatState } from '@/services/ChatService'
import { UserContext } from '@/services/UserContext'
import { SocialService, unreadCount } from '@/services/SocialService'
import ChatList from '@/components/ChatList.vue'

const footerItems = [
  { label: 'Impressum', to: '/impressum' },
  { label: 'Über uns', to: '/ueber-uns' },
  { label: 'Kontakt', to: '/kontakt' },
]

const route = useRoute()
const router = useRouter()
const appData = useAppData()
const isProfileSectionOpen = ref(false)
const isMobileSidePanelOpen = ref(false)

const isAuthenticated = computed(() => Boolean(appData.currentUser))

// immer sichtbare Menüpunkte (badge = Zahl der ungelesenen Einträge)
const mainPages = computed(() => [
  { label: 'Home', to: '/', badge: 0 },
  ...(isAuthenticated.value
    ? [
        { label: 'Freunde', to: '/freunde', badge: 0 },
        { label: 'Gemeinsam planen', to: '/gemeinsam-planen', badge: 0 },
        { label: 'Posteingang', to: '/posteingang', badge: unreadCount.value },
      ]
    : []),
])

const profilePages = computed(() =>
  isAuthenticated.value
    ? [
        { label: 'Profil', to: '/profil' },
        { label: 'Terminüberblick', to: '/termin-ueberblick' },
        { label: 'Chat', to: '/chat' },
        ...(appData.currentUser?.isAdmin ? [{ label: 'Admin', to: '/admin' }] : []),
      ]
    : [
        { label: 'Login', to: '/login' },
        { label: 'Registrierung', to: '/registrierung' },
      ],
)

const isProfileActive = computed(() => profilePages.value.some((item) => route.path === item.to))

watch(
  () => route.path,
  () => {
    if (isProfileActive.value) {
      isProfileSectionOpen.value = true
    }
  },
  { immediate: true },
)

// Bei Login/Logout: Termine (UserContext), Freunde/Posteingang und Chatliste laden bzw. leeren
watch(
  () => appData.currentUser,
  (user) => {
    if (user) {
      void UserContext.load(user)
      SocialService.start()
      void ChatService.loadChats(user.id)
    } else {
      UserContext.clear()
      SocialService.stop()
      chatState.chats = []
    }
  },
  { immediate: true },
)

function closeMobileSidePanel() {
  isMobileSidePanelOpen.value = false
}

// rechtes Chat-Menü auf schmalen Bildschirmen (auf breiten ist es eine feste Spalte)
const isChatPanelOpen = ref(false)

function closeChatPanel() {
  isChatPanelOpen.value = false
}

// Die Buttons öffnen bzw. schließen ihr Menü. Es ist immer nur ein Menü offen:
// wird eines geöffnet, geht das andere automatisch zu.
function toggleMobileSidePanel() {
  isMobileSidePanelOpen.value = !isMobileSidePanelOpen.value
  if (isMobileSidePanelOpen.value) closeChatPanel()
}

function toggleChatPanel() {
  isChatPanelOpen.value = !isChatPanelOpen.value
  if (isChatPanelOpen.value) closeMobileSidePanel()
}

function handleLogout() {
  clearCurrentUser()
  isProfileSectionOpen.value = false
  closeMobileSidePanel()
  void router.push('/login')
}
</script>

<template>
  <div class="app-shell min-vh-100 d-flex">
    <button
      class="app-mobile-sidebar-toggle"
      type="button"
      aria-label="Seitensidebar öffnen"
      aria-controls="appSidebar"
      :aria-expanded="isMobileSidePanelOpen"
      @click="toggleMobileSidePanel"
    >
      ☰
    </button>

    <div
      class="app-nav-backdrop"
      :class="{ show: isMobileSidePanelOpen }"
      @click="closeMobileSidePanel"
    ></div>

    <!-- Sprechblase oben rechts: klappt auf schmalen Bildschirmen das Chat-Menü auf -->
    <button
      class="app-chat-panel-toggle"
      type="button"
      aria-label="Chat-Menü öffnen"
      aria-controls="chatPanel"
      :aria-expanded="isChatPanelOpen"
      @click="toggleChatPanel"
    >
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <path
          d="M4 5h16v11H9l-4 4v-4H4z"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linejoin="round"
        />
      </svg>
    </button>

    <div
      class="chat-panel-backdrop"
      :class="{ show: isChatPanelOpen }"
      @click="closeChatPanel"
    ></div>

    <aside id="chatPanel" class="chat-panel" :class="{ 'is-open': isChatPanelOpen }">
      <ChatList @navigate="closeChatPanel" />
    </aside>

    <aside id="appSidebar" class="app-sidebar" :class="{ 'is-open': isMobileSidePanelOpen }">
      <RouterLink class="app-sidebar-brand" to="/" @click="closeMobileSidePanel">
        <span>PlanPal</span>
      </RouterLink>

      <nav class="app-sidebar-nav" aria-label="Seitennavigation">
        <ul class="app-sidebar-list">
          <li v-for="item in mainPages" :key="item.to">
            <RouterLink class="app-sidebar-link" :to="item.to" @click="closeMobileSidePanel">
              {{ item.label }}
              <span v-if="item.badge > 0" class="nav-badge">{{ item.badge }}</span>
            </RouterLink>
          </li>
        </ul>

        <div class="app-sidebar-profile-section">
          <button
            class="app-sidebar-section-toggle"
            type="button"
            :aria-expanded="isProfileSectionOpen"
            @click="isProfileSectionOpen = !isProfileSectionOpen"
          >
            Profil
            <span class="app-sidebar-chevron">{{ isProfileSectionOpen ? '▾' : '▸' }}</span>
          </button>

          <ul v-if="isProfileSectionOpen" class="app-sidebar-sublist">
            <li v-for="item in profilePages" :key="item.to">
              <RouterLink class="app-sidebar-sublink" :to="item.to" @click="closeMobileSidePanel">
                {{ item.label }}
              </RouterLink>
            </li>
          </ul>
        </div>
      </nav>

      <button v-if="isAuthenticated" class="app-sidebar-logout" type="button" @click="handleLogout">
        Logout
      </button>
    </aside>

    <div class="app-content-wrapper">
      <main class="app-content">
        <div class="container-fluid py-4">
          <div class="row g-4">
            <section class="content-column col-12 col-lg-9">
              <div class="card paper-card h-100">
                <div class="card-body">
                  <h1 class="h4 fw-semibold">Inhaltsbereich</h1>
                  <p class="text-secondary mb-4">
                    Dieser Bereich ist fuer den Hauptinhalt vorgesehen.
                  </p>
                  <RouterView />
                </div>
              </div>
            </section>

            <aside class="chat-column col-lg-3 d-none d-lg-block">
              <div class="card paper-card h-100">
                <div class="card-body">
                  <ChatList />
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <footer class="app-footer py-3">
        <div class="container-fluid app-footer-inner">
          <span class="app-footer-brand text-secondary small">PlanPal</span>
          <ul class="list-unstyled app-footer-nav mb-0">
            <li v-for="item in footerItems" :key="item.to">
              <RouterLink class="app-footer-link" :to="item.to">{{ item.label }}</RouterLink>
            </li>
          </ul>
        </div>
      </footer>
    </div>
  </div>
</template>
