<script setup lang="ts">
import { computed } from 'vue'
import { Card } from '../Card'

export interface StatCardProps {
  /** Qué mide la cifra. */
  label: string
  /** La cifra, ya formateada. */
  value: string
  /** Unidad, junto a la cifra y más pequeña. */
  unit?: string
  /** `surface` es la tarjeta normal; `inverse` es la destacada oscura, máximo una por pantalla. */
  variant?: 'surface' | 'inverse'
  /** Color de la cifra en la variante `inverse`: serie principal o segunda serie. */
  series?: 'primary' | 'secondary'
}

const SERIES = { primary: 'text-data-1', secondary: 'text-data-2' }

const { label, value, unit, variant = 'surface', series = 'primary' } = defineProps<StatCardProps>()
const inverse = computed(() => variant === 'inverse')
</script>

<template>
  <Card :variant="variant">
    <p :class="['text-label uppercase', inverse ? 'text-on-inverse-muted' : 'text-tertiary']">{{ label }}</p>
    <p :class="['mt-2 text-h1 tabular-nums', inverse ? SERIES[series] : '']">
      <span :class="['whitespace-nowrap', unit ? 'mr-1' : '']">{{ value }}</span><!-- Aquí puede partir la línea: si no caben juntas, la unidad pasa a la siguiente. --><wbr /><span v-if="unit" :class="['text-title', inverse ? 'text-on-inverse-muted' : 'text-tertiary']">{{ unit }}</span>
    </p>
  </Card>
</template>
