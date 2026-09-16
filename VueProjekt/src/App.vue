<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { clearCurrentUser, useAppData } from '@/services/AppData'

const mainPages = [
  { label: 'Home', to: '/' },
  { label: 'Impressum', to: '/imperssum' },
  { label: 'Über uns', to: '/ueber-uns' },
  { label: 'Kontakt', to: '/kontakt' },
]

const footerItems = [
  { label: 'Impressum', to: '/imperssum' },
  { label: 'Über uns', to: '/ueber-uns' },
  { label: 'Kontakt', to: '/kontakt' },
]

const route = useRoute()
const router = useRouter()
const appData = useAppData()
const isProfileSectionOpen = ref(false)
const isMobileSidePanelOpen = ref(false)

const isAuthenticated = computed(() => Boolean(appData.currentUser))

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

const closeMobileSidePanel = () => {
  isMobileSidePanelOpen.value = false
}

const toggleMobileSidePanel = () => {
  isMobileSidePanelOpen.value = !isMobileSidePanelOpen.value
}

const toggleProfileSection = () => {
  isProfileSectionOpen.value = !isProfileSectionOpen.value
}

const closeSidebarOnNavigate = () => {
  closeMobileSidePanel()
}

const handleLogout = () => {
  clearCurrentUser()
  isProfileSectionOpen.value = false
  closeMobileSidePanel()
  router.push('/login')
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

    <aside id="appSidebar" class="app-sidebar" :class="{ 'is-open': isMobileSidePanelOpen }">
      <RouterLink class="app-sidebar-brand" to="/" @click="closeSidebarOnNavigate">
        <span>VB</span>
      </RouterLink>

      <nav class="app-sidebar-nav" aria-label="Seitennavigation">
        <ul class="app-sidebar-list">
          <li v-for="item in mainPages" :key="item.to">
            <RouterLink class="app-sidebar-link" :to="item.to" @click="closeSidebarOnNavigate">
              {{ item.label }}
            </RouterLink>
          </li>
        </ul>

        <div class="app-sidebar-profile-section">
          <button
            class="app-sidebar-section-toggle"
            type="button"
            :aria-expanded="isProfileSectionOpen"
            @click="toggleProfileSection"
          >
            Profil
            <span class="app-sidebar-chevron">{{ isProfileSectionOpen ? '▾' : '▸' }}</span>
          </button>

          <ul v-if="isProfileSectionOpen" class="app-sidebar-sublist">
            <li v-for="item in profilePages" :key="item.to">
              <RouterLink class="app-sidebar-sublink" :to="item.to" @click="closeSidebarOnNavigate">
                {{ item.label }}
              </RouterLink>
            </li>
          </ul>
        </div>
      </nav>

      <button class="app-sidebar-logout" type="button" @click="handleLogout">Logout</button>
    </aside>

    <div class="app-content-wrapper">
      <main class="app-content">
        <div class="container-fluid py-4">
          <div class="row g-4">
            <section class="col-12 col-lg-9">
              <div class="card glass-card h-100">
                <div class="card-body">
                  <h1 class="h4 fw-semibold">Inhaltsbereich</h1>
                  <p class="text-secondary mb-4">
                    Dieser Bereich ist fuer den Hauptinhalt vorgesehen.
                  </p>
                  <RouterView />
                </div>
              </div>
            </section>

            <aside class="col-lg-3 d-none d-lg-block">
              <div class="card glass-card h-100">
                <div class="card-body">
                  <h2 class="h5 fw-semibold">Sidebar</h2>
                  <p class="text-secondary">
                    Zusatzinfos, Widgets oder Schnellzugriffe kommen hier hinein.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <footer class="app-footer py-3">
        <div class="container-fluid app-footer-inner">
          <span class="app-footer-brand text-secondary small">VueBasic</span>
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
