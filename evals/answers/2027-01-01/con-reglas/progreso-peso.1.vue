<script setup lang="ts">
import { computed } from 'vue'
import { LineChart } from '@robur-ds/vue'

type Registro = {
  // Fecha o etiqueta del registro
  label: string
  // Peso máximo de ese registro, en kg
  value: number
}

const props = defineProps<{
  // Registros de press banca, del más antiguo al más reciente
  registros: Registro[]
}>()

// Solo los últimos 12 registros
const data = computed(() => props.registros.slice(-12))
</script>

<template>
  <LineChart
    title="Peso máximo en press banca (kg)"
    :data="data"
    series="primary"
  />
</template>
