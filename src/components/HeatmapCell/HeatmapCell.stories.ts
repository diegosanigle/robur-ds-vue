import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import HeatmapCell from './HeatmapCell.vue'
import type { HeatmapCellProps } from './HeatmapCell.vue'

const meta = {
  title: 'Componentes/HeatmapCell',
  component: HeatmapCell,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { week: 14, sessions: 3 },
  decorators: [() => ({ template: '<div class="grid w-64 grid-cols-7 gap-1"><story /></div>' })],
} satisfies Meta<HeatmapCellProps>

export default meta
type Story = StoryObj<HeatmapCellProps>

export const Default: Story = {}

export const SinSesiones: Story = { args: { sessions: 0 } }

export const Rest: Story = { args: { rest: true, sessions: 0 } }

export const Current: Story = { args: { current: true } }

/** La app pondera las sesiones: dos sesiones largas pintan el nivel 4. */
export const ConNivel: Story = { args: { sessions: 2, level: 4 } }

/** Los cinco niveles, el descanso y la semana en curso. Comprueba que cada celda dice su dato en texto. */
export const Niveles: Story = {
  render: () => ({
    components: { HeatmapCell },
    template:
      '<HeatmapCell v-for="sessions in [0, 1, 2, 3, 4]" :key="sessions" :week="10 + sessions" :sessions="sessions" />' +
      '<HeatmapCell :week="15" :sessions="0" rest /><HeatmapCell :week="16" :sessions="2" current />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('button', { name: 'Semana 11, 1 sesión' })).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Semana 15, descanso' })).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Semana 16, 2 sesiones, semana actual' })).toBeVisible()
  },
}

/** Sin ratón: llega con Tab y Enter la pulsa. */
export const Teclado: Story = {
  play: async ({ canvasElement }) => {
    const cell = within(canvasElement).getByRole('button', { name: 'Semana 14, 3 sesiones' })
    const onClick = fn()
    cell.addEventListener('click', onClick)
    await userEvent.tab()
    await expect(cell).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(onClick).toHaveBeenCalledOnce()
  },
}

/** Más sesiones que niveles hay, y la semana en curso con el foco: el contorno cambia al del foco. */
export const CasosLimite: Story = {
  args: { sessions: 12, current: true },
  play: async ({ canvasElement }) => {
    const cell = within(canvasElement).getByRole('button', { name: 'Semana 14, 12 sesiones, semana actual' })
    await expect(getComputedStyle(cell).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    const before = getComputedStyle(cell).outlineColor
    await userEvent.tab()
    await expect(cell).toHaveFocus()
    await expect(getComputedStyle(cell).outlineStyle).toBe('solid')
    await expect(getComputedStyle(cell).outlineColor).not.toBe(before)
  },
}
