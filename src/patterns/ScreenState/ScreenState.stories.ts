import { ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { Button } from '../../components/Button'
import ScreenState from './ScreenState.vue'
import type { ScreenStateProps } from './ScreenState.vue'

// Las props y el evento `retry`.
type Args = ScreenStateProps & { onRetry?: () => void }

const meta = {
  title: 'Patrones/ScreenState',
  component: ScreenState,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { state: 'loading' },
  decorators: [() => ({ template: '<div class="w-96"><story /></div>' })],
} satisfies Meta<Args>

export default meta
type Story = StoryObj<Args>

export const Loading: Story = {}

export const WithError: Story = { args: { state: 'error', onRetry: fn() } }

/** Comprueba que el error se anuncia y que Reintentar avisa. */
export const Interaccion: Story = {
  args: { state: 'error', message: 'No hay conexión. Vuelve a intentarlo cuando la tengas.', onRetry: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('alert')).toHaveTextContent('No hay conexión')
    await userEvent.click(canvas.getByRole('button', { name: 'Reintentar' }))
    await expect(args.onRetry).toHaveBeenCalledOnce()
  },
}

const LONG = 'Electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente'
/** En un móvil estrecho, con una palabra más larga que la pantalla en cada texto. */
export const CasosLimite: Story = {
  args: { state: 'error', message: LONG, onRetry: fn() },
  decorators: [() => ({ template: '<div data-testid="caja" class="w-80"><story /></div>' })],
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByTestId('caja')
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
  },
}

/** Al reintentar, el botón desaparece: el foco sigue en la pantalla mientras carga y cuando llegan los datos. */
export const Reintento: Story = {
  render: (args) => ({
    components: { Button, ScreenState },
    setup() {
      const step = ref<'error' | 'loading' | 'ready'>('error')
      const retry = () => {
        step.value = 'loading'
        setTimeout(() => (step.value = 'ready'), 300)
      }
      return { args, step, retry }
    },
    template: `<section aria-label="Semana">
      <Button v-if="step === 'ready'">Ver semana</Button>
      <ScreenState v-else v-bind="args" :state="step" @retry="retry" />
    </section>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const screen = canvas.getByRole('region', { name: 'Semana' })
    await userEvent.click(canvas.getByRole('button', { name: 'Reintentar' }))
    await waitFor(() => expect(canvas.getByRole('status')).toBeVisible())
    await waitFor(() => expect(screen.contains(document.activeElement)).toBe(true), { timeout: 200 })
    const next = await canvas.findByRole('button', { name: 'Ver semana' })
    await waitFor(() => expect(screen.contains(document.activeElement)).toBe(true))
    await userEvent.tab()
    await expect(next).toHaveFocus()
  },
}

/** Si vuelve a fallar, el reintento ha terminado: una recarga posterior no mueve el foco de quien ya lo ha soltado. */
export const ReintentoFallido: Story = {
  render: () => ({
    components: { ScreenState },
    setup() {
      const state = ref<'error' | 'loading'>('error')
      const retry = () => {
        state.value = 'loading'
        setTimeout(() => (state.value = 'error'), 500)
        setTimeout(() => (state.value = 'loading'), 1000)
      }
      return { state, retry }
    },
    template: '<ScreenState :state="state" @retry="retry" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Reintentar' }))
    await waitFor(() => expect(canvas.getByRole('status')).toBeVisible())
    await waitFor(() => expect(canvas.getByRole('alert')).toBeVisible())
    await new Promise((done) => setTimeout(done, 100))
    await expect(document.body).not.toHaveFocus()
    // Suelta el foco, y la pantalla vuelve a cargar sola.
    ;(document.activeElement as HTMLElement).blur()
    await waitFor(() => expect(canvas.getByRole('status')).toBeVisible())
    await new Promise((done) => setTimeout(done, 100))
    await expect(document.body).toHaveFocus()
  },
}

/** Sin nadie que escuche el reintento, el error se explica y no ofrece un botón que no haría nada. */
export const SinReintento: Story = {
  args: { state: 'error' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('alert')).toHaveTextContent('Comprueba la conexión y vuelve a intentarlo.')
    await expect(canvas.queryByRole('button')).toBeNull()
  },
}

/** Con un mensaje vacío explica el error igual que sin mensaje: no deja un hueco. */
export const MensajeVacio: Story = {
  args: { state: 'error', message: '', onRetry: fn() },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText('Comprueba la conexión y vuelve a intentarlo.')).toBeVisible()
    // Reintentar es una acción secundaria: no lleva fondo.
    const retry = canvas.getByRole('button', { name: 'Reintentar' })
    await expect(getComputedStyle(retry).backgroundColor).toBe('rgba(0, 0, 0, 0)')
  },
}
