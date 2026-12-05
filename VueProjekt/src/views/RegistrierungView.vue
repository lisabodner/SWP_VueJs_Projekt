<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ValidationService } from '@/services/ValidationService'
import { UserService } from '@/services/UserService'
import { ApiError } from '@/services/APIService'
import { setCurrentUser } from '@/services/AppData'
import type { NewUser } from '@/models/User'

const router = useRouter()

const form = reactive<NewUser>({
  name: '',
  email: '',
  password: '',
  school: '',
  schoolClass: '',
})
const errorMessage = ref('')
const isLoading = ref(false)

async function handleRegistration() {
  errorMessage.value = validateForm()
  if (errorMessage.value) {
    return
  }

  try {
    isLoading.value = true
    const user = await UserService.register(form)
    setCurrentUser(user)
    await router.push('/profil')
  } catch (error) {
    console.error('Registration failed', error)
    errorMessage.value =
      error instanceof ApiError && error.status === 409
        ? 'Diese E-Mail ist bereits registriert.'
        : 'Registrierung fehlgeschlagen. Bitte Eingaben und API-Verbindung prüfen.'
  } finally {
    isLoading.value = false
  }
}

// gibt die erste Fehlermeldung zurück, oder '' wenn alles passt
function validateForm(): string {
  if (!ValidationService.validateString(form.name, 3)) {
    return 'Bitte einen Benutzernamen mit mindestens 3 Zeichen eingeben.'
  }
  if (!ValidationService.validateEmail(form.email)) {
    return 'Bitte eine gültige E-Mail eingeben.'
  }
  if (!ValidationService.validateString(form.password, 4)) {
    return 'Bitte ein Passwort mit mindestens 4 Zeichen eingeben.'
  }
  if (!ValidationService.validateString(form.school)) {
    return 'Bitte eine Schule eingeben.'
  }
  if (!ValidationService.validateString(form.schoolClass)) {
    return 'Bitte eine Klasse eingeben.'
  }
  return ''
}
</script>

<template>
  <article class="registrierung-view">
    <section class="page-hero p-4 p-md-5 rounded-4 mb-4">
      <div class="row justify-content-center">
        <div class="col-12 col-md-10 col-lg-7">
          <h1 class="h3 mb-4">Registrierung</h1>
          <div v-if="errorMessage" class="alert alert-danger mb-3" role="alert">
            {{ errorMessage }}
          </div>
          <!-- .prevent verhindert das normale Absenden des Formulars (Neuladen der Seite).
               In einer Single Page Application schicken wir die Daten selbst an den Server. -->
          <form class="card paper-card p-4" @submit.prevent="handleRegistration">
            <div class="mb-3">
              <label for="name" class="form-label">Benutzername</label>
              <input id="name" v-model="form.name" type="text" class="form-control" required />
            </div>

            <div class="mb-3">
              <label for="email" class="form-label">E-Mail</label>
              <input id="email" v-model="form.email" type="email" class="form-control" required />
            </div>

            <div class="mb-3">
              <label for="password" class="form-label">Passwort</label>
              <input
                id="password"
                v-model="form.password"
                type="password"
                class="form-control"
                required
              />
            </div>

            <div class="mb-3">
              <label for="school" class="form-label">Schule</label>
              <input id="school" v-model="form.school" type="text" class="form-control" required />
            </div>

            <div class="mb-4">
              <label for="schoolClass" class="form-label">Klasse</label>
              <input
                id="schoolClass"
                v-model="form.schoolClass"
                type="text"
                class="form-control"
                required
              />
            </div>

            <button type="submit" class="btn btn-primary w-100" :disabled="isLoading">
              {{ isLoading ? 'Registriere ...' : 'Registrieren' }}
            </button>
          </form>
        </div>
      </div>
    </section>
  </article>
</template>
