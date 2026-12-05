<script setup lang="ts">
const contactItems = [
  { label: 'Telefon', value: '+43 1 234 56 78' },
  { label: 'E-Mail', value: 'office@planpal.at' },
  { label: 'Website', value: 'www.planpal.at' },
]
</script>

<template>
  <article class="impressum-view">
    <section class="page-hero p-4 p-md-5 rounded-4 mb-4">
      <h1 class="h3 mb-3">Impressum</h1>
      <p class="text-secondary mb-0">
        Angaben gemaess Offenlegungspflicht und Informationspflicht gemaess ECG sowie Mediengesetz.
      </p>
    </section>

    <section class="row g-3 mb-3">
      <div class="col-12 col-md-6">
        <div class="card paper-card h-100">
          <div class="card-body">
            <h2 class="h5 mb-3">Diensteanbieter</h2>
            <p class="mb-1 fw-semibold">PlanPal GmbH</p>
            <p class="mb-1">Musterstrasse 12</p>
            <p class="mb-0">1010 Wien, Oesterreich</p>
          </div>
        </div>
      </div>

      <div class="col-12 col-md-6">
        <div class="card paper-card h-100">
          <div class="card-body">
            <h2 class="h5 mb-3">Kontakt</h2>
            <dl class="mb-0">
              <template v-for="item in contactItems" :key="item.label">
                <dt class="fw-semibold mb-1">{{ item.label }}</dt>
                <dd class="text-secondary mb-2">{{ item.value }}</dd>
              </template>
            </dl>
          </div>
        </div>
      </div>
    </section>

    <section class="card paper-card">
      <div class="card-body">
        <h2 class="h5 mb-3">Rechtliche Hinweise</h2>
        <p class="text-secondary mb-2">
          Inhaltlich verantwortlich: Max Mustermann. Unternehmensgegenstand: Entwicklung und Betrieb
          digitaler Webanwendungen.
        </p>
        <p class="text-secondary mb-0">
          Haftung fuer Inhalte: Trotz sorgfaeltiger inhaltlicher Kontrolle wird keine Haftung fuer
          die Aktualitaet, Richtigkeit und Vollstaendigkeit der bereitgestellten Inhalte
          uebernommen.
        </p>
      </div>
    </section>
  </article>
</template>
