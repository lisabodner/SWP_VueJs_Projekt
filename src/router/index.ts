import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import ImpressumView from '../views/ImpressumView.vue'
import UeberUnsView from '../views/UeberUnsView.vue'
import ContactView from '../views/ContactView.vue'
import LoginView from '../views/LoginView.vue'
import RegistrierungView from '../views/RegistrierungView.vue'

const routePlaceholder = {
  template:
    '<div class="alert alert-light border">Diese View-Komponente ist noch nicht erstellt. Der Link ist bereits vorbereitet.</div>',
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/imperssum', name: 'imperssum', component: ImpressumView },
    { path: '/ueber-uns', name: 'ueber-uns', component: UeberUnsView },
    { path: '/kontakt', name: 'kontakt', component: ContactView },
    { path: '/login', name: 'login', component: LoginView },
    { path: '/registrierung', name: 'registrierung', component: RegistrierungView },
    { path: '/profil', name: 'profil', component: routePlaceholder },
  ],
})

export default router
