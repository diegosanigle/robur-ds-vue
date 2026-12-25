// Cómo se empieza un campo con un valor. Va en la página de los tres que tienen uno.
const FIELDS = {
  Input: { value: "'3'", variable: 'series', props: 'label="Series" numeric', done: 'lo escrito' },
  Select: { value: "'tiron'", variable: 'dayType', props: 'label="Tipo de día" :options="options"', done: 'lo elegido' },
  Checkbox: { value: 'true', variable: 'done', props: 'label="Press de hombro"', done: 'lo marcado' },
}
const OPTIONS = `const options = [
  { value: 'empuje', label: 'Empuje' },
  { value: 'tiron', label: 'Tirón' },
]
`

/** La sección «Valor inicial» de un campo, con su ejemplo. Vacía para el resto. */
export function initialValue(name) {
  const field = FIELDS[name]
  if (!field) return ''
  return `
## Valor inicial

El campo enseña siempre el valor que le das. Para que empiece con uno, ponlo en la variable de \`v-model\`:

\`\`\`vue
<script setup lang="ts">
import { ref } from 'vue'
import { ${name} } from '@robur-ds/vue'

const ${field.variable} = ref(${field.value})
${name === 'Select' ? OPTIONS : ''}</script>

<template>
  <${name} v-model="${field.variable}" ${field.props} />
</template>
\`\`\`

No pases un valor que nunca cambia para guardar ${field.done} en otra variable: si escuchas \`@update:model-value\` y
\`:model-value\` sigue igual, el campo vuelve a él.
`
}
