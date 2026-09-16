<script setup lang="ts">
const values = [
  {
    title: 'Praxisnah',
    text: 'Wir entwickeln Loesungen, die im Alltag wirklich genutzt werden koennen.',
  },
  {
    title: 'Verstaendlich',
    text: 'Komplexe Technik wird bei uns klar, nachvollziehbar und lernbar aufbereitet.',
  },
  {
    title: 'Zuverlaessig',
    text: 'Wir setzen auf saubere Prozesse, klare Kommunikation und langfristige Wartbarkeit.',
  },
]
</script>

<template>
  <article class="ueber-uns-view">
    <section class="apple-hero p-4 p-md-5 rounded-4 mb-4">
      <h1 class="h3 mb-3">Ueber Uns</h1>
      <p class="text-secondary mb-0">
        Wir sind ein kleines Team aus Entwicklerinnen und Entwicklern mit Fokus auf moderne
        Vue-Anwendungen mit TypeScript.
      </p>
    </section>

    <section class="card glass-card mb-3">
      <div class="card-body">
        <h2 class="h5 mb-3">Unsere Mission</h2>
        <p class="text-secondary mb-0">
          Wir moechten Webprojekte umsetzen, die technisch robust, barrierearm und auf allen
          Geraeten gut nutzbar sind. Dabei achten wir auf sauberen Code, klare Struktur und eine
          angenehme Benutzerfuehrung.
        </p>
      </div>
    </section>

    <section class="row g-3">
      <div v-for="item in values" :key="item.title" class="col-12 col-md-4">
        <div class="card glass-card h-100">
          <div class="card-body">
            <h2 class="h5 card-title">{{ item.title }}</h2>
            <p class="card-text text-secondary mb-0">{{ item.text }}</p>
          </div>
        </div>
      </div>
    </section>
  </article>
</template>