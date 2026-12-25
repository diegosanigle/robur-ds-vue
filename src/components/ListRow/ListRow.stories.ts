import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Button } from '../Button'
import ListRow from './ListRow.vue'
import type { ListRowProps } from './ListRow.vue'

// Las props y el evento `select`.
type Args = ListRowProps & { onSelect?: () => void }

const meta = {
  title: 'Componentes/ListRow',
  component: ListRow,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { title: 'Press de hombro', detail: '3 × 12' },
  decorators: [() => ({ template: '<ul class="w-96"><story /></ul>' })],
} satisfies Meta<Args>

export default meta
type Story = StoryObj<Args>

const withActions = (actions: string) => (args: Args) => ({
  components: { Button, ListRow },
  setup: () => ({ args }),
  template: `<ListRow v-bind="args">${actions}</ListRow>`,
})

export const Default: Story = {}

export const WithValue: Story = { args: { title: 'Empuje', detail: undefined, value: '12' } }

export const Selectable: Story = { args: { title: 'Empuje', detail: 'Lun 9 nov · 6 ejercicios', onSelect: fn() } }

export const WithActions: Story = {
  render: withActions('<Button variant="text">Editar</Button><Button variant="text">Quitar</Button>'),
}

/** Una lista de tres filas: la última no lleva línea debajo. */
export const Lista: Story = {
  render: () => ({
    components: { ListRow },
    setup: () => ({ noop: () => {} }),
    template: `<ListRow title="Empuje" detail="Lun 9 nov · 6 ejercicios" @select="noop" />
      <ListRow title="Tirón" detail="Mié 11 nov · 5 ejercicios" @select="noop" />
      <ListRow title="Pierna" detail="Vie 13 nov · 6 ejercicios" @select="noop" />`,
  }),
}

/** Comprueba que pulsar la fila llama a onSelect y que las acciones son botones aparte. */
export const Interaccion: Story = {
  args: { onSelect: fn() },
  render: withActions('<Button variant="text">Quitar</Button>'),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: /Press de hombro/ }))
    await expect(args.onSelect).toHaveBeenCalledOnce()
    await expect(canvas.getByRole('button', { name: 'Quitar' })).toBeVisible()
  },
}

/** Sin ratón: Tab llega al título y después a la acción; Enter en el título abre el detalle. */
export const Teclado: Story = {
  args: Interaccion.args,
  render: Interaccion.render,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: /Press de hombro/ })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(args.onSelect).toHaveBeenCalledOnce()
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Quitar' })).toHaveFocus()
  },
}

const LARGO = 'Press de hombro con mancuernas en banco inclinado: electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente'

/** Título y detalle largos, también sin espacios, con cifra y dos acciones: el texto parte y lo demás se queda a la derecha. */
export const CasosLimite: Story = {
  args: { title: LARGO, detail: LARGO, value: '12 kg' },
  render: (args) => ({
    components: { Button, ListRow },
    setup: () => ({ args, noop: () => {} }),
    template: `<ListRow v-bind="args" @select="noop" /><ListRow v-bind="args"><Button variant="text">Editar</Button><Button variant="text">Quitar</Button></ListRow>`,
  }),
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('ul')!
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
    const values = within(canvasElement).getAllByText('12 kg')
    await expect(values).toHaveLength(2)
    for (const value of values) {
      const title = value.previousElementSibling!
      await expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth)
      await expect(value.getBoundingClientRect().left).toBeGreaterThanOrEqual(title.getBoundingClientRect().right)
    }
  },
}
