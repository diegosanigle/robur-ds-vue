<script setup lang="ts">
import { ref, computed } from 'vue'
import { SessionLog } from '@robur-ds/vue'

const dayTypes = ['Empuje', 'Tirón', 'Pierna', 'Descanso activo']
const dayType = ref('Empuje')
const saving = ref(false)

const plan: Record<string, { id: string; name: string; target: string }[]> = {
  Empuje: [
    { id: 'flexiones', name: 'Flexiones', target: '3 series × 12 reps' },
    { id: 'fondos', name: 'Fondos en silla', target: '3 series × 10 reps' },
  ],
  Tirón: [
    { id: 'remo', name: 'Remo con mochila', target: '3 series × 12 reps' },
    { id: 'dominadas', name: 'Dominadas asistidas', target: '3 series × 6 reps' },
  ],
  Pierna: [
    { id: 'sentadillas', name: 'Sentadillas', target: '4 series × 15 reps' },
    { id: 'zancadas', name: 'Zancadas', target: '3 series × 10 reps' },
  ],
  'Descanso activo': [
    { id: 'movilidad', name: 'Movilidad', target: '10 min' },
  ],
}

const done = ref<Record<string, boolean>>({})

const exercises = computed(() =>
  (plan[dayType.value] ?? []).map((e) => ({ ...e, completed: !!done.value[e.id] })),
)

function onDayTypeChange(value: string) {
  dayType.value = value
  done.value = {}
}

function onExerciseChange(id: string, completed: boolean) {
  done.value = { ...done.value, [id]: completed }
}

async function onSave() {
  saving.value = true
  try {
    await new Promise((resolve) => setTimeout(resolve, 600))
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <main class="bg-page p-4">
    <SessionLog
      :day-types="dayTypes"
      :day-type="dayType"
      :exercises="exercises"
      :saving="saving"
      @day-type-change="onDayTypeChange"
      @exercise-change="onExerciseChange"
      @save="onSave"
    />
  </main>
</template>
