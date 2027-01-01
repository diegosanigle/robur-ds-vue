<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { BarChart, Button, Card, HeatmapYear, ScreenState, StatCard, Tabs } from '@robur-ds/vue'

type Range = 'week' | 'month' | 'year'

interface Progress {
  sessions: number
  minutes: number
  volumeKg: number
  weeklySessions: { label: string; value: number }[]
  heatmap: { week: number; sessions: number }[]
}

const props = defineProps<{
  fetchProgress: (range: Range) => Promise<Progress>
}>()

const emit = defineEmits<{ (e: 'register'): void }>()

const tabs = [
  { value: 'week', label: 'Semana' },
  { value: 'month', label: 'Mes' },
  { value: 'year', label: 'Año' },
]

const range = ref<Range>('week')
const state = ref<'loading' | 'error' | 'ready'>('loading')
const data = ref<Progress | null>(null)
const year = new Date().getFullYear()

const nf = new Intl.NumberFormat('es-ES', { useGrouping: 'always', maximumFractionDigits: 1 })
const fmt = (n: number) => nf.format(n)

async function load() {
  state.value = 'loading'
  try {
    data.value = await props.fetchProgress(range.value)
    state.value = 'ready'
  } catch {
    state.value = 'error'
  }
}

watch(range, load, { immediate: true })

const stats = computed(() => [
  { label: 'Sesiones', value: fmt(data.value?.sessions ?? 0) },
  { label: 'Minutos', value: fmt(data.value?.minutes ?? 0) },
  { label: 'Volumen total', value: fmt(data.value?.volumeKg ?? 0), unit: 'kg' },
])
</script>

<template>
  <main class="flex flex-col gap-4 p-4">
    <Tabs
      label="Periodo"
      :tabs="tabs"
      :value="range"
      @change="(v: string) => (range = v as Range)"
    >
      <ScreenState
        v-if="state === 'loading'"
        state="loading"
      />
      <ScreenState
        v-else-if="state === 'error'"
        state="error"
        message="No hemos podido cargar tu progreso. Revisa la conexión y vuelve a intentarlo."
        @retry="load"
      />
      <div v-else class="flex flex-col gap-4">
        <div class="grid grid-cols-1 gap-4">
          <StatCard
            v-for="s in stats"
            :key="s.label"
            :label="s.label"
            :value="s.value"
            :unit="s.unit"
          />
        </div>
        <BarChart
          title="Sesiones por semana, últimas 12 semanas"
          :data="data?.weeklySessions ?? []"
        />
        <Card>
          <HeatmapYear :year="year" :weeks="data?.heatmap ?? []" />
        </Card>
      </div>
    </Tabs>

    <Button variant="primary" full-width @click="emit('register')">Registrar sesión</Button>
  </main>
</template>
