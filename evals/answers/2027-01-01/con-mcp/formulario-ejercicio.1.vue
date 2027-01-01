<script setup lang="ts">
import { ref } from 'vue'
import { FormLayout, Input } from '@robur-ds/vue'

const emit = defineEmits<{
  (e: 'save', exercise: { name: string; sets: number; reps: number }): void
  (e: 'cancel'): void
}>()

const name = ref('')
const sets = ref('')
const reps = ref('')
const errors = ref<{ name?: string; sets?: string; reps?: string }>({})
const submitting = ref(false)

function isPositiveInt(value: string) {
  return /^\d+$/.test(value.trim()) && Number(value) > 0
}

function onSubmit() {
  errors.value = {}
  if (!name.value.trim()) errors.value.name = 'Escribe un nombre para el ejercicio'
  if (!isPositiveInt(sets.value)) errors.value.sets = 'Escribe un número de series mayor que 0'
  if (!isPositiveInt(reps.value)) errors.value.reps = 'Escribe un número de repeticiones mayor que 0'
  if (Object.keys(errors.value).length) return

  emit('save', {
    name: name.value.trim(),
    sets: Number(sets.value),
    reps: Number(reps.value),
  })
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
    <Input v-model="name" label="Nombre" placeholder="Sentadilla goblet" :error="errors.name" />
    <Input v-model="sets" label="Series" numeric :error="errors.sets" />
    <Input v-model="reps" label="Repeticiones" numeric :error="errors.reps" />
  </FormLayout>
</template>
