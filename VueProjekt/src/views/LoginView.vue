<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ValidationService } from '@/services/ValidationService'
import { UserService } from '@/services/UserService'
import { ApiError } from '@/services/APIService'
import { setCurrentUser } from '@/services/AppData'

const route = useRoute()
const router = useRouter()

const email = ref('')
const password = ref('')
const errorMessage = ref('')
const isLoading = ref(false)

async function handleLogin() {
  if (!ValidationService.validateEmail(email.value)) {
    errorMessage.value = 'Bitte eine gültige E-Mail eingeben.'
    return
  }
  if (!ValidationService.validateString(password.value)) {
    errorMessage.value = 'Bitte ein Passwort eingeben.'
    return
  }

  try {
    isLoading.value = true
    errorMessage.value = ''

    const user = await UserService.login(email.value, password.value)
    setCurrentUser(user)

    // zurück zur Seite, die vor dem Login aufgerufen wurde (siehe Router), sonst zum Profil
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/profil'
    await router.push(redirect)
  } catch (error) {
    console.error('Login failed', error)
    errorMessage.value =
      error instanceof ApiError && error.status === 401
        ? 'E-Mail oder Passwort ist falsch.'
        : 'Login fehlgeschlagen. Bitte API und Zugangsdaten prüfen.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <article class="login-view">
    <section class="page-hero p-4 p-md-5 rounded-4 mb-4">
      <h1 class="h3 mb-3">Login</h1>
      <p class="text-secondary mb-0">
        Melde dich mit deinem Konto an, um auf deinen geschützten Bereich zuzugreifen.
      </p>
    </section>

    <section class="row justify-content-center">
      <div class="col-12 col-md-10 col-lg-7">
        <div class="card paper-card">
          <div class="card-body">
            <div v-if="errorMessage" class="alert alert-danger mb-3" role="alert">
              {{ errorMessage }}
            </div>

            <form class="row g-3" @submit.prevent="handleLogin">
              <div class="col-12">
                <label for="loginEmail" class="form-label fw-semibold">E-Mail</label>
                <input
                  id="loginEmail"
                  v-model="email"
                  type="email"
                  class="form-control"
                  placeholder="name@example.com"
                  required
                />
              </div>

              <div class="col-12">
                <label for="loginPassword" class="form-label fw-semibold">Passwort</label>
                <input
                  id="loginPassword"
                  v-model="password"
                  type="password"
                  class="form-control"
                  placeholder="••••••••"
                  required
                />
              </div>

              <div class="col-12 d-grid d-sm-flex">
                <button
                  type="submit"
                  class="btn btn-primary rounded-pill px-4"
                  :disabled="isLoading"
                >
                  {{ isLoading ? 'Melde an ...' : 'Anmelden' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  </article>
</template>
