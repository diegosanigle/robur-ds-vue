<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, useAttrs, useId } from 'vue'
import type { SelectHTMLAttributes } from 'vue'
import { Icon } from '../Icon'

interface Props {
  /** Texto visible que nombra el campo. Obligatorio: un campo sin etiqueta no es accesible. */
  label: string
  /** Las opciones, en el orden en que se muestran. */
  options: { value: string; label: string }[]
  /** Texto de la opción vacía inicial. Si no se pasa, no hay opción vacía. */
  placeholder?: string
  /** Ayuda breve bajo el campo. */
  hint?: string
  /** Mensaje de error. Si existe, el campo se marca como inválido. */
  error?: string
}

// Todo lo que acepta un <select> nativo (disabled, name…) llega al campo por los atributos, no como props.
export type SelectProps = Props & SelectHTMLAttributes

defineOptions({ inheritAttrs: false })
const { label, options, placeholder, hint, error } = defineProps<Props>()
/** El valor elegido: `v-model` en Vue es el `value` del <select> nativo. */
const value = defineModel<string>()

const attrs = useAttrs()
const autoId = useId()
const selectId = computed(() => (attrs.id as string | undefined) || autoId)
const messageId = computed(() => `${selectId.value}-message`)
const message = computed(() => error || hint)
const invalid = computed(() => (error ? true : (attrs as SelectHTMLAttributes)['aria-invalid']))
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
    <label :for="selectId" class="mb-1.5 text-control text-primary">{{ label }}</label>
    <div class="relative">
      <select
        v-bind="attrs"
        :id="selectId"
        v-model="value"
        @change="sync"
        :aria-invalid="invalid"
        :aria-describedby="describedBy"
        :class="[
          'min-h-11 w-full appearance-none rounded-md border bg-surface py-3.5 pr-11 pl-3.5 text-body text-primary shadow-sm',
          'focus:border-action focus:outline-none focus:ring-3 focus:ring-focus-ring/20',
          'disabled:cursor-not-allowed disabled:opacity-50',
          error ? 'border-danger' : 'border-control',
        ]"
      >
        <option v-if="placeholder !== undefined" value="">{{ placeholder }}</option>
        <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
      </select>
      <span class="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-tertiary">
        <Icon name="chevron-down" />
      </span>
    </div>
    <!-- Siempre en la página, también vacía: así el lector de pantalla anuncia el error que llega después. -->
    <div aria-live="polite">
      <p v-if="error" :id="messageId" class="mt-1.5 text-sm text-danger">{{ error }}</p>
    </div>
    <p v-if="hint && !error" :id="messageId" class="mt-1.5 text-sm text-tertiary">{{ hint }}</p>
  </div>
</template>
