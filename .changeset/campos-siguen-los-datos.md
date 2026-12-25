---
'@robur-ds/vue': patch
---

Si la pantalla no acepta un cambio, `Input`, `Select`, `Checkbox`, `ExerciseRow` y `SessionLog` vuelven a lo
que dicen los datos. Antes seguían mostrando lo que la persona había escrito, elegido o marcado.

Con `v-model` no tienes que cambiar nada. Si pasas un `:model-value` que nunca cambia y guardas lo escrito en
otra variable al oír `@update:model-value`, usa `v-model`: ahora el campo muestra siempre `:model-value`.
