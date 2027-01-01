<script setup lang="ts">
import { computed } from 'vue'
import { Button, ListRow, StatCard } from '@robur-ds/vue'

interface Exercise {
  id: string
  name: string
  sets: number
}

const props = defineProps<{
  exercises: Exercise[]
  totalVolume: number
}>()

const emit = defineEmits<{
  edit: [exercise: Exercise]
}>()

const formattedVolume = computed(() =>
  new Intl.NumberFormat('es-ES', { useGrouping: 'always' }).format(props.totalVolume),
)

function setsLabel(sets: number): string {
  return `${sets} ${sets === 1 ? 'serie' : 'series'}`
}
</script>

<template>
  <div>
    <ul>
      <ListRow
        v-for="exercise in exercises"
        :key="exercise.id"
        :title="exercise.name"
        :detail="setsLabel(exercise.sets)"
      >
        <Button variant="text" @click="emit('edit', exercise)">Editar</Button>
      </ListRow>
    </ul>
    <StatCard label="Volumen total" :value="formattedVolume" unit="kg" />
  </div>
</template>
