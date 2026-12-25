<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, useAttrs, useId } from 'vue'
import type { InputHTMLAttributes } from 'vue'

interface Props {
  /** Texto visible que nombra el campo. Obligatorio: un campo sin etiqueta no es accesible. */
  label: string
  /** Ayuda breve bajo el campo. */
  hint?: string
  /** Mensaje de error. Si existe, el campo se marca como inválido. */
  error?: string
  /** Campo de cifra de sesión: texto grande, alineado a la derecha y teclado numérico. */
  numeric?: boolean
}

// Todo lo que acepta un <input> nativo (placeholder, disabled, name…) llega al campo por los atributos, no como props.
export type InputProps = Props & InputHTMLAttributes

defineOptions({ inheritAttrs: false })
const { label, hint, error, numeric = false } = defineProps<Props>()
/** El valor del campo: `v-model` en Vue es el `value` del <input> nativo. */
const value = defineModel<string>()

const attrs = useAttrs()
const autoId = useId()
const inputId = computed(() => (attrs.id as string | undefined) || autoId)
const messageId = computed(() => `${inputId.value}-message`)
const message = computed(() => error || hint)
const invalid = computed(() => (error ? true : (attrs as InputHTMLAttributes)['aria-invalid']))
/** La descripción puesta desde fuera se suma al mensaje, no lo sustituye. */
const describedBy = computed(
  () => [attrs['aria-describedby'], message.value && messageId.value].filter(Boolean).join(' ') || undefined,
)

const instance = getCurrentInstance()
/** El navegador ya muestra lo nuevo. Si la pantalla no lo acepta, el campo se pinta otra vez con lo que dice `v-model`. */
async function sync() {
  await nextTick()
  instance?.proxy?.$forceUpdate()
}
</script>

<template>
  <div class="flex flex-col wrap-anywhere">
    <label :for="inputId" class="mb-1.5 text-control text-primary">{{ label }}</label>
    <input
      v-bind="attrs"
      :id="inputId"
      v-model="value"
      @input="sync"
      :inputmode="numeric ? 'decimal' : undefined"
      :aria-invalid="invalid"
      :aria-describedby="describedBy"
      :class="[
        'min-h-11 w-full rounded-md border bg-surface p-3.5 text-primary shadow-sm',
        'placeholder:text-tertiary',
        'focus:border-action focus:outline-none focus:ring-3 focus:ring-focus-ring/20',
        'disabled:cursor-not-allowed disabled:opacity-50',
        error ? 'border-danger' : 'border-control',
        numeric ? 'text-right text-h3 tabular-nums' : 'text-body',
      ]"
    />
    <!-- Siempre en la página, también vacía: así el lector de pantalla anuncia el error que llega después. -->
    <div aria-live="polite">
      <p v-if="error" :id="messageId" class="mt-1.5 text-sm text-danger">{{ error }}</p>
    </div>
    <p v-if="hint && !error" :id="messageId" class="mt-1.5 text-sm text-tertiary">{{ hint }}</p>
  </div>
</template>
