<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import type { ButtonHTMLAttributes } from 'vue'

interface Props {
  /** Jerarquía visual. Solo un `primary` por pantalla; `text` es una acción secundaria sin caja. */
  variant?: 'primary' | 'secondary' | 'danger' | 'text'
  /** Ocupa todo el ancho del contenedor. */
  fullWidth?: boolean
  /** Muestra que la acción está en curso y bloquea nuevos clics. */
  loading?: boolean
}

const VARIANTS = {
  primary: 'px-6 py-3.5 bg-action text-on-action',
  secondary: 'px-6 py-3.5 bg-transparent text-primary border border-strong',
  danger: 'px-6 py-3.5 bg-transparent text-danger border border-danger',
  text: 'px-2 py-2 bg-transparent text-action',
}

// El texto va en su propia caja: una palabra más larga que el botón parte, pero en una fila estrecha
// «Cancelar» no se corta por la mitad. Con un icono, la caja los separa.
const LABEL = [
  'min-w-0 wrap-break-word',
  'has-aria-hidden:inline-flex has-aria-hidden:items-center has-aria-hidden:justify-center has-aria-hidden:gap-2 has-aria-hidden:wrap-anywhere',
].join(' ')

// Todo lo que acepta un <button> nativo (disabled, type, @click…) llega por los atributos, no como props.
export type ButtonProps = Props & ButtonHTMLAttributes

defineOptions({ inheritAttrs: false })
const { variant = 'primary', fullWidth = false, loading = false } = defineProps<Props>()
defineSlots<{
  /** El texto del botón. */
  default(): unknown
}>()

const attrs = useAttrs()
// Al cargar no se usa `disabled`: le quitaría el foco a quien navega con teclado.
const busy = computed(() => (loading ? { 'aria-busy': true, 'aria-disabled': true } : {}))

function blockWhileLoading(event: MouseEvent) {
  if (!loading) return
  event.preventDefault()
  event.stopImmediatePropagation()
}
</script>

<template>
  <button
    type="button"
    v-bind="{ ...attrs, ...busy }"
    @click.capture="blockWhileLoading"
    :class="[
      'inline-flex h-fit min-h-11 max-w-full items-center justify-center rounded-pill',
      'text-title transition duration-fast ease-standard active:scale-98',
      'disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100',
      'aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:active:scale-100',
      fullWidth ? 'w-full' : '',
      VARIANTS[variant],
    ]"
  >
    <span :class="LABEL"><slot /></span>
  </button>
</template>
