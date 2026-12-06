<script setup lang="ts">
import { ref } from 'vue'
import { ConfirmSheet, Button } from 'robur-ds'

const open = ref(false)
const loading = ref(false)

const emit = defineEmits<{ (e: 'deleted'): void }>()

async function onConfirm() {
  loading.value = true
  try {
    emit('deleted')
    open.value = false
  } finally {
    loading.value = false
  }
}

function onCancel() {
  open.value = false
}
</script>

<template>
  <Button variant="danger" @click="open = true">Borrar sesión</Button>

  <ConfirmSheet
    :open="open"
    title="¿Borrar esta sesión?"
    description="Se perderán sus ejercicios y sus cifras. No se puede recuperar."
    confirm-label="Borrar sesión"
    :loading="loading"
    @confirm="onConfirm"
    @cancel="onCancel"
  />
</template>
