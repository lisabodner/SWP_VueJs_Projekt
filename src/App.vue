<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'

const navItems = [
  { label: 'Home', to: '/' },
]

const footerItems = [
  { label: 'Impressum', to: '/imperssum' },
  { label: 'Über uns', to: '/ueber-uns' },
  { label: 'Kontakt', to: '/kontakt' },
]

const accountItems = [
  { label: 'Login', to: '/login' },
  { label: 'Registrierung', to: '/registrierung' },
  { label: 'Profil', to: '/profil' },
]

const route = useRoute()
const accountMenuButton = ref<HTMLButtonElement | null>(null)
const accountMenuList = ref<HTMLUListElement | null>(null)

const isAccountActive = computed(() =>
  accountItems.some((item) => route.path === item.to),
)

const closeAccountMenu = () => {
  accountMenuButton.value?.setAttribute('aria-expanded', 'false')
  accountMenuButton.value?.classList.remove('show')
  accountMenuList.value?.classList.remove('show')
}
</script>

<template>
  <div class="app-shell min-vh-100 d-flex flex-column">
    <header class="app-header">
      <nav class="navbar navbar-expand-lg app-nav">
        <div class="container">
          <RouterLink class="navbar-brand app-brand fw-semibold" to="/">VueBasics</RouterLink>
          <button
            class="navbar-toggler ms-auto app-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#mainNavigation"
            aria-controls="mainNavigation"
            aria-expanded="false"
            aria-label="Navigation umschalten"
          >
            <span class="navbar-toggler-icon"></span>
          </button>

          <button
            class="btn app-sidebar-trigger d-lg-none ms-2"
            type="button"
            data-bs-toggle="offcanvas"
            data-bs-target="#sidebarOffcanvas"
            aria-controls="sidebarOffcanvas"
          >
            sidebar
          </button>

          <div id="mainNavigation" class="collapse navbar-collapse">
            <ul class="navbar-nav me-auto mb-2 mb-lg-0">
              <li v-for="item in navItems" :key="item.to" class="nav-item">
                <RouterLink class="nav-link app-nav-link" :to="item.to">{{ item.label }}</RouterLink>
              </li>
            </ul>

            <ul class="navbar-nav ms-auto mb-2 mb-lg-0">
              <li class="nav-item dropdown">
                <button
                  ref="accountMenuButton"
                  id="accountMenu"
                  :class="[
                    'app-account-button nav-link dropdown-toggle btn btn-link text-decoration-none',
                    isAccountActive ? 'is-active' : '',
                  ]"
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  Account
                </button>
                <ul
                  ref="accountMenuList"
                  class="dropdown-menu app-dropdown-menu"
                  aria-labelledby="accountMenu"
                >
                  <li v-for="item in accountItems" :key="item.to">
                    <RouterLink class="dropdown-item app-dropdown-item" :to="item.to" @click="closeAccountMenu">
                      {{ item.label }}
                    </RouterLink>
                  </li>
                </ul>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </header>

    <main class="container flex-grow-1 app-main">
      <div class="row g-4">
        <section class="col-12 col-lg-9">
          <div class="card glass-card h-100">
            <div class="card-body">
              <h1 class="h4 fw-semibold">Inhaltsbereich</h1>
              <p class="text-secondary mb-4">
                Dieser Bereich ist fuer den Hauptinhalt vorgesehen.
              </p>
              <RouterView />
              <!-- an dieser Stelle wird die aktive Route
                (die zur Route passende View (z.B.: HomeView))- gerendert
                alle routen sind in src/router/index.ts definiert-->
            </div>
          </div>
        </section>

        <aside class="col-lg-3 d-none d-lg-block">
          <div class="card glass-card h-100">
            <div class="card-body">
              <h2 class="h5 fw-semibold">Sidebar</h2>
              <p class="text-secondary">Zusatzinfos, Widgets oder Schnellzugriffe kommen hier hinein.</p>
            </div>
          </div>
        </aside>
      </div>

      <div
        id="sidebarOffcanvas"
        class="offcanvas offcanvas-end app-offcanvas"
        tabindex="-1"
        aria-labelledby="sidebarOffcanvasLabel"
      >
        <div class="offcanvas-header">
          <h2 id="sidebarOffcanvasLabel" class="offcanvas-title">Sidebar</h2>
          <button
            type="button"
            class="btn-close"
            data-bs-dismiss="offcanvas"
            aria-label="Schließen"
          ></button>
        </div>
        <div class="offcanvas-body">
          <p class="text-secondary mb-0">Zusatzinfos, Widgets oder Schnellzugriffe kommen hier hinein.</p>
        </div>
      </div>
    </main>

    <footer class="app-footer py-3 mt-auto">
      <div class="container app-footer-inner">
        <span class="app-footer-brand text-secondary small">VueBasic</span>
        <ul class="list-unstyled app-footer-nav mb-0">
          <li v-for="item in footerItems" :key="item.to">
            <RouterLink class="app-footer-link" :to="item.to">{{ item.label }}</RouterLink>
          </li>
        </ul>
      </div>
    </footer>
  </div>
</template>
