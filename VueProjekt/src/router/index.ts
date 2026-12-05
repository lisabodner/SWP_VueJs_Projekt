import { createRouter, createWebHistory } from 'vue-router'
import { useAppData } from '@/services/AppData'
import HomeView from '@/views/HomeView.vue'
import ImpressumView from '@/views/ImpressumView.vue'
import UeberUnsView from '@/views/UeberUnsView.vue'
import ContactView from '@/views/ContactView.vue'
import LoginView from '@/views/LoginView.vue'
import RegistrierungView from '@/views/RegistrierungView.vue'
import ProfilView from '@/views/ProfilView.vue'
import TerminUeberblickView from '@/views/TerminUeberblickView.vue'
import ChatView from '@/views/ChatView.vue'
import AdminView from '@/views/AdminView.vue'
import FreundeView from '@/views/FreundeView.vue'
import GemeinsamPlanenView from '@/views/GemeinsamPlanenView.vue'
import PosteingangView from '@/views/PosteingangView.vue'

// meta.requiresAuth: nur für eingeloggte User, meta.requiresAdmin: nur für Admins
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/impressum', name: 'impressum', component: ImpressumView },
    { path: '/ueber-uns', name: 'ueber-uns', component: UeberUnsView },
    { path: '/kontakt', name: 'kontakt', component: ContactView },
    { path: '/login', name: 'login', component: LoginView },
    { path: '/registrierung', name: 'registrierung', component: RegistrierungView },
    { path: '/profil', name: 'profil', component: ProfilView, meta: { requiresAuth: true } },
    {
      path: '/termin-ueberblick',
      name: 'termin-ueberblick',
      component: TerminUeberblickView,
      meta: { requiresAuth: true },
    },
    { path: '/chat', name: 'chat', component: ChatView, meta: { requiresAuth: true } },
    { path: '/freunde', name: 'freunde', component: FreundeView, meta: { requiresAuth: true } },
    {
      path: '/gemeinsam-planen',
      name: 'gemeinsam-planen',
      component: GemeinsamPlanenView,
      meta: { requiresAuth: true },
    },
    {
      path: '/posteingang',
      name: 'posteingang',
      component: PosteingangView,
      meta: { requiresAuth: true },
    },
    { path: '/admin', name: 'admin', component: AdminView, meta: { requiresAdmin: true } },
  ],
})

router.beforeEach((to) => {
  const user = useAppData().currentUser

  if ((to.meta.requiresAuth || to.meta.requiresAdmin) && !user) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  if (to.meta.requiresAdmin && !user?.isAdmin) {
    return '/'
  }
  return true
})

export default router
