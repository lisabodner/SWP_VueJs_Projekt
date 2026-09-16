<script setup lang="ts">
const contactChannels = [
  { label: 'Telefon', value: '+43 1 234 56 78' },
  { label: 'E-Mail', value: 'kontakt@vuebasics.at' },
  { label: 'Adresse', value: 'Musterstrasse 12, 1010 Wien' },
]
</script>

<template>
  <article class="contact-view">
    <section class="apple-hero p-4 p-md-5 rounded-4 mb-4">
      <h1 class="h3 mb-3">Kontakt</h1>
      <p class="text-secondary mb-0">
        Du hast Fragen zu unserem Projekt? Wir freuen uns auf deine Nachricht.
      </p>
    </section>

    <section class="row g-3">
      <div class="col-12 col-md-6">
        <div class="card glass-card h-100">
          <div class="card-body">
            <h2 class="h5 mb-3">Kontaktinformationen</h2>
            <dl class="mb-0">
              <template v-for="item in contactChannels" :key="item.label">
                <dt class="fw-semibold mb-1">{{ item.label }}</dt>
                <dd class="text-secondary mb-2">{{ item.value }}</dd>
              </template>
            </dl>
          </div>
        </div>
      </div>

      <div class="col-12 col-md-6">
        <div class="card glass-card h-100">
          <div class="card-body">
            <h2 class="h5 mb-3">Schreib uns</h2>
            <form class="row g-3">
              <div class="col-12">
                <label for="contactName" class="form-label fw-semibold">Name</label>
                <input id="contactName" type="text" class="form-control" placeholder="Dein Name" />
              </div>
              <div class="col-12">
                <label for="contactMail" class="form-label fw-semibold">E-Mail</label>
                <input
                  id="contactMail"
                  type="email"
                  class="form-control"
                  placeholder="name@example.com"
                />
              </div>
              <div class="col-12">
                <label for="contactMessage" class="form-label fw-semibold">Nachricht</label>
                <textarea
                  id="contactMessage"
                  class="form-control"
                  rows="4"
                  placeholder="Wie koennen wir helfen?"
                ></textarea>
              </div>
              <div class="col-12 d-grid d-sm-flex">
                <button type="button" class="btn btn-primary rounded-pill px-4">
                  Nachricht senden
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  </article>
</template>
