<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ValidationService } from '@/services/ValidationService'
import { UserRequest } from '@/dto/UserRequest'
import { UserService } from '@/services/UserService'
import { setCurrentUser } from '@/services/AppData'

const router = useRouter()

const name = ref('')
const email = ref('')
const password = ref('')
const school = ref('')
const schoolClass = ref('')

const message = ref('')
const isError = ref(false)
const isLoading = ref(false)

async function handleRegistration() {
  if (!validateForm()) {
    return
  }

  const userRequest = new UserRequest(
    name.value,
    email.value,
    password.value,
    school.value,
    schoolClass.value,
  )

  try {
    isLoading.value = true
    message.value = ''
    isError.value = false

    const response = await UserService.register(userRequest)
    setCurrentUser(response.toAuthUser())

    message.value = `Benutzer ${response.name} wurde erfolgreich erstellt.`
    await router.push('/profil')
  } catch (error) {
    console.error('Registration failed', error)
    message.value = 'Registrierung fehlgeschlagen. Bitte Eingaben und API-Verbindung prüfen.'
    isError.value = true
  } finally {
    isLoading.value = false
  }
}

function validateForm(): boolean {
  if (!ValidationService.validateString(name.value, 3)) {
    message.value = 'Bitte einen Benutzernamen mit mindestens 3 Zeichen eingeben.'
    isError.value = true
    return false
  }

  if (!ValidationService.validateEmail(email.value)) {
    message.value = 'Bitte eine gültige E-Mail eingeben.'
    isError.value = true
    return false
  }

  if (!ValidationService.validateString(password.value, 4)) {
    message.value = 'Bitte ein Passwort mit mindestens 4 Zeichen eingeben.'
    isError.value = true
    return false
  }

  if (!ValidationService.validateString(school.value, 1)) {
    message.value = 'Bitte eine Schule eingeben.'
    isError.value = true
    return false
  }

  if (!ValidationService.validateString(schoolClass.value, 1)) {
    message.value = 'Bitte eine Klasse eingeben.'
    isError.value = true
    return false
  }

  message.value = ''
  isError.value = false
  return true
}
</script>

<template>
  <article class="registrierung-view">
    <section class="apple-hero p-4 p-md-5 rounded-4 mb-4">
      <div class="row justify-content-center">
        <div class="col-12 col-md-10 col-lg-7">
          <h1 class="h3 mb-4">Registrierung</h1>
          <div
            v-if="message"
            :class="['alert', isError ? 'alert-danger' : 'alert-success', 'mt-3 mb-0']"
            role="alert"
          >
            {{ message }}
          </div>
          <!-- prevent ... bedeutet, das das Standardverhalten (Send des Formulars an den Server)
                  verhindert wird,
                  in einer SPA (Singel Page Application) senden wir das Formular selber
                  an den Server - und zwar in der hier angeg. Methode (onSubmit)
           -->
          <form class="card glass-card p-4" @submit.prevent="handleRegistration">
            <div class="mb-3">
              <label for="name" class="form-label">Benutzername</label>
              <input id="name" v-model="name" type="text" class="form-control" required />
            </div>

            <div class="mb-3">
              <label for="email" class="form-label">E-Mail</label>
              <input id="email" v-model="email" type="email" class="form-control" required />
            </div>

            <div class="mb-3">
              <label for="password" class="form-label">Passwort</label>
              <input
                id="password"
                v-model="password"
                type="password"
                class="form-control"
                required
              />
            </div>

            <div class="mb-3">
              <label for="school" class="form-label">Schule</label>
              <input id="school" v-model="school" type="text" class="form-control" required />
            </div>

            <div class="mb-4">
              <label for="schoolClass" class="form-label">Klasse</label>
              <input
                id="schoolClass"
                v-model="schoolClass"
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
