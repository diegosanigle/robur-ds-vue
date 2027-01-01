<script setup lang="ts">
import { ref } from 'vue'
import { ConfirmSheet } from '@robur-ds/vue'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  (e: 'confirm'): void
  (e: 'cancel'): void
}>()

const loading = ref(false)
</script>

<template>
  <ConfirmSheet
    :open="props.open"
    title="¿Borrar esta sesión?"
    description="Se pierden sus ejercicios y sus cifras. No se puede recuperar."
    confirm-label="Borrar sesión"
    :loading="loading"
    @confirm="emit('confirm')"
    @cancel="emit('cancel')"
  />
</template>
