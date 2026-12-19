# 1. Un móvil Android con Material Design 3, que se puede girar

- Estado: aceptada
- Fecha: 14-10-2026

## Contexto

Juan José de Haro pidió un segundo estilo, con el mismo ejemplo que Consola, que represente un móvil Android y se pueda poner en vertical y en horizontal.

## Decisión

- **Aspecto de Android actual**: Material Design 3, con un esquema de color propio a partir del verde de Android (#3ddc84), en claro y oscuro según el sistema, y la letra Roboto (paquete `fonts-roboto` de Debian, Apache 2.0), reducida a WOFF2 (unos 20 KB por variante: normal, media y cursiva).
- **Estructura de una aplicación**: barra superior pequeña (menú, nombre del recurso en dos líneas como mucho, búsqueda), cajón de navegación modal con el índice, tarjetas para las cajas (rellenas para las actividades) y barra de navegación inferior con cuatro destinos: Anterior, Inicio, Índice y Siguiente, con «Siguiente» resaltado porque es el paso habitual.
- **Dos formas de verse**: con al menos 50 × 38 rem, el móvil se dibuja sobre el escritorio (proporción 9:19,5, barra de estado con la hora, cámara, botones laterales y barra de gestos) y la página se desplaza dentro de su pantalla; por debajo, la página es la pantalla del móvil y las barras se quedan fijas al desplazarse.
- **Girar**: el icono de giro de Android, en la esquina de la barra de gestos (al principio fue un botón verde fuera del móvil; Juan José de Haro pidió el de los propios móviles). El cuerpo gira 90° y, al terminar, la pantalla se recoloca; sin animación si el sistema pide reducir el movimiento. En horizontal, el móvil ocupa unas tres cuartas partes del ancho de la ventana, con un máximo de 76 rem, y crece mientras gira (versión 1.1.0, 19-12-2026). Es un término medio: a todo el ancho, Juan José de Haro lo vio demasiado grande en un ordenador; con el mismo tamaño que en vertical, pidió agrandarlo porque quedaba casi vacío alrededor y, además, en ventanas bajas la hora se montaba sobre el raíl. El margen es de 1,5 rem. A petición suya, un botón junto al de girar lo amplía hasta llenar la ventana y lo devuelve a su tamaño; solo en horizontal, porque en vertical ya ocupa todo el alto. La orientación se recuerda en el navegador.
- **Horizontal**: la barra de navegación pasa a ser un raíl a la izquierda, como indica Material para pantallas apaisadas; también en un móvil de verdad puesto en horizontal. Con la barra abajo, la página se quedaba en menos de la mitad de la altura.
- **Iconos**: los de las cajas son los de eXeLearning (Material Symbols, `mi-…`), en el verde del estilo. Los de la interfaz se dibujan con trazos sencillos en `style.js`, sin copiar ningún juego de iconos.
- **Clases de caja**: `md-ok`, `md-info`, `md-warn`, `md-error` (contenedores de Material) y `md-highlight` (tarjeta enmarcada).

- **Botones y barra de estado que funcionan** (pedido por Juan José de Haro, «solo si se te ocurre algo con sentido»):
  - **Encendido**, de color como en los Pixel para que se vea: apaga la pantalla y deja la hora, la fecha y el progreso, como la pantalla siempre activa de Android; mientras, el resto de la pantalla es inerte.
  - **Volumen**: agranda y reduce la letra de la página (escalas de Android: 85 % a 200 %), con un panel como el del volumen. Se planteó usar el lector en voz alta y el tamaño de letra de la barra de accesibilidad de eXeLearning, pero esa opción muestra su barra en la página y Juan José de Haro no la quería; el tamaño de letra es cosa del estilo, que decide la tipografía, y se hace con `zoom` sobre la página, sin activar opciones del proyecto.
  - **Batería**: el progreso de lectura, con las páginas vistas que se recuerdan en el dispositivo (clave por la carpeta del recurso); al 100 %, el rayo. Sustituye a la batería real del dispositivo, que solo daban Chrome y Edge.
  - **Wifi y cobertura**: `navigator.onLine` y sus eventos, y `navigator.connection.effectiveType` si existe.
  Nada de eso sale del navegador.

- **En el editor y en papel, los colores claros** (versión 1.0.1, 19-12-2026): eXeLearning pone cada iDevice sobre blanco, y con el sistema en tema oscuro el texto no se leía. El esquema oscuro se limita a la pantalla y a las páginas que no son el editor (`:root:not(:has(#workarea, #tinymce))`). Los botones con los que el editor mueve las cajas conservan su aspecto. Comprobado en el editor de eXeLearning 4.0.6.

## Alternativas descartadas

- **Botón flotante «Siguiente» además de la barra**: duplicaba un destino.
- **Botones del sistema (◁ ○ ▢) como navegación**: confunden en un móvil de verdad, que ya tiene los suyos.
- **Cambiar el tamaño del marco sin girarlo**: no parecía un giro.

## Validación

`scripts/comprobar-navegador.cjs` en Chromium, Firefox y WebKit: marco y barra de estado, recorrido con Siguiente, Anterior e Inicio, cajón (menú, botón Índice, Escape, velo y foco), búsqueda, giro y memoria de la orientación, soluciones, ordenar, test con 10/10, MathJax sin LaTeX a la vista, y móvil de 412, 360 y 320 px y apaisado sin desplazamiento horizontal. axe-core: sin problemas del estilo.

## Riesgos conocidos

- axe-core marca como sin etiqueta, solo en pantallas estrechas, las opciones del test que son únicamente una fórmula. La etiqueta existe y MathJax le añade MathML; pasa igual en Consola. Viene de la combinación del cuestionario de eXeLearning con MathJax y no se ha tocado.
