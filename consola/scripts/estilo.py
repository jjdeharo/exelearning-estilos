# SPDX-License-Identifier: CC-BY-SA-4.0
"""Lo propio del estilo Consola en el ejemplo común (ejemplos/ecuaciones_segundo_grado.py)."""

NOMBRE = "Consola"
FECHA = "octubre de 2026"

PRESENTACION = r"""<p>Es también el ejemplo del estilo <strong>Consola</strong> para eXeLearning, que presenta el recurso como una terminal de Linux: cada página es un archivo, el índice es la salida de la orden <code>tree</code> y la barra verde de abajo es la de <code>tmux</code>.</p>"""

COMO_MOVERSE = r"""
<ul>
<li>El índice de la izquierda muestra las páginas como las carpetas y los archivos de la orden <code>tree</code>. En el móvil se abre con el botón «Índice» de la barra inferior.</li>
<li>La barra verde lleva a la página anterior y a la siguiente.</li>
<li>Los botones «Ver solución» de los ejercicios muestran la resolución completa.</li>
<li>Al final de cada página hay un prompt en el que se pueden escribir órdenes, como en una terminal: <code>ls</code> lista las páginas, <code>cd</code> abre una, <code>grep</code> busca una palabra, <code>plot</code> dibuja la gráfica de una función, <code>table</code> escribe su tabla de valores, <code>calc</code> hace una cuenta, <code>factor</code> descompone un número en factores primos, <code>date</code> dice la fecha, <code>clear</code> borra la terminal y <code>help</code> explica todo esto. <code>cd -</code> vuelve a la página en la que estabas antes. Cada orden explica cómo se usa con <code>--help</code>, por ejemplo <code>plot --help</code>. Basta con empezar a escribir: lo tecleado va al prompt.</li>
<li>También se pueden tomar notas: <code>echo repasar el discriminante &gt;&gt; notas.txt</code> las apunta, <code>nano notas.txt</code> abre un editor para escribirlas o corregirlas sin dejar de ver la página, <code>cat notas.txt</code> las muestra y permite descargarlas, y <code>rm notas.txt</code> las borra. Se guardan solo en este navegador.</li>
<li>Las flechas ↑ y ↓ recuperan las órdenes anteriores y el tabulador completa los nombres.</li>
</ul>"""

# Detrás de la parábola de «Qué es una ecuación de segundo grado»: la terminal también la dibuja.
PISTA_GRAFICA = r"""<p>La terminal del final de la página también dibuja gráficas: escribe <code>plot [-2:4] x^2-2x-3</code> y pulsa Intro. Con <code>calc</code> se comprueban las soluciones: <code>calc 3^2-2*3-3</code> da 0. <code>table [-2:4] x^2-2x-3</code> escribe la tabla de valores, para dibujarla a mano.</p>"""

# Clases de caja del estilo para cada uso del ejemplo.
CLASES = {"ok": "cli-ok", "info": "cli-info", "aviso": "cli-warn", "error": "cli-fail", "destacado": "cli-marco"}

CREDITOS = r"""<li>Estilo: licencia <a href="https://www.gnu.org/licenses/agpl-3.0.html" target="_blank" rel="noopener">GNU AGPL v3 o posterior</a>, la misma que eXeLearning.</li>
<li>Tipografía <a href="https://dejavu-fonts.github.io/" target="_blank" rel="noopener">DejaVu Sans Mono</a>, del proyecto DejaVu: licencia de Bitstream Vera, con los cambios de DejaVu en dominio público.</li>
<li>Colores: la paleta del <a href="https://en.wikipedia.org/wiki/Tango_Desktop_Project" target="_blank" rel="noopener">proyecto Tango</a>, la de GNOME Terminal.</li>"""
