<script setup lang="ts">
import { RouterLink } from 'vue-router'

const highlights = [
  {
    title: 'Saubere Projektstruktur',
    text: 'Klare Trennung zwischen Layout, Navigation und einzelnen Views.',
  },
  {
    title: 'Vue 3 mit TypeScript',
    text: 'Moderne Komponenten mit Composition API und nachvollziehbaren Datenflüssen.',
  },
  {
    title: 'Bootstrap als Basis',
    text: 'Ein einfaches, responsives Layout, das sich schnell weiter ausbauen lässt.',
  },
]
</script>

<template>
  <div class="home-view">
    <section class="apple-hero p-4 p-md-5 rounded-4 mb-4">
      <p class="text-uppercase text-secondary small mb-2">VueBasics</p>
      <h1 class="display-6 fw-semibold mb-3">Willkommen auf der Startseite</h1>
      <p class="lead text-secondary mb-4">
        Diese Home-Komponente liefert einen einfachen Einstieg mit Überblick über das Projekt und
        schnellen Zugriff auf die wichtigsten Bereiche.
      </p>

      <div class="d-grid gap-2 d-sm-flex">
        <RouterLink class="btn btn-primary rounded-pill px-4" to="/profil">Zum Profil</RouterLink>
        <RouterLink class="btn btn-outline-secondary rounded-pill px-4" to="/ueber-uns"
          >Über uns</RouterLink
        >
      </div>
    </section>

    <section class="row g-3">
      <div v-for="item in highlights" :key="item.title" class="col-12 col-md-4">
        <div class="card glass-card h-100">
          <div class="card-body">
            <h2 class="h5 card-title">{{ item.title }}</h2>
            <p class="card-text text-secondary mb-0">{{ item.text }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
