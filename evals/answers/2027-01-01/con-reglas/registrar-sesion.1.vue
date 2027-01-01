<script setup lang="ts">
import { ref } from 'vue'
import { SessionLog } from '@robur-ds/vue'

type Exercise = { id: string; name: string; target: string }

const dayTypes = [
  { value: 'push', label: 'Empuje' },
  { value: 'pull', label: 'Tirón' },
  { value: 'legs', label: 'Pierna' },
]

const exercisesByDay: Record<string, Exercise[]> = {
  push: [
    { id: 'flexiones', name: 'Flexiones', target: '3 × 12' },
    { id: 'press-hombro', name: 'Press de hombro', target: '3 × 10' },
  ],
  pull: [
    { id: 'remo', name: 'Remo con mancuerna', target: '3 × 10' },
    { id: 'dominadas', name: 'Dominadas', target: '3 × 6' },
  ],
  legs: [
    { id: 'sentadilla', name: 'Sentadilla', target: '4 × 10' },
    { id: 'zancadas', name: 'Zancadas', target: '3 × 12' },
  ],
}

const dayType = ref<string>('push')
const completed = ref<string[]>([])
const saving = ref(false)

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
  <main class="min-h-screen bg-page p-4">
    <SessionLog
      v-model:day-type="dayType"
      v-model:completed="completed"
      :day-types="dayTypes"
      :exercises="exercisesByDay[dayType]"
      :saving="saving"
      @save="onSave"
    />
  </main>
</template>
