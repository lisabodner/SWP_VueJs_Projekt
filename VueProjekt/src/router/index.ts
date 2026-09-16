import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import ImpressumView from '../views/ImpressumView.vue'
import UeberUnsView from '../views/UeberUnsView.vue'
import ContactView from '../views/ContactView.vue'
import LoginView from '../views/LoginView.vue'
import RegistrierungView from '../views/RegistrierungView.vue'
import ProfilView from '../views/ProfilView.vue'
import TerminUeberblickView from '../views/TerminUeberblickView.vue'
import ChatView from '../views/ChatView.vue'
import { useAppData } from '@/services/AppData'
import AdminView from '@/views/AdminView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/imperssum', name: 'imperssum', component: ImpressumView },
    { path: '/ueber-uns', name: 'ueber-uns', component: UeberUnsView },
    { path: '/kontakt', name: 'kontakt', component: ContactView },
    { path: '/login', name: 'login', component: LoginView },
    { path: '/registrierung', name: 'registrierung', component: RegistrierungView },
    { path: '/profil', name: 'profil', component: ProfilView },
    { path: '/termin-ueberblick', name: 'termin-ueberblick', component: TerminUeberblickView },
    { path: '/chat', name: 'chat', component: ChatView },
    {
      path: '/admin',
      name: 'admin',
      component: AdminView,
      beforeEnter: () => {
        const appData = useAppData()
        if (!appData.currentUser?.isAdmin) return '/'
      },
    },
  ],
})

router.beforeEach((to) => {
  const appData = useAppData()
  const needsAuth = to.path === '/profil' || to.path === '/termin-ueberblick' || to.path === '/chat'

  if (needsAuth && !appData.currentUser) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  return true
})

export default router
