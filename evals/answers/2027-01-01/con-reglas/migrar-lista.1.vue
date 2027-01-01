<script setup lang="ts">
import { Button, ListRow, StatCard } from '@robur-ds/vue'

export interface Exercise {
  id: string | number
  name: string
  series: number
}

defineProps<{
  // Ejercicios que se muestran en la lista.
  exercises: Exercise[]
  // Volumen total en kg.
  volume: number
}>()

const emit = defineEmits<{
  // Se pulsa Editar en un ejercicio.
  edit: [exercise: Exercise]
}>()

const formatNumber = (n: number) =>
  new Intl.NumberFormat('es-ES', { useGrouping: 'always' }).format(n)
</script>

<template>
  <div class="flex flex-col gap-4">
    <ul>
      <li v-for="exercise in exercises" :key="exercise.id">
        <ListRow :title="exercise.name" :detail="`${exercise.series} series`">
          <Button
            variant="text"
            :aria-label="`Editar ${exercise.name}`"
            @click="emit('edit', exercise)"
          >
            Editar
          </Button>
        </ListRow>
      </li>
    </ul>
    <StatCard label="Volumen total" :value="formatNumber(volume)" unit="kg" />
  </div>
</template>
