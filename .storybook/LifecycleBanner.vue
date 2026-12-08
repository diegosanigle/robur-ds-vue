<script setup lang="ts">
// Aviso encima de las stories de una pieza obsoleta, hecho con piezas del sistema.
import { computed } from 'vue'
import { Card } from '../src/components/Card'
import lifecycle from '../src/data/lifecycle.json'

type Entry = { name: string; status: string; replacement: string | null; removeIn: string | null }
const entries = lifecycle as Record<string, Entry>

const { storyId } = defineProps<{ storyId: string }>()
const entry = computed(() => entries[storyId.split('--')[0]])
</script>

<template>
  <div v-if="entry?.status === 'deprecated'" class="mb-4">
    <Card>
      <p class="text-title text-primary">Obsoleto</p>
      <p class="text-body text-secondary">
        {{ entry.replacement ? `Usa ${entry.replacement} en su lugar. ` : '' }}Desaparece en la {{ entry.removeIn }}.
      </p>
    </Card>
  </div>
</template>
