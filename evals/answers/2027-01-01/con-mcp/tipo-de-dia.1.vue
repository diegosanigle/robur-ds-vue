<script setup lang="ts">
import { ref } from 'vue'
import { Chip } from '@robur-ds/vue'

const dayTypes = [
  { value: 'push', label: 'Empuje' },
  { value: 'pull', label: 'Tirón' },
  { value: 'legs', label: 'Pierna' },
]

const dayType = ref('push')
</script>

<template>
  <div role="group" aria-label="Tipo de día" class="flex flex-wrap gap-2">
    <Chip
      v-for="option in dayTypes"
      :key="option.value"
      :selected="dayType === option.value"
      @click="dayType = option.value"
    >
      {{ option.label }}
    </Chip>
  </div>
</template>
