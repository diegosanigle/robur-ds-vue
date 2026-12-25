import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Checkbox } from '../../components/Checkbox'
import { Input } from '../../components/Input'
import { Select } from '../../components/Select'
import FormLayout from './FormLayout.vue'
import type { FormLayoutProps } from './FormLayout.vue'

// Las props y los eventos `submit` y `cancel`.
type Args = FormLayoutProps & { onSubmit?: () => void; onCancel?: () => void }

const form = (fields: string) => (args: Args) => ({
  components: { FormLayout, Input },
  setup: () => ({ args }),
  template: `<FormLayout v-bind="args">${fields}</FormLayout>`,
})

const meta = {
  title: 'Patrones/FormLayout',
  component: FormLayout,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: {
    title: 'Nuevo ejercicio',
    submitLabel: 'Guardar ejercicio',
    cancelLabel: 'Cancelar',
    onSubmit: fn(),
    onCancel: fn(),
  },
  render: form(
    '<Input label="Nombre" placeholder="Press de hombro" /><Input label="Series" numeric placeholder="0" /><Input label="Repeticiones" numeric placeholder="0" />',
  ),
  decorators: [() => ({ template: '<div class="w-96"><story /></div>' })],
} satisfies Meta<Args>

export default meta
type Story = StoryObj<Args>

export const Default: Story = {}

export const ConError: Story = {
  render: form('<Input label="Nombre" error="Escribe un nombre para el ejercicio." /><Input label="Series" numeric model-value="3" />'),
}

/** Mientras se envía, ni el botón ni la tecla Intro envían otra vez, y los campos siguen disponibles. */
export const Enviando: Story = {
  args: { submitting: true },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const save = canvas.getByRole('button', { name: 'Guardar ejercicio' })
    await expect(save).toHaveAttribute('aria-busy', 'true')
    await expect(canvas.getByLabelText('Nombre')).toBeEnabled()
    await userEvent.type(canvas.getByLabelText('Nombre'), 'Sentadilla{Enter}')
    await userEvent.click(save)
    await expect(args.onSubmit).not.toHaveBeenCalled()
    // Salir no detendría el envío: Cancelar espera.
    await expect(canvas.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
    await userEvent.click(canvas.getByRole('button', { name: 'Cancelar' }))
    await expect(args.onCancel).not.toHaveBeenCalled()
  },
}

/** Comprueba que el formulario se envía con la tecla Intro desde un campo. */
export const Interaccion: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByLabelText('Nombre'), 'Sentadilla{Enter}')
    await expect(args.onSubmit).toHaveBeenCalledOnce()
  },
}

const LONG = 'Electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente'
/** En un móvil estrecho, con una palabra más larga que la pantalla en cada texto. */
export const CasosLimite: Story = {
  args: { title: LONG, submitLabel: LONG },
  decorators: [() => ({ template: '<div data-testid="caja" class="w-80"><story /></div>' })],
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByTestId('caja')
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
    // Una palabra corta no se parte por la mitad: «Cancelar» sigue en una línea.
    await expect(within(canvasElement).getByRole('button', { name: 'Cancelar' }).clientHeight).toBeLessThan(60)
  },
}

/** Una acción principal lleva fondo; una secundaria, solo borde. */
const filled = (element: Element) => getComputedStyle(element).backgroundColor !== 'rgba(0, 0, 0, 0)'
const width = (element: Element) => Math.round(element.getBoundingClientRect().width)

/** Cancelar avisa y no envía. */
export const Cancelar: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('heading', { name: 'Nuevo ejercicio' })).toBeVisible()
    // Una sola acción principal, con fondo; las dos ocupan todo el ancho.
    const save = canvas.getByRole('button', { name: 'Guardar ejercicio' })
    const cancel = canvas.getByRole('button', { name: 'Cancelar' })
    await expect(filled(save)).toBe(true)
    await expect(filled(cancel)).toBe(false)
    for (const button of [save, cancel]) await expect(width(button)).toBe(width(canvasElement.querySelector('form')!))
    await userEvent.click(cancel)
    await expect(args.onCancel).toHaveBeenCalledOnce()
    await expect(args.onSubmit).not.toHaveBeenCalled()
  },
}

/** El foco sigue el orden en que se ve: los campos, la acción principal y cancelar. */
export const Teclado: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    for (const label of ['Nombre', 'Series', 'Repeticiones']) {
      await userEvent.tab()
      await expect(canvas.getByLabelText(label)).toHaveFocus()
    }
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Guardar ejercicio' })).toHaveFocus()
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Cancelar' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(args.onCancel).toHaveBeenCalledOnce()
  },
}

/** Intro envía desde cualquier campo: también desde una lista y desde una casilla. */
export const IntroEnCadaCampo: Story = {
  render: (args) => ({
    components: { FormLayout, Input, Select, Checkbox },
    setup: () => ({ args, options: [{ value: 'empuje', label: 'Empuje' }, { value: 'tiron', label: 'Tirón' }] }),
    template: '<FormLayout v-bind="args"><Input label="Nombre" /><Select label="Tipo de día" :options="options" /><Checkbox label="Favorito" /></FormLayout>',
  }),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    // En un <select> lo hace el navegador con la tecla de verdad, y userEvent no lo imita.
    for (const [index, element] of [canvas.getByLabelText('Nombre'), canvas.getByRole('checkbox', { name: 'Favorito' })].entries()) {
      element.focus()
      await userEvent.keyboard('{Enter}')
      await expect(args.onSubmit).toHaveBeenCalledTimes(index + 1)
    }
  },
}

/** Sin texto para cancelar no hay botón, ni siquiera vacío. */
export const SinCancelar: Story = {
  args: { cancelLabel: undefined },
  play: async ({ canvasElement }) => {
    const buttons = within(canvasElement).getAllByRole('button')
    await expect(buttons).toHaveLength(1)
    await expect(buttons[0]).toHaveTextContent('Guardar ejercicio')
  },
}
