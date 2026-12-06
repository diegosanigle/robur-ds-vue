<script setup lang="ts">
import { reactive, ref } from 'vue'
import { FormLayout, Input } from 'robur-ds'

const emit = defineEmits<{
  (e: 'save', exercise: { name: string; sets: number; reps: number }): void
  (e: 'cancel'): void
}>()

const name = ref('')
const sets = ref('')
const reps = ref('')
const submitting = ref(false)
const errors = reactive({ name: '', sets: '', reps: '' })

function isPositiveInt(value: string) {
  return /^\d+$/.test(value.trim()) && Number(value) > 0
}

function onSubmit() {
  errors.name = name.value.trim() ? '' : 'Escribe un nombre para el ejercicio'
  errors.sets = isPositiveInt(sets.value) ? '' : 'Escribe un número de series, por ejemplo 3'
  errors.reps = isPositiveInt(reps.value) ? '' : 'Escribe un número de repeticiones, por ejemplo 10'
  if (errors.name || errors.sets || errors.reps) return

  submitting.value = true
  emit('save', {
    name: name.value.trim(),
    sets: Number(sets.value),
    reps: Number(reps.value),
  })
  submitting.value = false
}
</script>

<template>
  <FormLayout
    title="Nuevo ejercicio"
    submit-label="Guardar ejercicio"
    cancel-label="Cancelar"
    :submitting="submitting"
    @submit="onSubmit"
    @cancel="emit('cancel')"
  >
    <Input v-model="name" label="Nombre" :error="errors.name" />
    <Input v-model="sets" label="Series" numeric :error="errors.sets" />
    <Input v-model="reps" label="Repeticiones" numeric :error="errors.reps" />
  </FormLayout>
</template>
