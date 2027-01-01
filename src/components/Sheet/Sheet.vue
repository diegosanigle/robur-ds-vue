<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId, useTemplateRef, watch } from 'vue'
import { rememberFocus } from '../../utils/focus'

export interface SheetProps {
  /** La hoja está abierta. */
  open: boolean
  /** Título visible. Obligatorio: es el nombre de la hoja para lectores de pantalla. */
  title: string
}

const { open, title } = defineProps<SheetProps>()
const emit = defineEmits<{
  /** Se emite cuando la persona cierra la hoja: botón, tecla Escape o toque fuera. */
  close: []
}>()
defineSlots<{
  /** El contenido de la hoja. */
  default(): unknown
}>()

const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const titleId = useId()
let restoreFocus: (() => void) | undefined
// Quien pulsa dentro y suelta fuera, como al seleccionar un texto, no está tocando fuera.
const pressedInside = ref(false)

// <dialog> con showModal() ya atrapa el foco, cierra con Escape y devuelve el foco al cerrar.
function sync() {
  const element = dialog.value
  if (!element) return
  if (open && !element.open) {
    restoreFocus = rememberFocus()
    element.showModal()
  }
  if (!open && element.open) {
    element.close()
    restoreFocus?.()
    restoreFocus = undefined
  }
}
onMounted(sync)
watch(() => open, sync, { flush: 'post' })
// Lo que no hace el navegador: si quien la abrió ya no existe, o la hoja se quita abierta, el foco se perdería.
onBeforeUnmount(() => restoreFocus?.())

// La hoja solo se cierra cuando cambia `open`: Escape avisa, y decide quien la usa.
function handleCancel(event: Event) {
  if (event.target !== dialog.value) return
  // La segunda Escape seguida no se puede impedir, y detrás llega `close`: avisa él, para no avisar dos veces.
  if (!event.cancelable) return
  event.preventDefault()
  emit('close')
}

// A la segunda Escape seguida, Chrome cierra sin preguntar: si seguía abierta, se vuelve a abrir.
function handleClose() {
  if (!open) return
  dialog.value?.showModal()
  emit('close')
}
</script>

<template>
  <dialog
    ref="dialog"
    :aria-labelledby="titleId"
    class="fixed inset-x-0 top-auto bottom-0 m-0 mx-auto w-full max-w-120 rounded-t-xl bg-surface text-primary shadow-md backdrop:bg-overlay"
    @cancel="handleCancel"
    @close="handleClose"
    @pointerdown="pressedInside = $event.target !== dialog"
    @click="$event.target === dialog && !pressedInside && emit('close')"
  >
    <div class="p-5 pb-8">
      <div aria-hidden="true" class="mx-auto mb-2 w-9 rounded-pill border-t-4 border-default" />
      <div class="mb-3 flex items-center justify-between gap-3">
        <h2 :id="titleId" class="min-w-0 wrap-break-word text-h3">{{ title }}</h2>
        <button
          type="button"
          aria-label="Cerrar"
          class="grid size-11 shrink-0 place-items-center rounded-pill text-tertiary transition duration-fast ease-standard active:scale-95"
          @click="emit('close')"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" class="size-6">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <slot />
    </div>
  </dialog>
</template>
