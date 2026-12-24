---
"@robur-ds/vue": patch
---

Corrige `Button`, `Input` y `Select` en casos límite. No tienes que cambiar nada.

- `Button` conserva el foco al pasar a `loading`. Mientras carga sigue sin admitir
  clics ni enviar el formulario.
- `Button` con `type="submit"`: si activas `loading` en `@click`, el formulario se envía. Antes el
  navegador cancelaba el envío.
- Una palabra muy larga, sin espacios, parte en líneas en `Button` y en las etiquetas y mensajes de
  `Input` y `Select`. Antes se salía de la pantalla en un móvil.
- `Input` y `Select`: con `error=""` se vuelve a ver la ayuda.
- `Input` y `Select`: tu `aria-describedby` se suma al mensaje de ayuda o de error, no se pierde.
- `Input` y `Select` muestran un solo indicador de foco, no dos.
