# 9. El fondo de la terminal también en el editor

- Estado: aceptada
- Fecha: 19-12-2026

## Contexto

El editor de eXeLearning pone cada iDevice sobre blanco. El texto claro de Consola casi no se leía al componer un recurso.

## Decisión

- Al ver un iDevice en el editor (`mode="export"`), queda el fondo de la terminal, como en el recurso publicado.
- Al editarlo (`mode="edition"`) no se toca nada: son los formularios del editor, con sus colores, y se leen bien.
- La flecha de plegar la caja, en el editor, toma el color del texto de la terminal.

Alternativa descartada: usar en el editor una paleta clara, como Android y Windows. Consola no tiene tema claro, y el recurso se vería distinto mientras se prepara.

## Validación

En el editor de eXeLearning 4.0.6: texto, fórmulas, «Ordena los pasos» y el test, al verlos y al editarlos.
