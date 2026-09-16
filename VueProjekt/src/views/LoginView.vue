<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ValidationService } from '@/services/ValidationService'
import { UserService } from '@/services/UserService'
import { setCurrentUser } from '@/services/AppData'

const router = useRouter()

const email = ref('')
const password = ref('')
const message = ref('')
const isError = ref(false)
const isLoading = ref(false)

async function handleLogin() {
  if (!ValidationService.validateEmail(email.value)) {
    message.value = 'Bitte eine gültige E-Mail eingeben.'
    isError.value = true
    return
  }

  if (!ValidationService.validateString(password.value, 1)) {
    message.value = 'Bitte ein Passwort eingeben.'
    isError.value = true
    return
  }

  try {
    isLoading.value = true
    message.value = ''
    isError.value = false

    const user = await UserService.login(email.value, password.value)

    setCurrentUser(user.toAuthUser())
    message.value = `Willkommen, ${user.name}.`
    await router.push('/profil')
  } catch (error) {
    console.error('Login failed', error)
    message.value =
      error instanceof Error && error.message.includes('status: 401')
        ? 'E-Mail oder Passwort ist falsch.'
        : 'Login fehlgeschlagen. Bitte API und Zugangsdaten prüfen.'
    isError.value = true
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <article class="login-view">
    <section class="apple-hero p-4 p-md-5 rounded-4 mb-4">
      <h1 class="h3 mb-3">Login</h1>
      <p class="text-secondary mb-0">
        Melde dich mit deinem Konto an, um auf deinen geschuetzten Bereich zuzugreifen.
      </p>
    </section>

    <section class="row justify-content-center">
      <div class="col-12 col-md-10 col-lg-7">
        <div class="card glass-card">
          <div class="card-body">
            <div
              v-if="message"
              :class="['alert', isError ? 'alert-danger' : 'alert-success', 'mb-3']"
              role="alert"
            >
              {{ message }}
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
