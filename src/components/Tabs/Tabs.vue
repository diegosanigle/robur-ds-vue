<script setup lang="ts">
import { computed, useId, useTemplateRef } from 'vue'

export interface TabsProps {
  /** Nombre del grupo de pestañas para lectores de pantalla. */
  label: string
  /** Las pestañas, en orden. Entre dos y cuatro. */
  tabs: { value: string; label: string }[]
  /** Valor de la pestaña activa. */
  value: string
}

const { label, tabs, value } = defineProps<TabsProps>()
const emit = defineEmits<{
  /** Se emite con el valor de la pestaña elegida. */
  change: [value: string]
}>()
defineSlots<{
  /** Contenido de la pestaña activa. */
  default?(): unknown
}>()

const id = useId()
const list = useTemplateRef<HTMLDivElement>('list')
const active = computed(() => tabs.findIndex((tab) => tab.value === value))

// Patrón de pestañas de WAI-ARIA: las flechas mueven el foco y la selección a la vez.
function onKeydown(event: KeyboardEvent) {
  // Con Alt, Ctrl o Cmd, la flecha es del navegador: por ejemplo, volver atrás.
  if (event.altKey || event.ctrlKey || event.metaKey) return
  const index = active.value
  const moves: Record<string, number> = {
    ArrowRight: (index + 1) % tabs.length,
    ArrowLeft: index > 0 ? index - 1 : tabs.length - 1,
    Home: 0,
    End: tabs.length - 1,
  }
  const next = moves[event.key]
  if (next === undefined) return
  event.preventDefault()
  emit('change', tabs[next].value)
  list.value?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus()
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div ref="list" role="tablist" :aria-label="label" class="flex gap-1 rounded-pill bg-surface p-1" @keydown="onKeydown">
      <button
        v-for="(tab, i) in tabs"
        :id="`${id}-tab-${i}`"
        :key="tab.value"
        type="button"
        role="tab"
        :aria-selected="tab.value === value"
        :aria-controls="tab.value === value && $slots.default ? `${id}-panel` : undefined"
        :tabindex="i === Math.max(active, 0) ? 0 : -1"
        :class="[
          'min-h-11 min-w-0 flex-1 wrap-break-word rounded-pill px-2 py-1 text-control transition duration-fast ease-standard active:scale-95',
          tab.value === value ? 'bg-selected text-on-selected' : 'text-tertiary',
        ]"
        @click="emit('change', tab.value)"
      >
        {{ tab.label }}
      </button>
    </div>
    <div v-if="$slots.default" :id="`${id}-panel`" role="tabpanel" :aria-labelledby="active < 0 ? undefined : `${id}-tab-${active}`" tabindex="0">
      <slot />
    </div>
  </div>
</template>
