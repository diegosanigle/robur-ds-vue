<script setup lang="ts">
import { computed, ref } from 'vue'
import { Button, FormLayout, Input } from '@robur-ds/vue'

const emit = defineEmits<{
  // Se guardó el ejercicio con sus datos ya validados
  save: [exercise: { name: string; sets: number; reps: number }]
  // La persona cancela y no se guarda nada
  cancel: []
}>()

const name = ref('')
const sets = ref('')
const reps = ref('')
const submitted = ref(false)

const toNumber = (value: string) => Number(value.replace(',', '.'))
const isValidCount = (value: string) => Number.isInteger(toNumber(value)) && toNumber(value) > 0

const nameError = computed(() =>
  submitted.value && !name.value.trim() ? 'Escribe un nombre para el ejercicio' : undefined,
)
const setsError = computed(() =>
  submitted.value && !isValidCount(sets.value) ? 'Escribe cuántas series haces, por ejemplo 3' : undefined,
)
const repsError = computed(() =>
  submitted.value && !isValidCount(reps.value) ? 'Escribe cuántas repeticiones haces, por ejemplo 12' : undefined,
)

function onSubmit() {
  submitted.value = true
  if (nameError.value || setsError.value || repsError.value) return
  emit('save', {
    name: name.value.trim(),
    sets: toNumber(sets.value),
    reps: toNumber(reps.value),
  })
}
</script>

<template>
  <form novalidate @submit.prevent="onSubmit">
    <FormLayout title="Nuevo ejercicio">
      <Input v-model="name" label="Nombre del ejercicio" :error="nameError" />
      <Input v-model="sets" label="Series" numeric :error="setsError" />
      <Input v-model="reps" label="Repeticiones" numeric :error="repsError" />

      <template #actions>
        <Button type="submit" variant="primary">Guardar ejercicio</Button>
        <Button type="button" variant="text" @click="emit('cancel')">Cancelar</Button>
      </template>
    </FormLayout>
  </form>
</template>
