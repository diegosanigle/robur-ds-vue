<script setup lang="ts">
import { ref } from 'vue'
import { Select } from '@robur-ds/vue'

interface Exercise {
  id: string
  name: string
}

const props = defineProps<{
  exercises: Exercise[]
}>()

const selected = ref('')
const error = ref('')

const options = props.exercises.map((e) => ({ value: e.id, label: e.name }))

function onChange(event: Event) {
  selected.value = (event.target as HTMLSelectElement).value
  error.value = selected.value ? '' : 'Elige un ejercicio'
}
</script>

<template>
  <Select
    label="Ejercicio de la sesión"
    placeholder="Elige un ejercicio"
    hint="Entre los 40 ejercicios que tienes guardados"
    :options="options"
    :error="error"
    :model-value="selected"
    @change="onChange"
  />
</template>
