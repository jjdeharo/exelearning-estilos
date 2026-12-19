# 11. nano: un editor para las notas

- Estado: aceptada
- Fecha: 19-12-2026

## Contexto

Con `echo … >> notas.txt` (ADR 10) se puede apuntar una línea, pero no corregirla: para arreglar una errata había que borrar el archivo. Juanjo preguntó si se podía hacer un editor simple y aprobó esta propuesta.

## Decisión

- **`nano [ARCHIVO]`**, el editor más sencillo de los habituales en Linux, sobre los mismos archivos de `localStorage`. Sin nombre abre `notas.txt` (el de Linux abriría uno sin nombre, que habría que pedir al guardar).
- **Debajo de la página**, como una división de `tmux`: una fila propia de la ventana, entre la página y la barra, para tomar apuntes mientras se lee. En el móvil y en ventanas bajas no hay sitio para las dos cosas: queda al final de la página, y esta se desplaza hasta él.
- **Un `textarea` normal**: corrector, dictado, copiar y pegar, deshacer y lectores de pantalla funcionan como en cualquier campo. El tabulador pasa al siguiente control, para no atrapar el foco.
- **Atajos**: `Ctrl+O` y `Ctrl+S` guardan y `Ctrl+X` sale. `Ctrl+X` es también «cortar»: con texto seleccionado, corta. Los atajos de la última línea son botones.
- **Las preguntas, en la línea de mensajes**, sin diálogos del navegador; se contestan con la letra del idioma (S/N, B/E en euskera, Y/N en inglés) o con su botón.
- **Nada se pierde sin avisar**: pregunta al salir con cambios; al dejar la página o al ocultarla (un móvil puede cerrarla después), el texto queda en `ARCHIVO.save`, como hace nano cuando se cierra de golpe, y si se cerró la pestaña se ofrece al volver a abrir; si otra pestaña ha cambiado el archivo, pregunta antes de sustituirlo.
- **Sigue abierto al pasar de página** (desde la 1.4.0; Juanjo lo aprobó el 19-12-2026), para tomar apuntes de todo el recurso sin volver a abrirlo. El archivo, el texto, el cursor y el desplazamiento se anotan en `sessionStorage`, que es de cada pestaña: en otra no se abre solo, y al cerrarla se borra. En la página nueva no se lleva el foco ni mueve la página, porque se ha ido allí a leer, y en un móvil saldría el teclado; lo que se teclea y los atajos van al editor. Sin cambios pendientes, se relee el archivo, por si lo ha cambiado otra pestaña. Si había una pregunta abierta, se vuelve al texto; la del borrador se repite, sin el foco, y no se contesta con una letra suelta desde la página.
- **Con «atrás» vale lo último escrito**, o que se cerró, y no lo que había en aquella página. Se anota a cada cambio, porque Chrome enseña la página guardada antes de que la otra reciba `pagehide`, y el campo lleva `autocomplete="off"`, para que no reponga el texto de entonces.
- **Mientras está abierto no hay prompt**, como en una terminal. Lo que se teclea sin el foco en ningún campo va al editor. Al salir, en la ventana ancha la página no se mueve de donde se estaba leyendo.

## Alternativas descartadas

- **`vim`**: casi nadie sabría salir.
- **`Ctrl+W`** (buscar): cierra la pestaña y el navegador no deja cambiarlo.
- **Editar las páginas del recurso**: no son de quien lee.

## Validación

`comprobar-navegador.cjs` en Chromium, Firefox y WebKit: escribir, guardar, cortar, cancelar, salir guardando y sin guardar, seguir abierto al pasar de página, al recargar y con «atrás», recuperar el borrador tras cerrar la pestaña, el cambio desde otra pestaña, los nombres que no valen y que se abra a la vista a 390 y 320 px. axe-core, sin avisos en el editor, también con una pregunta abierta. Chrome con su caché de «atrás» activada (Playwright la desactiva), a mano. Falta probarlo con el teclado en pantalla de un móvil de verdad.
