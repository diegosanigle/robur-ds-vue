import { ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import Tabs from './Tabs.vue'
import type { TabsProps } from './Tabs.vue'

const TABS = [
  { value: 'semana', label: 'Semana' },
  { value: 'mes', label: 'Mes' },
  { value: 'ano', label: 'Año' },
]

// Las props, el evento `change` y el contenido (el slot por defecto).
type Args = TabsProps & { onChange?: (value: string) => void; default?: string }

const meta = {
  title: 'Componentes/Tabs',
  component: Tabs,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { label: 'Periodo', tabs: TABS, value: 'semana', onChange: fn() },
  argTypes: { default: { control: 'text', table: { category: 'slots' } } },
  decorators: [() => ({ template: '<div class="w-80"><story /></div>' })],
} satisfies Meta<Args>

export default meta
type Story = StoryObj<Args>

export const Default: Story = {}

export const DosPestanas: Story = { args: { tabs: TABS.slice(0, 2) } }

export const ConContenido: Story = {
  render: (args) => ({
    components: { Tabs },
    setup: () => ({ args }),
    template: '<Tabs v-bind="args"><p class="text-body">Tres sesiones esta semana.</p></Tabs>',
  }),
}

/** Comprueba el uso con teclado: la flecha derecha pasa a la pestaña siguiente y le da el foco. */
export const Interaccion: Story = {
  parameters: { states: ['selected'] },
  render: (args) => ({
    components: { Tabs },
    setup: () => ({ args, value: ref('semana') }),
    template: '<Tabs v-bind="args" :value="value" @change="value = $event"><p class="text-body">Periodo: {{ value }}</p></Tabs>',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}')
    const mes = canvas.getByRole('tab', { name: 'Mes' })
    await expect(mes).toHaveAttribute('aria-selected', 'true')
    await expect(mes).toHaveFocus()
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('Periodo: mes')
  },
}

/** Una etiqueta larga a 320 px, un valor con espacios, un valor que no existe y una flecha con Alt, que es del navegador. */
export const CasosLimite: Story = {
  args: {
    tabs: [
      { value: 'a', label: 'Mes' },
      { value: 'b b', label: 'Entrenamientos completados' },
      { value: 'c', label: 'Año' },
    ],
    value: 'b b',
    onChange: fn(),
  },
  render: (args) => ({
    components: { Tabs },
    setup: () => ({ args }),
    template: `<Tabs v-bind="args"><p class="text-body">Contenido</p></Tabs><Tabs v-bind="args" label="Sin activa" value="otra" />`,
  }),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const [first, second] = canvas.getAllByRole('tablist').map((list) => within(list).getAllByRole('tab'))
    const box = canvasElement.querySelector('.w-80')!
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
    const widths = first.map((tab) => Math.round(tab.getBoundingClientRect().width))
    await expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1)
    await expect(canvas.getByRole('tabpanel')).toHaveAccessibleName('Entrenamientos completados')

    // Sin ninguna activa, se llega a la primera con Tab.
    await expect(second[0]).toHaveAttribute('tabindex', '0')

    first[1].focus()
    await userEvent.keyboard('{Alt>}{ArrowLeft}{/Alt}')
    await expect(args.onChange).not.toHaveBeenCalled()
    await userEvent.keyboard('{ArrowLeft}')
    await expect(args.onChange).toHaveBeenLastCalledWith('a')
  },
}
