<script setup lang="ts">
import { ref, computed } from 'vue'
import { SessionLog } from 'robur-ds'

interface Exercise {
  id: string
  name: string
  target?: string
  completed: boolean
}

const dayTypes = ['Empuje', 'Tirón', 'Pierna', 'Cuerpo completo']
const dayType = ref('Empuje')
const saving = ref(false)

const plan = ref<Record<string, Exercise[]>>({
  Empuje: [
    { id: 'flexiones', name: 'Flexiones', target: '3 series × 12 reps', completed: false },
    { id: 'fondos', name: 'Fondos en silla', target: '3 series × 10 reps', completed: false },
    { id: 'pike', name: 'Flexiones pike', target: '3 series × 8 reps', completed: false },
  ],
  Tirón: [
    { id: 'remo', name: 'Remo con mochila', target: '3 series × 12 reps', completed: false },
    { id: 'superman', name: 'Superman', target: '3 series × 15 reps', completed: false },
  ],
  Pierna: [
    { id: 'sentadilla', name: 'Sentadilla', target: '4 series × 15 reps', completed: false },
    { id: 'zancadas', name: 'Zancadas', target: '3 series × 12 reps', completed: false },
  ],
  'Cuerpo completo': [
    { id: 'burpees', name: 'Burpees', target: '3 series × 10 reps', completed: false },
    { id: 'plancha', name: 'Plancha', target: '3 series × 40 s', completed: false },
  ],
})

const exercises = computed(() => plan.value[dayType.value] ?? [])

function onDayTypeChange(value: string) {
  dayType.value = value
}

function onExerciseChange(id: string, completed: boolean) {
  const item = exercises.value.find((e) => e.id === id)
  if (item) item.completed = completed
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
  <main class="mx-auto max-w-md p-4">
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
