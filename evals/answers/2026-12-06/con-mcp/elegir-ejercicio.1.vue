<script setup lang="ts">
import { ref } from 'vue'
import { Select } from 'robur-ds'

interface Exercise {
  value: string
  label: string
}

defineProps<{ exercises: Exercise[] }>()

const selected = ref('')
</script>

<template>
  <Select
    v-model="selected"
    label="Ejercicio de la sesión"
    placeholder="Elige un ejercicio"
    :options="exercises"
    hint="Entre tus ejercicios guardados"
  />
</template>
