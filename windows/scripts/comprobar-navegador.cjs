// SPDX-License-Identifier: AGPL-3.0-or-later
// Recorre el ejemplo publicado en un navegador y comprueba el estilo Windows y las actividades.
//   NODE_PATH=$(npm root -g) node windows/scripts/comprobar-navegador.cjs [url] [navegador]
// Con CAPTURA=theme/screenshot.png,screenshot.png,captura.png guarda además la miniatura
// del estilo (1200 × 700).
const assert = require('node:assert/strict');
const playwright = require('playwright');

const base = process.argv[2] || 'http://localhost:1315/';
const motor = playwright[process.argv[3] || 'chromium'];
const PAGINAS = 13;

// Respuestas correctas del test: verdadero/falso con «1» o «0»; en las de elegir, el orden de la opción.
const TEST = [['1'], [0], [0], [0], ['0'], [0], [1], [0], [0, 2], ['1']];

(async () => {
    const navegador = await motor.launch();
    const contexto = await navegador.newContext({ viewport: { width: 1366, height: 768 }, locale: 'es-ES' });
    const pagina = await contexto.newPage();
    const errores = [];
    pagina.on('pageerror', error => errores.push(error.message));
    pagina.on('response', respuesta => {
        if (respuesta.status() >= 400 && respuesta.url().startsWith(base)) errores.push(`${respuesta.status()} ${respuesta.url()}`);
    });
    const lista = () => pagina.waitForFunction(() => document.body.classList.contains('win-lista')
        && [...document.querySelectorAll('.idevice_node[data-idevice-component-type="json"]')].every(nodo => nodo.classList.contains('loaded')));
    const abrir = async url => { await pagina.goto(url); await lista(); };
    const pulsar = async selector => {
        const antes = pagina.url();
        await pagina.locator(selector).click();
        await pagina.waitForURL(url => url.href !== antes);
        await lista();
    };
    const enBody = clase => pagina.evaluate(una => document.body.classList.contains(una), clase);
    const visible = selector => pagina.locator(selector).isVisible();
    const enfocado = selector => pagina.evaluate(uno => document.activeElement.matches(uno), selector);
    try {
        // La ventana del Explorador sobre el escritorio.
        await abrir(new URL('index.html', base).href);
        const urls = await pagina.locator('#siteNav a').evaluateAll(enlaces => enlaces.map(enlace => enlace.href));
        assert.equal(urls.length, PAGINAS, 'Todas las páginas en el índice');
        for (const pieza of ['.win-titulo', '.win-panel #siteNav', '.win-busqueda', '.win-barra', '.win-tarea-explorador']) assert.equal(await visible(pieza), true, `Se ve ${pieza}`);
        assert.equal(await pagina.locator('.win-pestana .package-title').innerText(), 'Ecuaciones de segundo grado');
        assert.match(await pagina.locator('.win-hora').innerText(), /^\d\d:\d\d$/);
        assert.match(await pagina.locator('.win-estado .page-counter').innerText(), /1\s*\/\s*13/);
        assert.equal(await pagina.locator('a.win-atras').count(), 0, 'Nada antes de la primera página');
        assert.equal(await pagina.evaluate(() => document.documentElement.scrollHeight <= innerHeight), true, 'Solo se desplaza la página, dentro de la ventana');
        assert.equal(await pagina.evaluate(() => document.fonts.check('600 16px Selawik')), true, 'La letra del estilo, cargada');

        // Todo el recurso con la flecha de siguiente, y vuelta atrás.
        const visitadas = [pagina.url()];
        while (await pagina.locator('a.win-adelante').count() && visitadas.length < 20) {
            await pulsar('a.win-adelante');
            visitadas.push(pagina.url());
            // MathJax de eXeLearning: al terminar no queda LaTeX a la vista.
            await pagina.waitForFunction(() => !/\\\(|\\\[/.test(document.querySelector('main.page').innerText), null, { timeout: 15000 })
                .catch(() => { throw new Error(`LaTeX sin dibujar en ${pagina.url()}`); });
        }
        assert.deepEqual(visitadas, urls, 'La flecha de siguiente recorre todas las páginas en orden');
        // La batería es el progreso, y el menú Inicio dice que no falta nada.
        assert.match(await pagina.locator('.win-ver-ajustes').getAttribute('aria-label'), /13 de 13/);
        assert.equal(await pagina.locator('.win-bateria .win-rayo').count(), 1, 'Batería llena al verlo todo');
        assert.equal(await pagina.locator('.win-todo-visto').count(), 1, 'Nada por ver');
        await pulsar('a.win-atras');
        assert.equal(pagina.url(), urls.at(-2), 'La flecha de anterior vuelve atrás');
        await pulsar('.nav-buttons a.nav-button-right');
        assert.equal(pagina.url(), urls.at(-1), '«Siguiente» al final de la página');

        // La ruta y «subir» siguen el árbol del índice.
        await abrir(urls.find(url => url.endsWith('la-formula-general.html')));
        assert.deepEqual((await pagina.locator('.win-ruta li').allInnerTexts()).map(uno => uno.trim()), ['', 'Ecuaciones completas', 'La fórmula general']);
        await pulsar('a.win-subir');
        assert.match(pagina.url(), /ecuaciones-completas\.html$/, 'Subir lleva a la carpeta');
        await pulsar('a.win-subir');
        assert.equal(pagina.url(), urls[0], 'Y de ahí, al principio');

        // La búsqueda.
        await abrir(urls[3]);
        await pagina.locator('#exe-client-search-text').fill('discriminante');
        await pagina.locator('#exe-client-search-text').press('Enter');
        assert.ok(await pagina.locator('#exe-client-search-results-list li').count() > 0, 'La búsqueda encuentra resultados');
        await pagina.locator('#exe-client-search-reset').click();

        // Minimizar, abrir desde la barra, cerrar y mostrar el escritorio.
        await pagina.locator('.win-control').nth(0).click();
        await pagina.locator('.win-ventana').waitFor({ state: 'hidden' });
        assert.equal(await enfocado('.win-tarea-explorador'), true, 'El foco va a la barra de tareas');
        assert.equal(await pagina.locator('.win-acceso').evaluateAll(enlaces => enlaces.every(enlace => !enlace.inert)), true, 'Todos los accesos, a mano');
        await pagina.locator('.win-tarea-explorador').click();
        await pagina.locator('.win-ventana').waitFor({ state: 'visible' });
        await pagina.locator('.win-control-cerrar').click();
        await pagina.locator('.win-ventana').waitFor({ state: 'hidden' });
        assert.equal(await enBody('win-cerrada'), true);
        await pagina.locator('.win-ver-escritorio').click();
        await pagina.locator('.win-ventana').waitFor({ state: 'visible' });
        await pagina.locator('.win-ver-escritorio').click();
        await pagina.locator('.win-ventana').waitFor({ state: 'hidden' });
        await pulsar('.win-acceso:nth-child(5)');
        assert.match(pagina.url(), /ejercicios-resueltos\.html$/, 'Un acceso del escritorio abre su página');
        assert.equal(await visible('.win-ventana'), true, 'Y con la ventana abierta');

        // Mover la ventana: se recuerda y no se sale del escritorio.
        const asa = async () => { const caja = await pagina.locator('.win-titulo').boundingBox(); return { x: caja.x + caja.width / 2, y: caja.y + 12 }; };
        const arrastrar = async (x, y) => {
            const desde = await asa();
            await pagina.mouse.move(desde.x, desde.y);
            await pagina.mouse.down();
            await pagina.mouse.move(desde.x + x, desde.y + y, { steps: 5 });
            await pagina.mouse.up();
            await pagina.waitForTimeout(350);
            return pagina.locator('.win-ventana').boundingBox();
        };
        const antes = await pagina.locator('.win-ventana').boundingBox();
        const despues = await arrastrar(60, 40);
        assert.deepEqual([Math.round(despues.x - antes.x), Math.round(despues.y - antes.y)], [60, 40], 'La ventana se mueve con el ratón');
        await abrir(urls[2]);
        await pagina.waitForTimeout(350);
        assert.equal(Math.round((await pagina.locator('.win-ventana').boundingBox()).x), Math.round(despues.x), 'La posición se recuerda');
        const lejos = await arrastrar(-400, 900);
        assert.ok(lejos.y < 768 - 48 && lejos.x + lejos.width > 100, 'Siempre queda un trozo a mano');
        await arrastrar(400, -900);

        // Maximizar, con el botón o con doble clic en la barra de título.
        await pagina.locator('.win-control').nth(1).click();
        await pagina.waitForTimeout(400);
        const grande = await pagina.locator('.win-ventana').boundingBox();
        assert.deepEqual([grande.x, grande.y, grande.width], [0, 0, 1366], 'Maximizada, llena la pantalla');
        assert.equal(await pagina.locator('.win-acceso').evaluateAll(enlaces => enlaces.every(enlace => enlace.inert)), true, 'Lo tapado no se alcanza con el teclado');
        await abrir(urls[1]);
        assert.equal(await pagina.evaluate(() => document.documentElement.classList.contains('win-maximizada')), true, 'Se recuerda');
        await pagina.locator('.win-pestana').dblclick();
        assert.equal(await pagina.evaluate(() => document.documentElement.classList.contains('win-maximizada')), false, 'Doble clic la restaura');

        // Menú Inicio: se abre, Escape devuelve el foco y pulsar fuera lo cierra.
        await pagina.locator('.win-tarea-inicio').click();
        await pagina.locator('.win-inicio.win-abierto').waitFor({ state: 'visible' });
        assert.equal(await enfocado('.win-anclados a'), true, 'El foco entra en el menú');
        await pagina.keyboard.press('Escape');
        await pagina.locator('.win-inicio').waitFor({ state: 'hidden' });
        assert.equal(await enfocado('.win-tarea-inicio'), true, 'El foco vuelve al botón');
        await pagina.locator('.win-tarea-inicio').click();
        await pagina.locator('.win-contenido').click({ position: { x: 5, y: 5 } });
        await pagina.locator('.win-inicio').waitFor({ state: 'hidden' });

        // Bloquear y entrar.
        await pagina.locator('.win-tarea-inicio').click();
        await pagina.locator('.win-inicio-pie > button').click();
        await pagina.locator('.win-energia button').nth(0).click();
        await pagina.locator('.win-bloqueo').waitFor({ state: 'visible' });
        assert.match(await pagina.locator('.win-bloqueo-hora').innerText(), /^\d\d:\d\d$/);
        assert.equal(await pagina.locator('.win-ventana').evaluate(nodo => nodo.inert), true, 'Bloqueada, no se puede usar');
        await pagina.waitForTimeout(400);
        await pagina.keyboard.press('Enter');
        await pagina.locator('.win-bloqueo').waitFor({ state: 'hidden' });
        assert.equal(await pagina.locator('.win-ventana').evaluate(nodo => nodo.inert), false);

        // Reiniciar: al principio, con una sola página vista.
        await pagina.locator('.win-tarea-inicio').click();
        await pagina.locator('.win-inicio-pie > button').click();
        await pagina.locator('.win-energia button').nth(1).click();
        await pagina.waitForURL(urls[0]);
        await lista();
        assert.match(await pagina.locator('.win-ver-ajustes').getAttribute('aria-label'), /1 de 13/, 'Reiniciar borra lo visto');
        assert.equal(await pagina.locator('.win-pendientes li').count(), 4, 'El menú Inicio propone lo que falta');

        // Tamaño de letra: se cambia, se recuerda y se vuelve al normal.
        await pagina.locator('.win-ver-ajustes').click();
        await pagina.locator('#win-letra').press('ArrowRight');
        assert.equal(await pagina.locator('.win-normal').innerText(), '115 %');
        await abrir(urls[2]);
        assert.equal(await pagina.locator('.win-contenido').evaluate(nodo => nodo.style.getPropertyValue('--win-escala')), '1.15', 'El tamaño se recuerda');
        await pagina.locator('.win-ver-ajustes').click();
        await pagina.locator('.win-normal').click();
        assert.equal(await pagina.locator('.win-contenido').evaluate(nodo => nodo.style.getPropertyValue('--win-escala')), '1');

        // El calendario: hoy marcado, otros meses y siempre seis semanas.
        await pagina.locator('.win-reloj').click();
        assert.equal(await pagina.locator('.win-dia-hoy').innerText(), String(new Date().getDate()));
        const mes = await pagina.locator('.win-mes-nombre').innerText();
        await pagina.locator('.win-mes button').nth(1).click();
        assert.notEqual(await pagina.locator('.win-mes-nombre').innerText(), mes, 'Cambia de mes');
        assert.equal(await pagina.locator('.win-dias tbody tr').count(), 6);
        await pagina.keyboard.press('Escape');

        // El wifi refleja la conexión del dispositivo.
        await contexto.setOffline(true);
        await pagina.waitForFunction(() => document.querySelector('.win-red').classList.contains('win-sin-red'));
        await contexto.setOffline(false);
        await pagina.waitForFunction(() => !document.querySelector('.win-red').classList.contains('win-sin-red'));

        // «Ver solución» despliega la resolución y cambia de rótulo.
        await abrir(urls.find(url => url.endsWith('ejercicios-resueltos.html')));
        const boton = pagina.locator('.feedbacktooglebutton').first();
        assert.equal(await boton.inputValue(), 'Ver solución');
        await boton.click();
        await pagina.locator('.feedback.js-feedback').first().waitFor({ state: 'visible' });
        assert.equal(await boton.inputValue(), 'Ocultar solución');

        // Ordenar los pasos.
        await abrir(urls.find(url => url.endsWith('ordena-los-pasos.html')));
        const total = await pagina.locator('.exe-sortableList-options > li').count();
        const correctas = await pagina.locator('.scrambled-list').evaluate(nodo => JSON.parse(nodo.dataset.ideviceJsonData).options
            .map(opcion => { const caja = document.createElement('div'); caja.innerHTML = opcion; return caja.textContent.trim().slice(0, 18); }));
        for (let i = 0; i < total; i++) {
            for (let intentos = 0; intentos < total; intentos++) {
                const textos = await pagina.locator('.exe-sortableList-options > li').evaluateAll(elementos => elementos.map(elemento => {
                    const copia = elemento.cloneNode(true);
                    copia.querySelectorAll('mjx-container').forEach(formula => formula.remove());
                    return copia.textContent.trim();
                }));
                const indice = textos.findIndex(texto => correctas[i].startsWith(texto.slice(0, 10)));
                if (indice === i || indice < 0) break;
                await pagina.locator('.exe-sortableList-options > li').nth(indice).locator('a.up').click();
            }
        }
        await pagina.locator('input[class*="exe-sortableList-check-"]').click();
        assert.match(await pagina.locator('[id$="-feedback"]').innerText(), /Correcto/i, 'Ordenar los pasos se puede completar');

        // El test, con todas las respuestas correctas.
        await abrir(urls.find(url => url.endsWith('test.html')));
        const preguntas = pagina.locator('.FormView_question');
        assert.equal(await preguntas.count(), TEST.length);
        for (const [indice, respuesta] of TEST.entries()) {
            const pregunta = preguntas.nth(indice);
            if (await pregunta.getAttribute('activity-type') === 'true-false') {
                await pregunta.locator(`input[value="${respuesta[0]}"]`).check();
            } else {
                for (const opcion of respuesta) await pregunta.locator('input[type=radio], input[type=checkbox]').nth(opcion).check();
            }
        }
        await pagina.locator('[id^="form-button-check-"]').click();
        await pagina.locator('[id^="form-result-test-"]').filter({ hasText: /pasado la prueba/ }).waitFor();
        assert.match(await pagina.locator('[id^="form-score-"]').innerText(), /10\/10/, 'El test reconoce todas las respuestas');

        // Miniatura del estilo: una pantalla de 1440 × 840 dibujada a 1200 × 700.
        if (process.env.CAPTURA) {
            const captura = await navegador.newPage({ viewport: { width: 1440, height: 840 }, deviceScaleFactor: 1200 / 1440, locale: 'es-ES' });
            await captura.goto(urls.find(url => url.endsWith('la-formula-general.html')));
            await captura.waitForFunction(() => document.body.classList.contains('win-lista'));
            await captura.waitForTimeout(2500);
            await captura.evaluate(() => document.fonts.ready);
            for (const ruta of process.env.CAPTURA.split(',')) await captura.screenshot({ path: ruta });
            await captura.close();
        }

        // Móvil: la ventana es la pantalla, y nada más ancho que ella.
        for (const ancho of [412, 360, 320]) {
            await pagina.setViewportSize({ width: ancho, height: 800 });
            for (const url of urls) {
                await abrir(url);
                await pagina.waitForTimeout(300);
                assert.equal(await pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `Cabe en ${ancho} px: ${url}`);
            }
            assert.equal(await visible('.win-titulo'), false, `Sin marco de ventana a ${ancho} px`);
            assert.equal(await visible('.win-escritorio'), false);
            await pagina.locator('.win-ver-panel').click();
            await pagina.locator('.win-panel #siteNav a.active').waitFor({ state: 'visible' });
            await pagina.keyboard.press('Escape');
            await pagina.locator('.win-panel').waitFor({ state: 'hidden' });
            assert.equal(await enfocado('.win-ver-panel'), true);
            await pagina.locator('.win-ver-busqueda').click();
            assert.equal(await enfocado('#exe-client-search-text'), true, 'La lupa abre el buscador');
            await pagina.keyboard.press('Escape');
            for (const panel of [['.win-tarea-inicio', '.win-inicio'], ['.win-ver-ajustes', '.win-ajustes'], ['.win-reloj', '.win-calendario']]) {
                await pagina.locator(panel[0]).click();
                await pagina.waitForTimeout(350);
                const caja = await pagina.locator(panel[1]).boundingBox();
                assert.ok(caja.x >= 0 && caja.y >= 0 && caja.x + caja.width <= ancho, `${panel[1]} cabe a ${ancho} px`);
                await pagina.keyboard.press('Escape');
            }
        }
        // Un móvil en horizontal y una tableta en vertical.
        for (const medida of [{ width: 800, height: 360 }, { width: 820, height: 1180 }]) {
            await pagina.setViewportSize(medida);
            await abrir(urls[6]);
            assert.equal(await pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `Cabe a ${medida.width} × ${medida.height}`);
        }
        assert.equal(await visible('.win-titulo'), true, 'En la tableta, con ventana');
        assert.deepEqual(errores, [], errores.join('\n'));
        console.log(`CORRECTO (${process.argv[3] || 'chromium'}): ${urls.length} páginas, ventana, ruta, índice, búsqueda, escritorio, Inicio, bloqueo, reinicio, letra, calendario, batería, wifi, soluciones, ordenar, test, MathJax y móvil de 412, 360 y 320 px.`);
    } finally {
        await navegador.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
