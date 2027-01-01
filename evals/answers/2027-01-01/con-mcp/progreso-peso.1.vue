<script setup lang="ts">
import { LineChart } from '@robur-ds/vue'

const registros = [
  { label: '12 oct', value: 70 },
  { label: '19 oct', value: 72.5 },
  { label: '26 oct', value: 72.5 },
  { label: '2 nov', value: 75 },
  { label: '9 nov', value: 75 },
  { label: '16 nov', value: 77.5 },
  { label: '23 nov', value: 77.5 },
  { label: '30 nov', value: 80 },
  { label: '7 dic', value: 80 },
  { label: '14 dic', value: 82.5 },
  { label: '21 dic', value: 82.5 },
  { label: '28 dic', value: 85 },
]
</script>

<template>
  <main class="p-4">
    <LineChart title="Press banca, peso máximo (kg)" :data="registros" />
  </main>
</template>
