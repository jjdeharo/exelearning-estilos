# 1. Un ordenador con Windows 11: el recurso en el Explorador de archivos

- Estado: aceptada
- Fecha: 19-12-2026

## Contexto

Juan José de Haro pidió un estilo que represente un ordenador con Windows, siguiendo los ejemplos de Consola y Android. Lo demás lo propuso el agente.

## Decisión

- **Windows 11**, la versión actual, como Android usa el diseño actual de Material: colores de Fluent en claro y oscuro, según el sistema.
- **La pantalla del navegador es la pantalla del ordenador.** No se dibuja un monitor alrededor: quitaría sitio a la página sin aportar nada. En un móvil (menos de 50 × 34 rem) la ventana es la pantalla.
- **El recurso se abre en el Explorador de archivos**, porque cada pieza de eXeLearning tiene allí su equivalente: el índice es el panel de navegación, con carpetas y documentos; la posición de la página, la ruta; anterior y siguiente, las flechas; el buscador, el del Explorador, y el contador, la barra de estado.
- **Botones Anterior y Siguiente al final de la página**, además de las flechas: son los de eXeLearning, con rótulo, donde se necesitan al acabar de leer.
- **Todo lo que se pulsa funciona**, con datos reales o con un uso propio del recurso, y nada sale del navegador: ventana (mover, maximizar, minimizar, cerrar), escritorio, menú Inicio con lo que falta por ver, bloqueo, reinicio del recorrido, calendario, conexión, tamaño de letra y la batería como progreso de lectura, igual que en Android.
- **Letra Selawik**, de Microsoft, con las medidas de Segoe UI y licencia libre (SIL OFL 1.1). Va la primera, delante de Segoe UI. Se usan los WOFF2 originales, porque la licencia reserva el nombre.
- **Fondo propio**: una colina al sol, y la misma de noche con el tema oscuro. Recuerda al de Windows XP sin copiar la fotografía. El fondo de Windows 11 tiene derechos.
- **En el editor, siempre los colores claros**, porque eXeLearning pone cada iDevice sobre blanco y el texto claro no se lee; al imprimir, papel blanco.
- **«Editar en eXeLearning»**, en la barra de tareas con el icono de eXeLearning, solo en el ejemplo publicado.
- **Clases de caja**: `win-ok`, `win-info`, `win-warn`, `win-error` (las barras de información de Windows) y `win-highlight`.

## Alternativas descartadas

- **Windows XP o 95**: más nostálgicos, pero el encargo es un ordenador con Windows, y el alumnado reconoce el actual.
- **Segoe UI como primera letra**: en el portátil de las pruebas hay una copia con un solo peso, y los títulos salían sin seminegrita.
- **Paneles translúcidos**: el texto de la página se veía a través y estorbaba la lectura. Solo la barra de tareas deja pasar algo del fondo.
- **Un botón de tema claro u oscuro**: los otros estilos siguen al sistema.

## Validación

- `scripts/comprobar-navegador.cjs` en Chromium, Firefox y WebKit: todo lo anterior, las actividades, MathJax, y 412, 360 y 320 px, móvil apaisado y tableta sin desplazamiento horizontal.
- axe-core, en claro y en oscuro: sin problemas del estilo.
- El `.elpx` se abre en el editor de eXeLearning 4.0.6, instala el estilo, se edita y la vista previa funciona entera; también con el sistema en tema oscuro.
- Impresión a PDF con el tema oscuro: papel blanco y sin interfaz.

## Riesgos conocidos

- El ejemplo se construyó con eXeLearning 4.0.6 (`v4.0.6`). Con la rama principal del 18-12-2026 (`9b78c91c8`, jsdom 31.0.1, bun 1.4.2) la exportación por línea de órdenes se interrumpe con `tryImplForWrapper(target)._dispatch is not a function`; pasa también con el ejemplo de Android, así que no depende del estilo.
- axe-core avisa en «Ordena los pasos» (`role="option"` sin su lista, que pone `scrambled-list.js`) y, en pantallas estrechas, en las opciones del test que son solo una fórmula. Es HTML de eXeLearning y no se toca.
- «Editar en eXeLearning» puede dar, en la primera visita, «Ocurrió un error inesperado al procesar el archivo». Es un fallo ocasional de eXeLearning en línea, ya comunicado ([incidencia 2882](https://github.com/exelearning/exelearning/issues/2882)): el proyecto llega antes de que el editor tenga listos sus menús. En las pruebas del 19-12-2026, con el navegador siempre recién abierto, le pasó a este ejemplo en 6 de 11 aperturas y a los de Android y Consola en ninguna; no se ha comprobado por qué le afecta más. Volver a abrir el enlace suele bastar.
