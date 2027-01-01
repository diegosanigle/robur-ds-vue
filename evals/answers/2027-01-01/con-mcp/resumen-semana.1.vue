<script setup lang="ts">
import { StatCard } from '@robur-ds/vue'

const sessions = '4'
const totalVolume = '2.480'
const maxWeight = '62,5'
</script>

<template>
  <section class="flex flex-col gap-4" aria-label="Resumen de la semana">
    <StatCard variant="inverse" label="Sesiones" :value="sessions" />
    <div class="grid grid-cols-2 gap-4">
      <StatCard label="Volumen total" :value="totalVolume" unit="kg" />
      <StatCard label="Peso máximo" :value="maxWeight" unit="kg" />
    </div>
  </section>
</template>
