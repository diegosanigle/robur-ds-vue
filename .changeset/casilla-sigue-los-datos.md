---
'@robur-ds/vue': patch
---

En `ExerciseRow` y `SessionLog`, si la pantalla no acepta el cambio, la casilla vuelve a lo que dicen
los datos. Antes se quedaba marcada aunque el ejercicio no se hubiera registrado. Lo mismo vale para `Checkbox` con `v-model`.
No tienes que cambiar nada.
