# @robur-ds/vue

## 1.0.2

### Patch Changes

- [`1a10779`](https://github.com/diegosanigle/robur-ds-vue/commit/1a1077992b92c4527c90573b52008f408402f3f4) Thanks [@diegosanigle](https://github.com/diegosanigle)! - Corrige `Button`, `Input` y `Select` en casos límite. No tienes que cambiar nada.

  - `Button` conserva el foco al pasar a `loading`. Mientras carga sigue sin admitir
    clics ni enviar el formulario.
  - `Button` con `type="submit"`: si activas `loading` en `@click`, el formulario se envía. Antes el
    navegador cancelaba el envío.
  - Una palabra muy larga, sin espacios, parte en líneas en `Button` y en las etiquetas y mensajes de
    `Input` y `Select`. Antes se salía de la pantalla en un móvil.
  - `Input` y `Select`: con `error=""` se vuelve a ver la ayuda.
  - `Input` y `Select`: tu `aria-describedby` se suma al mensaje de ayuda o de error, no se pierde.
  - `Input` y `Select` muestran un solo indicador de foco, no dos.

## 1.0.1

### Patch Changes

- [`466b5a3`](https://github.com/diegosanigle/robur-ds-vue/commit/466b5a3d9b6ab7b1f37d20e371f09163cec722ef) Thanks [@diegosanigle](https://github.com/diegosanigle)! - El validador (y `validate_code` del MCP) propone el token más cercano a un color o una medida escritos a mano, con su clase. Si no hay ninguno parecido, pide proponer uno nuevo; nunca lo da por bueno. `get_tokens` no cambia; `mcp/data.json` añade el valor de cada token por tema y los pasos de la escala.

## 1.0.0

Primera versión publicada: 18 componentes, 5 patrones, los tokens en `tokens.css` y el MCP
(`robur-ds-mcp`). Desde aquí, cada cambio que afecte a quien consume el sistema queda anotado en
este registro.
