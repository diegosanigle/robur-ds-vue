<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue'
import { Card } from '../Card'

export interface BarChartProps {
  /** Qué mide la gráfica. Es su título visible y su nombre. */
  title: string
  /** Una barra por elemento, en orden: la etiqueta va debajo y la cifra encima. */
  data: { label: string; value: number }[]
  /** `surface` es la tarjeta normal; `inverse` es la destacada oscura, máximo una por pantalla. */
  variant?: 'surface' | 'inverse'
  /** Color de las barras: serie principal o segunda serie (solo en `inverse`). */
  series?: 'primary' | 'secondary'
}

const SERIES = { primary: 'bg-data-1', secondary: 'bg-data-2' }
const number = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1, useGrouping: true })
const whole = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0, useGrouping: true })

/** La unidad para abreviar la gráfica entera, según la barra más alta. Por debajo de mil no hay. */
function unitFor(max: number) {
  if (max >= 999_500) return { size: 1_000_000, label: 'En millones' }
  return max >= 1000 ? { size: 1000, label: 'En miles' } : null
}

/** La cifra en esa unidad, con un decimal solo por debajo de diez: «2,5», «13». */
function short(value: number, size: number) {
  const n = value / size
  return (n < 9.95 ? number : whole).format(n)
}

const { title, data, variant = 'surface', series = 'primary' } = defineProps<BarChartProps>()
const muted = computed(() => (variant === 'inverse' ? 'text-on-inverse-muted' : 'text-tertiary'))
const max = computed(() => Math.max(...data.map((d) => d.value), 0) || 1)
const unit = computed(() => unitFor(max.value))
const longest = computed(() => data.map((d) => number.format(d.value)).reduce((a, b) => (b.length > a.length ? b : a), ''))
const plot = useTemplateRef<HTMLDivElement>('plot')
const widest = useTemplateRef<HTMLSpanElement>('widest')
const tight = ref(false)
const compact = computed(() => (tight.value ? unit.value : null))

// Las cifras caben si la más larga no es más ancha que una barra.
watch(
  [plot, widest, () => data.length === 0],
  (_now, _before, onCleanup) => {
    const column = plot.value?.firstElementChild
    const figure = widest.value
    if (!column || !figure) return
    const measure = () => {
      tight.value = figure.getBoundingClientRect().width > column.getBoundingClientRect().width
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(column)
    observer.observe(figure)
    onCleanup(() => observer.disconnect())
  },
  { flush: 'post' },
)
</script>

<template>
  <Card :variant="variant">
    <figure :aria-label="title" class="flex flex-col gap-3">
      <figcaption :class="['text-title', muted]">
        {{ title }}
        <span v-if="compact" aria-hidden="true" class="block text-label">{{ compact.label }}</span>
      </figcaption>
      <div ref="plot" aria-hidden="true" class="flex h-40 items-end gap-1 pt-5">
        <div v-for="(d, i) in data" :key="i" class="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
          <span :class="['text-label tabular-nums', muted]">{{ d.value > 0 ? (compact ? short(d.value, compact.size) : number.format(d.value)) : '' }}</span>
          <span :class="['w-full shrink-0 rounded-t-xs', SERIES[series]]" :style="{ height: `${(d.value / max) * 100}%` }" />
        </div>
      </div>
      <div aria-hidden="true" class="flex gap-1">
        <span v-for="(d, i) in data" :key="i" :class="['min-w-0 flex-1 truncate text-center text-label tabular-nums', muted]">{{ d.label }}</span>
      </div>
      <span ref="widest" aria-hidden="true" class="invisible absolute text-label whitespace-nowrap tabular-nums">{{ longest }}</span>
      <table class="sr-only">
        <tbody>
          <tr v-for="(d, i) in data" :key="i">
            <th scope="row">{{ d.label }}</th>
            <td>{{ number.format(d.value) }}</td>
          </tr>
        </tbody>
      </table>
    </figure>
  </Card>
</template>
