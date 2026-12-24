import { ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { Button } from '../Button'
import Sheet from './Sheet.vue'
import type { SheetProps } from './Sheet.vue'

const content = '<p class="text-body">Tres sesiones: empuje, tirón y pierna.</p>'

// Las props y el evento `close`.
type Args = SheetProps & { onClose?: () => void }

const meta = {
  title: 'Componentes/Sheet',
  component: Sheet,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
  args: { open: true, onClose: fn(), title: 'Semana 14' },
  render: (args) => ({ components: { Sheet }, setup: () => ({ args }), template: `<Sheet v-bind="args">${content}</Sheet>` }),
  decorators: [() => ({ template: '<div class="min-h-80 p-5"><story /></div>' })],
} satisfies Meta<Args>

export default meta
type Story = StoryObj<Args>

export const Open: Story = {}

/** Comprueba el ciclo completo: se abre desde un botón, se cierra y el foco vuelve al botón que la abrió. */
export const Interaccion: Story = {
  parameters: { states: ['closed', 'open'] },
  args: { open: false },
  render: (args) => ({
    components: { Button, Sheet },
    setup: () => ({ args, open: ref(false) }),
    template: `<Button @click="open = true">Ver semana</Button><Sheet v-bind="args" :open="open" @close="open = false">${content}</Sheet>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole('button', { name: 'Ver semana' })
    await userEvent.click(trigger)
    const sheet = canvas.getByRole('dialog', { name: 'Semana 14' })
    await expect(sheet).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Cerrar' }))
    await waitFor(() => expect(sheet).not.toBeVisible())
    await expect(trigger).toHaveFocus()
  },
}

const closed = fn()

/** Con Escape avisa una sola vez, y se cierra porque la pantalla cambia `open`. */
export const Escape: Story = {
  render: (args) => ({
    components: { Sheet },
    setup: () => ({ args, closed, open: ref(true) }),
    template: `<Sheet v-bind="args" :open="open" @close="closed(); open = false">${content}</Sheet>`,
  }),
  play: async ({ canvasElement }) => {
    closed.mockClear()
    const sheet = within(canvasElement).getByRole<HTMLDialogElement>('dialog', { name: 'Semana 14' })
    // Lo que lanza el navegador con Escape: primero `cancel` y, si nadie lo impide, `close`.
    if (sheet.dispatchEvent(new Event('cancel', { cancelable: true }))) sheet.close()
    await waitFor(() => expect(sheet).not.toBeVisible())
    await new Promise((done) => setTimeout(done, 100))
    await expect(closed).toHaveBeenCalledOnce()
  },
}

/** Sin ratón: Enter la abre, el foco va a Cerrar, Enter la cierra y el foco vuelve al botón. */
export const Teclado: Story = {
  tags: ['example'],
  args: Interaccion.args,
  render: Interaccion.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole('button', { name: 'Ver semana' })
    await userEvent.tab()
    await expect(trigger).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    const sheet = canvas.getByRole('dialog', { name: 'Semana 14' })
    await waitFor(() => expect(sheet).toBeVisible())
    await expect(canvas.getByRole('button', { name: 'Cerrar' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(sheet).not.toBeVisible())
    await expect(trigger).toHaveFocus()
  },
}

/** La hoja vive dentro de la fila que se quita: desaparece abierta, y el foco se queda en la lista. */
export const QuitarAbierta: Story = {
  args: { open: false },
  render: (args) => ({
    components: { Button, Sheet },
    setup: () => ({ args, open: ref(false), row: ref(true) }),
    template: `<ul>
      <li v-if="row">
        <Button @click="open = true">Ver semana</Button>
        <Sheet v-bind="args" :open="open" @close="open = false"><Button @click="row = false">Quitar semana</Button></Sheet>
      </li>
    </ul>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Ver semana' }))
    await userEvent.click(await canvas.findByRole('button', { name: 'Quitar semana' }))
    await waitFor(() => expect(canvas.getByRole('list')).toHaveFocus())
  },
}
