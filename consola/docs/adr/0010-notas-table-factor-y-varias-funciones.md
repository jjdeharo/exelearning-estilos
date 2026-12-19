# 10. Más órdenes: notas, cd -, date, man, table, factor y varias funciones en plot

- Estado: aceptada
- Fecha: 19-12-2026

## Contexto

Juanjo preguntó qué otras órdenes podía tener la terminal. De las propuestas aprobó siete: `cd -`, las notas (`echo`, `cat` y `rm`), `date`, que había quedado descartada en el ADR 8 y él pidió reconsiderar, `man`, `plot` con varias funciones, `table` y `factor`.

## Decisión

- **`cd -`** vuelve a la página en la que se estaba, se llegara a esta con la terminal, el índice o la barra. Las dos últimas páginas se guardan en `sessionStorage`; también se anotan al volver con «atrás» sin recarga (`pageshow`).
- **Notas.** `>>` apunta en un archivo lo que responde una orden (`CON_RESPUESTA`), no solo `echo`.
  - Se guardan en `localStorage`, en un archivo por nombre y comunes a todo el recurso. La clave es la carpeta del recurso (su título) y no su dirección, porque en Moodle la dirección cambia al actualizarlo y las notas se perderían. A cambio, dos recursos con el mismo título en el mismo sitio comparten las notas.
  - No salen del navegador. La ayuda dice que otra persona que use el mismo navegador puede leerlas, y `cat` ofrece descargarlas.
  - `>` crea un archivo, pero no sobrescribe uno que ya existe, como bash con `noclobber`: confundir `>` con `>>` borraría las notas.
  - Un error se ve en la pantalla y no se guarda, como en bash.
  - No se toman por redirecciones `x > 3`, una flecha (`->`, `=>`) ni lo que acaba en comillas: en una nota de clase son parte del texto.
  - Guardar y borrar lo confirman con una línea que empieza por «#»; Linux no diría nada, pero quien no lo conoce no sabría si ha funcionado.
  - `cat` con el nombre de una página la abre, porque es la orden que enseña el prompt de cada página.
- **`date`**: «sáb 19 dic 2026 12:30:00 CET», con los nombres en los cinco idiomas dentro del estilo, porque no todos los navegadores traen los del gallego y el euskera. Sirve sobre todo para fechar las notas; la barra solo dice la hora.
- **`man ORDEN`**: la misma ayuda que `help ORDEN`.
- **`plot` con varias funciones**, hasta cuatro, separadas por comas como en gnuplot o por punto y coma. Dice los puntos en los que se corta cada par, en lugar de los cortes con el eje X. Una coma entre dos cifras es la del decimal (`0,5x`): `x^2,2x+3` se lee como x elevado a 2,2, y se avisa. La segunda curva se dibuja con `@` y no con `#`, como hace gnuplot, porque `#` empieza los comentarios de debajo.
- **`table [x0:x1:paso] FUNCIÓN`**: no es una orden de Linux. La respuesta es una tabla HTML, para que un lector de pantalla diga cada valor con su columna; al guardarla en un archivo, texto alineado. Donde la función no tiene valor real dice «no existe».
- **`factor`**, como la de Linux, hasta el mayor entero exacto de JavaScript (9007199254740991).
- Los mensajes nuevos, en los cinco idiomas, hechos con IA y sin revisión profesional, como los demás.

## Alternativas descartadas

- **`solve`**, que resolviera la ecuación: haría el ejercicio por el alumno.
- **`cowsay`, `fortune` y parecidas**: distraen.
- **`espeak`** (leer la página en voz alta), **`shuf`** (sortear), **`sleep`** (cuenta atrás) y **`units`** (cambiar de unidades): se dejan para cuando se pidan. `espeak` tendría que usar solo voces instaladas en el equipo, porque algunas de las del navegador envían el texto a un servidor, y habría que ver cómo lee las fórmulas.
- **Formatos en `date`** (`date +%d`): aquí no aportan.

## Validación

`comprobar-navegador.cjs` en Chromium, Firefox y WebKit: todas las órdenes, sus errores, la descarga de las notas, que sigan al recargar, `cd -` desde la terminal, la barra y «atrás», la ayuda completa en los cinco idiomas y que la terminal quepa a 390 y 320 px. axe-core con las respuestas de las órdenes a la vista.
