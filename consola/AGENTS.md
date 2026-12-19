# Consola: instrucciones para agentes

Vale para cualquier asistente (Claude Code, Codex, Antigravity u otro). Lo enlaza el `AGENTS.md` de la raíz del repositorio.

- `theme/` es la fuente del estilo (nombre interno `consola`); la raíz es el ejemplo exportado y descomprimido.
- No modificar eXeLearning para arreglar el estilo. Si el fallo es de eXeLearning, se comprueba, se anota en `docs/adr/` y se prepara el aviso para sus autores.
- Paleta Tango y nada más; el rojo para texto es `--cli-rojo-texto`, porque el de Tango no llega a 4,5:1 sobre el fondo. Letra DejaVu Sans Mono (`theme/fonts/`), también en el editor (`body#tinymce`).
- `style.js` añade `html.cli-js` en el `<head>` y monta la ventana en `body.exe-web-site` después de los manejadores `ready` de eXeLearning. Mueve nodos (índice, cabecera, buscador, botones de navegación, contador, pie); no clona ni reescribe iDevices.
- La terminal del final de cada página (`construirTerminal` en `style.js`) admite `ls`, `cd` (también `cd -`), `grep`, `plot`, `table`, `calc`, `factor`, `echo`, `nano`, `cat`, `rm`, `date`, `clear`, `help` y `man` (y `ORDEN --help`), con mensajes y ayuda de cada orden en los cinco idiomas (`MENSAJES`, `usos`); la prueba del navegador comprueba que no falte ninguno. `>>` guarda la respuesta en un archivo de `localStorage` (`guardarRespuesta`, que desvía `piezas.salida`); la pantalla es siempre `piezas.pantalla` (ADR 10). `nano` (`piezas.nano`) es una fila de la ventana entre la página y la barra; mientras está abierto no hay prompt y lo tecleado fuera de un campo va al editor (ADR 11). `plot`, `table` y `calc` usan un intérprete de expresiones propio (`compilar`), sin `eval`. El tabulador solo completa con la línea escrita: vacía, deja pasar el foco. Las flechas ↑↓ recorren el historial, guardado en `sessionStorage`. Con el foco fuera de un campo, lo tecleado va al prompt (`escribirEnTerminal`).
- Sin JavaScript, en el editor o al imprimir, el contenido se lee como una página normal.
- Todo tiene que ser 100 % eXeLearning: nada de copias, suposiciones ni parches (ADR 4 y 5). El ejemplo es el común (`ejemplos/`), con lo propio del estilo en `scripts/estilo.py`; lo construye `herramientas/construir_ejemplo.py consola …` con el editor de eXeLearning. Fórmulas con «Añadir MathJax»; iconos `mi-…` de eXeLearning. Después, `python3 herramientas/empaquetar.py consola`.
- Validar con `herramientas/comprobar.py consola`, `scripts/comprobar-navegador.cjs` en chromium, firefox y webkit, y `herramientas/accesibilidad.cjs` (ver README). Las cuentas del ejemplo se comprueban antes de cambiarlas.
- Licencias: estilo y scripts AGPL-3.0-or-later (línea SPDX al inicio de cada archivo de código); ejemplo CC BY-SA 4.0; DejaVu, licencia de Bitstream Vera; iconos de eXeLearning.
- Cada decisión, en `docs/adr/`, en castellano.
- En el editor, los iDevices conservan el fondo oscuro (ADR 9). Al cambiar colores o botones, mirar también el editor.
