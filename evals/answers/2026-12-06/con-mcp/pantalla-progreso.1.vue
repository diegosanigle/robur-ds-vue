<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { BarChart, Button, Card, HeatmapYear, ScreenState, StatCard, Tabs } from 'robur-ds'

type Period = 'week' | 'month' | 'year'

interface Summary {
  sessions: number
  minutes: number
  volumeKg: number
}
interface WeekSessions {
  label: string
  value: number
}
interface HeatmapWeek {
  week: number
  sessions: number
  rest?: boolean
  current?: boolean
}
interface ProgressData {
  summary: Summary
  weeklySessions: WeekSessions[]
  heatmap: HeatmapWeek[]
}

const emit = defineEmits<{ (e: 'register-session'): void }>()

const props = defineProps<{
  load: (period: Period) => Promise<ProgressData>
}>()

const periodTabs = [
  { value: 'week', label: 'Semana' },
  { value: 'month', label: 'Mes' },
  { value: 'year', label: 'Año' },
]

const period = ref<Period>('week')
const state = ref<'loading' | 'error' | 'ready'>('loading')
const data = ref<ProgressData | null>(null)
const year = new Date().getFullYear()

const nf = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1, useGrouping: 'always' })
const fmt = (n: number) => nf.format(n)

const stats = computed(() => {
  const s = data.value?.summary
  return [
    { label: 'Sesiones', value: fmt(s?.sessions ?? 0) },
    { label: 'Minutos', value: fmt(s?.minutes ?? 0) },
    { label: 'Volumen total', value: fmt(s?.volumeKg ?? 0), unit: 'kg' },
  ]
})

async function fetchData() {
  state.value = 'loading'
  try {
    data.value = await props.load(period.value)
    state.value = 'ready'
  } catch {
    state.value = 'error'
  }
}

function onPeriodChange(value: string) {
  period.value = value as Period
  fetchData()
}

onMounted(fetchData)
</script>

<template>
  <main class="flex flex-col gap-6 bg-page p-5">
    <h1 class="text-h2 text-primary">Progreso</h1>

    <Tabs
      label="Periodo del progreso"
      :tabs="periodTabs"
      :value="period"
      @change="onPeriodChange"
    />

    <ScreenState v-if="state === 'loading'" state="loading" />
    <ScreenState
      v-else-if="state === 'error'"
      state="error"
      message="No han llegado tus datos de progreso. Revisa tu conexión y vuelve a intentarlo."
      @retry="fetchData"
    />

    <template v-else-if="data">
      <section aria-label="Resumen" class="grid grid-cols-1 gap-4">
        <StatCard
          v-for="stat in stats"
          :key="stat.label"
          :label="stat.label"
          :value="stat.value"
          :unit="stat.unit"
        />
      </section>

      <BarChart title="Sesiones por semana" :data="data.weeklySessions" />

      <Card>
        <HeatmapYear :year="year" :weeks="data.heatmap" />
      </Card>

      <Button fullWidth @click="emit('register-session')">Registrar sesión</Button>
    </template>
  </main>
</template>
