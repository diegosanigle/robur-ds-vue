// Compila el sistema como paquete: lo que se publica en npm como @robur-ds/vue.
// La app de demostración y Storybook usan vite.config.ts.
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vue()],
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index' },
    rollupOptions: { external: [/^vue($|\/)/] },
  },
})
