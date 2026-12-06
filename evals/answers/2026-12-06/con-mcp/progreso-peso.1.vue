<script setup lang="ts">
import { LineChart } from 'robur-ds'

const registros = [
  { label: '2026-09-15', value: 80 },
  { label: '2026-09-22', value: 80 },
  { label: '2026-09-29', value: 82.5 },
  { label: '2026-10-06', value: 82.5 },
  { label: '2026-10-13', value: 85 },
  { label: '2026-10-20', value: 85 },
  { label: '2026-10-27', value: 87.5 },
  { label: '2026-11-03', value: 85 },
  { label: '2026-11-10', value: 87.5 },
  { label: '2026-11-17', value: 90 },
  { label: '2026-11-24', value: 90 },
  { label: '2026-12-01', value: 92.5 },
]
</script>

<template>
  <LineChart title="Press banca, peso máximo (kg)" :data="registros" variant="inverse" />
</template>
