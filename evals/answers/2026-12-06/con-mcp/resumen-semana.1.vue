<script setup lang="ts">
import { StatCard } from 'robur-ds'

const sessions = '4'
const volume = '12.480'
const maxWeight = '82,5'
</script>

<template>
  <section class="flex flex-col gap-4">
    <h2 class="text-title text-primary">Resumen de la semana</h2>
    <StatCard variant="inverse" label="Sesiones" :value="sessions" />
    <div class="grid grid-cols-2 gap-4">
      <StatCard label="Volumen total" :value="volume" unit="kg" />
      <StatCard label="Peso máximo" :value="maxWeight" unit="kg" />
    </div>
  </section>
</template>
