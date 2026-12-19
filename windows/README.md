# Windows, estilo de eXeLearning

Estilo de [eXeLearning](https://exelearning.net/) 4.0.5 o posterior que presenta el recurso como un **ordenador con Windows 11**: cada página se abre en una ventana del Explorador de archivos, sobre el escritorio y con la barra de tareas. En un móvil, la ventana ocupa toda la pantalla.

El ejemplo es el mismo que el de [Consola](../consola/) y [Android](../android/): **«Ecuaciones de segundo grado»**, 13 páginas con ejemplos y ejercicios resueltos, una actividad de ordenar pasos y un test, con las fórmulas en LaTeX.

![Estilo Windows de eXeLearning](captura.png)

[Ejemplo publicado](https://jjdeharo.github.io/exelearning-estilos/windows/) · [Descargar el estilo](https://jjdeharo.github.io/exelearning-estilos/windows/descargas/windows.zip) · [Descargar el ejemplo](https://jjdeharo.github.io/exelearning-estilos/windows/descargas/ecuaciones-segundo-grado.elpx) · [Abrir el ejemplo en eXeLearning en línea](https://static.exelearning.dev/?url=https://jjdeharo.github.io/exelearning-estilos/windows/descargas/ecuaciones-segundo-grado.elpx)

## Cómo usarlo

**Lo más sencillo: partir del ejemplo.** En el ejemplo publicado, el icono de eXeLearning de la barra de tareas lo abre en eXeLearning en línea. También se puede descargar: el archivo `ecuaciones-segundo-grado.elpx` lleva el estilo dentro. Al abrirlo en eXeLearning, el programa ofrece instalarlo. Después se sustituye el contenido del ejemplo por el propio, o se aplica el estilo, ya instalado, a otro proyecto.

**Instalar solo el estilo.** Se descarga `windows.zip` y, en eXeLearning, se importa desde el panel de estilos, en la pestaña de estilos importados.

## Cómo es

- **La ventana del Explorador**: el índice en el panel de la izquierda, con carpetas y documentos; arriba, las flechas de anterior, siguiente y subir, la ruta de la página y el buscador de eXeLearning; abajo, el número de página. Al terminar la página están también los botones Anterior y Siguiente.
- **Sus botones funcionan**: se mueve por la barra de título, se maximiza (también con doble clic), se minimiza y se cierra. La posición y el tamaño se recuerdan.
- **El escritorio**, con accesos directos a las páginas principales y un fondo propio: una colina de día o de noche, según el tema del sistema.
- **La barra de tareas**:
  - **Inicio**: las páginas principales, las que faltan por ver y el botón de apagado, con *Bloquear* (la pantalla con la hora, la fecha y el progreso) y *Reiniciar* (vuelve al principio y borra las páginas vistas).
  - **Explorador**: abre y minimiza la ventana.
  - **Ajustes rápidos**: el tamaño de la letra, la conexión a internet y la **batería, que es el progreso de lectura**: se carga con las páginas vistas, que se recuerdan en el dispositivo.
  - **Reloj**: la hora y la fecha reales, y el calendario al pulsarlo.
  - La esquina de la derecha muestra el escritorio.
- **Cajas** como las tarjetas de Configuración, con su botón de plegar. Las actividades llevan la cabecera sombreada.
- **En el móvil**, la página ocupa la pantalla, con las flechas arriba y la barra de tareas abajo; el índice se abre con el primer botón.
- **Tema claro u oscuro**, el que tenga el sistema.
- **Sin JavaScript o al imprimir**, el contenido se lee como una página normal, en papel blanco.

### Clases para las cajas

Se escriben en el campo «Clase CSS» de las propiedades de la caja:

| Clase | Efecto |
|---|---|
| `win-ok` | verde, como un aviso de que todo va bien |
| `win-info` | azul, para información |
| `win-warn` | amarillo, para advertencias |
| `win-error` | rojo, para errores |
| `win-highlight` | enmarcada con el color de acento |

### Fórmulas

En LaTeX, con `\( … \)` dentro del texto y `\[ … \]` en línea aparte, y «Añadir MathJax» activado en las propiedades del proyecto: las dibuja el MathJax de eXeLearning.

## Organización de esta carpeta

| Ruta | Qué es |
|---|---|
| `theme/` | El estilo: `config.xml`, `style.css`, `style.js`, la miniatura, la tipografía (`fonts/`) y los fondos (`img/`). Los iconos de las cajas son los de eXeLearning |
| `content.xml`, `index.html`, `html/`, `libs/`, `idevices/`, `content/`, `search_index.js` | El ejemplo, guardado por el editor de eXeLearning y exportado por su orden de línea |
| `edit-in-exelearning.js` | «Editar en eXeLearning» del ejemplo publicado; no forma parte del estilo |
| `scripts/estilo.py` | Lo propio de este estilo en el ejemplo común: presentación, cómo moverse, clases y créditos |
| `scripts/fondos.py` | Dibuja los fondos de escritorio |
| `scripts/comprobar-navegador.cjs` | Recorre el ejemplo en el navegador y prueba la ventana, la barra de tareas, las actividades y el móvil |
| `docs/adr/` | Registro de decisiones del estilo |

El contenido del ejemplo y las herramientas de construcción son comunes a los estilos: están en `ejemplos/` y `herramientas/`, en la raíz del repositorio.

## Construir y comprobar

Desde la raíz del repositorio:

```sh
NODE_PATH=$(npm root -g) python3 herramientas/construir_ejemplo.py windows /ruta/a/exelearning
python3 herramientas/empaquetar.py windows
python3 herramientas/comprobar.py windows
python3 -m http.server 8080
NODE_PATH=$(npm root -g) node windows/scripts/comprobar-navegador.cjs http://localhost:8080/windows/ chromium   # también firefox y webkit
NODE_PATH=$(npm root -g) node herramientas/accesibilidad.cjs http://localhost:8080/windows/   # con TEMA=dark, en oscuro
```

## Créditos y licencias

- **Estilo** (`theme/style.css`, `theme/style.js`, `theme/config.xml`, `theme/img/`): [GNU AGPL v3 o posterior](../LICENSE), la misma licencia que eXeLearning. Juan José de Haro.
- **Recurso de ejemplo** «Ecuaciones de segundo grado»: [CC BY-SA 4.0](../LICENSE-CONTENIDOS). Juan José de Haro.
- **Selawik**, de Microsoft ([repositorio](https://github.com/microsoft/Selawik), versión 1.01), con las medidas de Segoe UI: [SIL Open Font License 1.1](theme/fonts/LICENSE.txt).
- **Fondos e iconos de la interfaz**: dibujos propios.
- **Iconos de las cajas** y **fórmulas**: los de eXeLearning (Material Symbols de Google y MathJax).
- Windows es una marca de Microsoft. Este estilo solo imita su aspecto; no es un producto de Microsoft.

Estilo y ejemplo hechos con Claude Code (Anthropic) en diciembre de 2026, con la dirección y la revisión de su autor: [nivel 4 del MIAE, cocreación](https://jjdeharo.github.io/miae/?nivel=4).
