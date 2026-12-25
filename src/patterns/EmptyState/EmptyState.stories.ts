import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import EmptyState from './EmptyState.vue'
import type { EmptyStateProps } from './EmptyState.vue'

// Las props y el evento `action`.
type Args = EmptyStateProps & { onAction?: () => void }

const meta = {
  title: 'Patrones/EmptyState',
  component: EmptyState,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: {
    title: 'Aún no hay sesiones esta semana',
    description: 'Cuando registres una, aparecerá aquí.',
    actionLabel: 'Registrar sesión',
    onAction: fn(),
  },
  decorators: [() => ({ template: '<div class="w-96"><story /></div>' })],
} satisfies Meta<Args>

export default meta
type Story = StoryObj<Args>

export const Default: Story = {}

export const SinAccion: Story = {
  args: { title: 'Ningún ejercicio coincide', description: 'Prueba con otro nombre.', actionLabel: undefined },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('button')).toBeNull()
  },
}

/** Comprueba que la acción se puede pulsar y avisa. */
export const Interaccion: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('heading', { name: 'Aún no hay sesiones esta semana' })).toBeVisible()
    // Es la acción principal: lleva fondo.
    const action = canvas.getByRole('button', { name: 'Registrar sesión' })
    await expect(getComputedStyle(action).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    await userEvent.click(action)
    await expect(args.onAction).toHaveBeenCalledOnce()
  },
}

const LONG = 'Electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente'
/** En un móvil estrecho, con una palabra más larga que la pantalla en cada texto. */
export const CasosLimite: Story = {
  args: { title: LONG, description: LONG, actionLabel: LONG },
  decorators: [() => ({ template: '<div data-testid="caja" class="w-80"><story /></div>' })],
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByTestId('caja')
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
  },
}
