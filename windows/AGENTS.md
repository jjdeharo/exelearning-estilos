# Windows: instrucciones para agentes

Vale para cualquier asistente. Lo enlaza el `AGENTS.md` de la raíz del repositorio.

- `theme/` es la fuente del estilo (nombre interno `windows`); la raíz de la carpeta es el ejemplo exportado.
- Todo tiene que ser 100 % eXeLearning: nada de copias, suposiciones ni parches. El ejemplo es el común (`ejemplos/`), con lo propio del estilo en `scripts/estilo.py`; lo construye `herramientas/construir_ejemplo.py windows …`.
- Windows 11 con los colores de Fluent, como variables `--win-*` en `:root`. La versión oscura, solo en pantalla y fuera del editor (`:root:not(:has(#workarea, #tinymce))`): el editor de eXeLearning siempre es claro y, con los colores oscuros, el texto no se lee.
- Letra Selawik (`theme/fonts/`), la primera de la lista: hay equipos con una «Segoe UI» de un solo peso. Los WOFF2 son los de Microsoft sin tocar: su licencia reserva el nombre y no deja modificarlos con él.
- Los fondos de escritorio los dibuja `scripts/fondos.py`; se cambia el script, no el SVG.
- `style.js` añade `html.win-js` (y `html.win-maximizada` si se eligió) en el `<head>` y monta la ventana, la barra de tareas, el escritorio y la pantalla de bloqueo en `body.exe-web-site`. Mueve nodos de eXeLearning; no clona ni reescribe iDevices.
- El escritorio y el marco de la ventana solo existen con `min-width: 50rem` y `min-height: 34rem`; el mismo corte está en `style.js` (`enOrdenador`). Por debajo, la página se desplaza entera, con las flechas arriba y la barra de tareas abajo.
- Todo lo que se pulsa hace algo: no se añaden controles de adorno.
- Se guarda en `localStorage`, siempre dentro de `try`: ventana maximizada, posición, letra y páginas vistas (`exe-estilo-windows-…`).
- Validar con `herramientas/comprobar.py windows`, `scripts/comprobar-navegador.cjs` en chromium, firefox y webkit, y `herramientas/accesibilidad.cjs` con `TEMA=light` y `TEMA=dark`. Y abrir el `.elpx` en el editor, también con el sistema en tema oscuro.
- Licencias: estilo AGPL-3.0-or-later (SPDX en cada archivo de código); ejemplo CC BY-SA 4.0; Selawik, SIL OFL 1.1.
