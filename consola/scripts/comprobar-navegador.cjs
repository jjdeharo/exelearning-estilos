// SPDX-License-Identifier: AGPL-3.0-or-later
// Recorre el ejemplo publicado en un navegador y comprueba el estilo y las actividades.
// Usa el Playwright instalado de forma global o el de eXeLearning:
//   NODE_PATH=$(npm root -g) node scripts/comprobar-navegador.cjs [url] [navegador]
// Con CAPTURA=theme/screenshot.png,screenshot.png,captura.png guarda además
// la miniatura del estilo (1200 × 700).
const assert = require('node:assert/strict');
const playwright = require('playwright');

const base = process.argv[2] || 'http://localhost:1315/';
const motor = playwright[process.argv[3] || 'chromium'];
const PAGINAS = 13;

// Respuestas correctas del test: verdadero/falso con «1» o «0»; en las de elegir, el orden de la opción.
const TEST = [['1'], [0], [0], [0], ['0'], [0], [1], [0], [0, 2], ['1']];

(async () => {
    const navegador = await motor.launch();
    const contexto = await navegador.newContext({ viewport: { width: 1280, height: 800 } });
    const pagina = await contexto.newPage();
    const errores = [];
    pagina.on('pageerror', error => errores.push(error.message));
    pagina.on('response', respuesta => {
        if (respuesta.status() >= 400 && respuesta.url().startsWith(base)) {
            errores.push(`${respuesta.status()} ${respuesta.url()}`);
        }
    });
    const lista = () => pagina.waitForFunction(() => document.body.classList.contains('cli-lista')
        && [...document.querySelectorAll('.idevice_node[data-idevice-component-type="json"]')].every(nodo => nodo.classList.contains('loaded')));
    const abrir = async url => { await pagina.goto(url); await lista(); };
    const pulsar = async selector => {
        const antes = pagina.url();
        await pagina.locator(selector).click();
        await pagina.waitForURL(url => url.href !== antes);
        await lista();
    };
    try {
        // La ventana: título, árbol, prompt y barra de estado.
        await abrir(new URL('index.html', base).href);
        const urls = await pagina.locator('#siteNav a').evaluateAll(enlaces => enlaces.map(enlace => enlace.href));
        assert.equal(urls.length, PAGINAS, 'Todas las páginas en el árbol');
        assert.equal(await pagina.locator('.cli-titulo .package-title').innerText(), 'Ecuaciones de segundo grado');
        const ramas = await pagina.locator('#siteNav .cli-rama').allTextContents();
        assert.equal(ramas[0], '├── ', 'Rama de la primera página');
        assert.equal(ramas.at(-1), '└── ', 'Rama de la última');
        assert.equal(ramas[3], '│   ├── ', 'Rama de una subpágina');
        assert.equal(await pagina.locator('.page-header .cli-prompt').innerText(), 'aula@exe:~/ecuaciones-de-segundo-grado$ cat inicio.md');
        assert.equal(await pagina.locator('.cli-anterior').getAttribute('aria-disabled'), 'true', 'Nada antes de la primera página');
        assert.match(await pagina.locator('.cli-barra .page-counter').innerText(), /1\s*\/\s*13/);

        // Todo el recurso con «Siguiente», y vuelta atrás con «Anterior».
        const visitadas = [pagina.url()];
        while (await pagina.locator('a.cli-siguiente').count() && visitadas.length < 20) {
            await pulsar('a.cli-siguiente');
            visitadas.push(pagina.url());
            // MathJax de eXeLearning: al terminar no queda LaTeX a la vista.
            await pagina.waitForFunction(() => !/\\\(|\\\[/.test(document.querySelector('main.page').innerText), null, { timeout: 15000 })
                .catch(() => { throw new Error(`LaTeX sin dibujar en ${pagina.url()}`); });
        }
        assert.deepEqual(visitadas, urls, '«Siguiente» recorre todas las páginas en orden');
        assert.equal(await pagina.locator('.cli-siguiente').getAttribute('aria-disabled'), 'true', 'Nada después de la última');
        await pulsar('a.cli-anterior');
        assert.equal(pagina.url(), urls.at(-2), '«Anterior» vuelve atrás');

        // La ruta del prompt sigue el árbol.
        await abrir(urls[3]);
        assert.equal(await pagina.locator('.page-header .cli-prompt').innerText(), 'aula@exe:~/ecuaciones-de-segundo-grado/ecuaciones-incompletas$ cat sin-termino-en-x.md', 'Una página sin subpáginas es un archivo de la carpeta de su madre');
        assert.equal(await pagina.locator('.box.cli-fail .box-title').evaluate(titulo => getComputedStyle(titulo, '::before').content), '"[FAILED] "', 'Etiqueta de systemd');

        // La terminal: help, ls, errores, tabulador, cd y grep.
        await abrir(urls.find(url => url.endsWith('ecuaciones-completas.html')));
        assert.equal(await pagina.locator('.page-header .cli-prompt').innerText(), 'aula@exe:~/ecuaciones-de-segundo-grado/ecuaciones-completas$ cat README.md', 'Una página con subpáginas es una carpeta');
        const campo = pagina.locator('.cli-campo');
        const orden = async texto => { await campo.fill(texto); await campo.press('Enter'); };
        await orden('help');
        assert.match(await pagina.locator('.cli-salida').innerText(), /grep PALABRA/);
        await orden('ls');
        assert.deepEqual(await pagina.locator('.cli-ls a').allTextContents(), ['README.md', 'la-formula-general.md', 'el-discriminante.md']);
        await orden('vim');
        assert.match(await pagina.locator('.cli-error').last().innerText(), /vim: orden no encontrada/);
        await orden('cd nada');
        assert.match(await pagina.locator('.cli-error').last().innerText(), /No existe el archivo o el directorio/);
        await campo.fill('cd el-d');
        await campo.press('Tab');
        assert.equal(await campo.inputValue(), 'cd el-discriminante.md', 'El tabulador completa la página');
        await campo.fill('');
        await campo.press('Tab');
        assert.equal(await pagina.evaluate(() => document.activeElement.classList.contains('cli-campo')), false, 'Con la línea vacía, el tabulador pasa al siguiente control');
        // plot, calc, la ayuda de cada orden, el historial y clear.
        await orden('plot [-2:4] x^2-2x-3');
        assert.match(await pagina.locator('.cli-grafica').last().innerText(), /\*/, 'plot dibuja la curva');
        assert.equal(await pagina.locator('.cli-grafica .cli-corte').count(), 2, 'plot marca los dos cortes');
        assert.equal(await pagina.locator('.cli-comentario').last().innerText(), '# corta el eje X en x = -1 y x = 3');
        await orden('plot [-3:3] x^3-2x');
        assert.equal(await pagina.locator('.cli-comentario').last().innerText(), '# corta el eje X en x ≈ -1.414, x = 0 y x ≈ 1.414');
        await orden('calc 3^2-2*3-3');
        assert.equal(await pagina.locator('.cli-salida-linea').last().innerText(), '0');
        await orden('calc 2*(1+0.5)^2');
        assert.equal(await pagina.locator('.cli-salida-linea').last().innerText(), '4.5');
        await orden('calc sqrt(-4)');
        assert.match(await pagina.locator('.cli-error').last().innerText(), /no es un número real/);
        await orden('calc 2 $ 3');
        assert.match(await pagina.locator('.cli-error').last().innerText(), /no se entiende «\$»/);
        await orden('plot --help');
        assert.match(await pagina.locator('.cli-salida').innerText(), /Uso: plot \[INTERVALO\] FUNCIÓN/);
        await orden('help calc');
        assert.match(await pagina.locator('.cli-salida').innerText(), /Uso: calc EXPRESIÓN/);
        // Varias funciones, la tabla de valores y los factores.
        const ultima = clase => pagina.locator(clase).last().innerText();
        await orden('plot [-3:4] x^2, 2x+3');
        assert.equal(await ultima('.cli-comentario'), '# se cortan en (-1, 1) y (3, 9)');
        assert.equal(await pagina.locator('.cli-grafica').last().locator('.cli-corte').count(), 2, 'plot marca las dos intersecciones');
        assert.match(await pagina.locator('.cli-grafica').last().locator('.cli-curva-2').first().innerText(), /@/, 'La segunda curva tiene su carácter');
        await orden('plot [-3:3] x^2; x^2-1');
        assert.equal(await ultima('.cli-comentario'), '# no se cortan entre x = -3 y x = 3');
        await orden('plot [-3:3] (x+1)^2, x^2+2x+1');
        assert.equal(await ultima('.cli-comentario'), '# son iguales entre x = -3 y x = 3');
        await orden('plot [-3:3] x, -x, 2');
        assert.equal(await ultima('.cli-comentario'), '# -x y 2: se cortan en (-2, 2)');
        await orden('plot 0,5x');
        assert.equal(await ultima('.cli-comentario'), '# corta el eje X en x = 0', 'La coma entre cifras es decimal');
        await orden('plot x^2,2x+3');
        assert.match(await ultima('.cli-comentario'), /«2,2» se ha leído como un decimal/);
        await orden('plot x,x+1,x+2,x+3,x+4');
        assert.match(await ultima('.cli-error'), /como mucho, cuatro funciones/);
        const tabla = () => pagina.locator('.cli-tabla').last().locator('tr')
            .evaluateAll(filas => filas.map(fila => [...fila.cells].map(celda => celda.textContent).join(' ')));
        await orden('table [-3:3] x^2-2x-3');
        assert.deepEqual(await tabla(), ['x y', '-3 12', '-2 5', '-1 0', '0 -3', '1 -4', '2 -3', '3 0']);
        await orden('table [0:1:0.5] sqrt(x), 1/x');
        assert.deepEqual(await tabla(), ['x sqrt(x) 1/x', '0 0 no existe', '0.5 ≈ 0.707 2', '1 1 1']);
        await orden('table x');
        assert.equal((await tabla()).length, 12, 'Sin intervalo, de -5 a 5');
        for (const mala of ['table [0:5:0] x', 'table [0:5:-1] x', 'table [0:500:1] x']) {
            await orden(mala);
            assert.match(await ultima('.cli-error'), /el paso es un número mayor que cero/, mala);
        }
        await orden('table [3:1] x');
        assert.match(await ultima('.cli-error'), /^table: el intervalo/);
        await orden('factor 60 97 1 9007199254740991');
        assert.deepEqual((await pagina.locator('.cli-salida-linea').allInnerTexts()).slice(-4),
            ['60: 2 2 3 5', '97: 97', '1:', '9007199254740991: 6361 69431 20394401']);
        await orden('factor -4');
        assert.match(await ultima('.cli-error'), /«-4» no es un entero positivo/);

        // Las notas: echo, date, cat, rm, ls y lo que no se puede guardar.
        await orden('date');
        assert.match(await ultima('.cli-salida-linea'), /^(dom|lun|mar|mié|jue|vie|sáb) \d{1,2} [a-z]{3} 20\d\d \d\d:\d\d:\d\d( \S+)?$/);
        await orden('cat notas.txt');
        assert.equal(await ultima('.cli-error'), 'cat: notas.txt: No existe el archivo o el directorio');
        await orden('echo "repasar el discriminante" >> notas.txt');
        assert.equal(await ultima('.cli-comentario'), '# guardado en notas.txt; para verlo: cat notas.txt');
        await orden("echo l'examen: x > 3 y $& %s >> notas.txt");
        await orden('calc 2*5^2-50 >> notas.txt');
        await orden('table [0:1] x^2, 10x >> notas.txt');
        await orden('calc 2 $ 3 >> notas.txt');
        assert.match(await ultima('.cli-error'), /no se entiende «\$»/, 'Un error se ve y no se guarda');
        await orden('calc >> notas.txt');
        const notas = () => pagina.evaluate(() => JSON.parse(localStorage.getItem('cli-archivos:ecuaciones-de-segundo-grado')) || {});
        assert.deepEqual(await notas(), { 'notas.txt': "repasar el discriminante\nl'examen: x > 3 y $& %s\n0\n  x   x^2  10x\n"
            + Array.from({ length: 11 }, (_, i) => [i / 10, i * i / 100, i]).map(([x, y, z]) =>
                [String(x).padStart(3), String(y).padStart(4), String(z).padStart(3)].join('  ')).join('\n') + '\n' },
        'Las notas guardan lo que responden las órdenes');
        await orden('echo otra > notas.txt');
        assert.match(await ultima('.cli-error'), /notas\.txt: ya existe/, '«>» no borra lo apuntado');
        await orden('echo hola >>');
        assert.match(await ultima('.cli-error'), /falta el nombre del archivo/);
        await orden('echo hola >> ../notas.txt');
        assert.match(await ultima('.cli-error'), /el nombre solo puede llevar/);
        await orden('echo hola >> el-discriminante.md');
        assert.match(await ultima('.cli-error'), /es una página del recurso/);
        await orden('grep raiz >> notas.txt');
        assert.match(await ultima('.cli-error'), /no se puede guardar en un archivo/);
        await orden('echo x > 3');
        assert.equal(await ultima('.cli-salida-linea'), 'x > 3', 'Una desigualdad no crea un archivo');
        await orden('echo a -> b');
        assert.equal(await ultima('.cli-salida-linea'), 'a -> b', 'Una flecha tampoco');
        await orden('ls');
        assert.equal(await ultima('.cli-ls-propio'), 'notas.txt');
        await campo.fill('cat no');
        await campo.press('Tab');
        assert.equal(await campo.inputValue(), 'cat notas.txt', 'El tabulador completa el archivo');
        await campo.press('Enter');
        const [descarga] = await Promise.all([pagina.waitForEvent('download'), pagina.locator('.cli-volver').last().click()]);
        assert.equal(descarga.suggestedFilename(), 'notas.txt');
        assert.equal(require('node:fs').readFileSync(await descarga.path(), 'utf8'), (await notas())['notas.txt'], 'La descarga es lo apuntado');
        await pagina.reload();
        await lista();
        await orden('cat notas.txt');
        assert.match(await pagina.locator('.cli-salida').innerText(), /repasar el discriminante/, 'Las notas siguen al recargar');
        await orden('rm notas.txt');
        assert.deepEqual(await notas(), {});

        // nano: escribir, guardar, salir, recuperar lo que no se guardó y no pisar lo de otra pestaña.
        const nano = pagina.locator('.cli-nano');
        const hoja = pagina.locator('.cli-nano-texto');
        const aviso = () => pagina.locator('.cli-nano-mensaje').innerText();
        const vista = () => pagina.evaluate(() => document.activeElement.className);
        await orden('nano');
        assert.equal(await pagina.locator('.cli-nano-nombre').innerText(), 'notas.txt', 'Sin nombre, nano abre notas.txt');
        assert.equal(await aviso(), '[ Archivo nuevo ]');
        assert.equal(await campo.isVisible(), false, 'Con nano abierto no hay prompt');
        const [cajaPagina, cajaNano] = [await pagina.locator('main.page').boundingBox(), await nano.boundingBox()];
        assert.ok(cajaPagina.height > 250 && Math.abs(cajaPagina.y + cajaPagina.height - cajaNano.y) < 2, 'La página se ve encima de nano');
        assert.equal(await vista(), 'cli-nano-texto', 'Se puede escribir al abrirlo');
        await pagina.keyboard.type('primera\nsegunda');
        assert.equal(await pagina.locator('.cli-nano-estado').innerText(), 'Modificado');
        await pagina.keyboard.press('Control+o');
        assert.equal(await aviso(), '[ Guardado en notas.txt ]');
        assert.equal(await pagina.locator('.cli-nano-estado').innerText(), '');
        assert.deepEqual(await notas(), { 'notas.txt': 'primera\nsegunda\n' });
        // Con el foco en la página, lo tecleado va al editor.
        await pagina.locator('.page-title').click();
        await pagina.keyboard.type('!');
        assert.equal(await hoja.inputValue(), 'primera\nsegunda!');
        // Ctrl+X corta si hay algo seleccionado; si no, sale y pregunta.
        await pagina.keyboard.press('Shift+ArrowLeft');
        await pagina.keyboard.press('Control+x');
        assert.equal(await nano.count(), 1, 'Con texto seleccionado, Ctrl+X no sale');
        await hoja.fill('primera\ncorregida');
        await pagina.keyboard.press('Control+x');
        assert.equal(await aviso(), '¿Guardar los cambios?');
        await pagina.keyboard.press('Escape');
        assert.equal(await nano.count(), 1, 'Escape cancela la pregunta');
        assert.equal(await vista(), 'cli-nano-texto');
        await pagina.keyboard.press('Control+x');
        await pagina.keyboard.press('s');
        assert.equal(await nano.count(), 0, 'Se guarda y se cierra');
        assert.equal(await vista(), 'cli-campo', 'El foco vuelve al prompt');
        assert.deepEqual(await notas(), { 'notas.txt': 'primera\ncorregida\n' });
        await orden('echo tercera >> notas.txt');
        await orden('nano notas.txt');
        assert.equal(await hoja.inputValue(), 'primera\ncorregida\ntercera');
        await hoja.fill('descartado');
        await pagina.locator('.cli-nano-tecla', { hasText: 'Salir' }).click();
        await pagina.locator('.cli-nano-tecla', { hasText: 'No' }).click();
        assert.deepEqual(await notas(), { 'notas.txt': 'primera\ncorregida\ntercera\n' }, '«No» deja el archivo como estaba');
        // Al pasar de página sigue abierto, con el mismo texto y el cursor en su sitio, sin quitar el foco a la página.
        const alLeer = pagina.url();
        await orden('nano notas.txt');
        await hoja.fill('sin guardr');
        await pagina.keyboard.press('ArrowLeft');
        await pulsar('a.cli-siguiente');
        assert.equal(await hoja.inputValue(), 'sin guardr', 'nano sigue abierto al pasar de página');
        assert.equal(await pagina.locator('.cli-nano-estado').innerText(), 'Modificado');
        assert.equal(await aviso(), '', 'No pregunta por el borrador');
        assert.equal(await campo.isVisible(), false);
        assert.equal(await pagina.evaluate(() => document.activeElement === document.body), true, 'El foco no va a nano al cargar');
        assert.equal(await pagina.evaluate(() => document.querySelector('main.page').scrollTop + scrollY), 0, 'La página nueva se ve desde el principio');
        await pagina.keyboard.type('a');
        assert.equal(await hoja.inputValue(), 'sin guardar', 'Se sigue escribiendo donde estaba el cursor');
        assert.deepEqual(await notas(), { 'notas.txt': 'primera\ncorregida\ntercera\n', 'notas.txt.save': 'sin guardr\n' });
        // Con «atrás», vale lo último escrito; si se cerró en la otra página, sigue cerrado.
        await pagina.goBack();
        await lista();
        assert.equal(pagina.url(), alLeer);
        await pagina.waitForFunction(() => document.querySelector('.cli-nano-texto')?.value === 'sin guardar');
        await pagina.reload();
        await lista();
        assert.equal(await hoja.inputValue(), 'sin guardar', 'Sigue abierto al recargar');
        await pulsar('a.cli-siguiente');
        await pagina.keyboard.press('Control+x');
        assert.equal(await aviso(), '¿Guardar los cambios?', 'Los atajos valen sin pulsar antes en el editor');
        await pagina.keyboard.press('n');
        assert.equal(await nano.count(), 0);
        await pagina.goBack();
        await lista();
        await pagina.waitForFunction(() => !document.querySelector('.cli-nano'));
        assert.equal(await campo.isVisible(), true, 'Vuelve el prompt');
        assert.deepEqual(await notas(), { 'notas.txt': 'primera\ncorregida\ntercera\n' });
        // Sin cambios, al pasar de página se ve lo que haya ahora en el archivo.
        await orden('nano notas.txt');
        await pagina.evaluate(() => localStorage.setItem('cli-archivos:ecuaciones-de-segundo-grado', JSON.stringify({ 'notas.txt': 'de otra pestaña\n' })));
        await pulsar('a.cli-siguiente');
        assert.equal(await hoja.inputValue(), 'de otra pestaña');
        // Si se cierra la pestaña, queda en notas.txt.save y se ofrece al volver a abrir; la pregunta también sigue al pasar de página.
        await hoja.fill('sin guardar');
        await pagina.evaluate(() => {
            dispatchEvent(new PageTransitionEvent('pagehide'));
            sessionStorage.clear();
        });
        assert.deepEqual(await notas(), { 'notas.txt': 'de otra pestaña\n', 'notas.txt.save': 'sin guardar\n' });
        const otra = await contexto.newPage();
        await otra.goto(alLeer);
        await otra.waitForFunction(() => document.body.classList.contains('cli-lista'));
        assert.equal(await otra.locator('.cli-nano').count(), 0, 'En otra pestaña no se abre solo');
        await otra.locator('.cli-campo').fill('nano notas.txt');
        await otra.keyboard.press('Enter');
        assert.match(await otra.locator('.cli-nano-mensaje').innerText(), /quedaron cambios sin guardar/);
        await otra.reload();
        await otra.waitForFunction(() => document.body.classList.contains('cli-lista'));
        assert.match(await otra.locator('.cli-nano-mensaje').innerText(), /quedaron cambios sin guardar/);
        assert.equal(await otra.evaluate(() => document.activeElement === document.body), true, 'La pregunta espera sin llevarse el foco');
        await otra.close();
        await pagina.evaluate(() => { document.querySelector('.cli-nano-texto').value = 'de otra pestaña'; });
        await pagina.keyboard.press('Control+x');
        assert.equal(await nano.count(), 0);
        await pagina.evaluate(() => localStorage.setItem('cli-archivos:ecuaciones-de-segundo-grado', JSON.stringify({ 'notas.txt': 'de otra pestaña\n', 'notas.txt.save': 'sin guardar\n' })));
        await orden('nano notas.txt');
        assert.match(await aviso(), /quedaron cambios sin guardar/);
        await pagina.keyboard.press('s');
        assert.equal(await hoja.inputValue(), 'sin guardar');
        // Otra pestaña ha cambiado el archivo: se pregunta antes de pisarlo.
        await pagina.evaluate(() => localStorage.setItem('cli-archivos:ecuaciones-de-segundo-grado', JSON.stringify({ 'notas.txt': 'otra\n' })));
        await pagina.keyboard.press('Control+s');
        assert.match(await aviso(), /ha cambiado desde que lo abriste/);
        await pagina.keyboard.press('n');
        assert.deepEqual(await notas(), { 'notas.txt': 'otra\n' });
        await pagina.keyboard.press('Control+x');
        await pagina.keyboard.press('s');
        await pagina.keyboard.press('s');
        assert.equal(await nano.count(), 0);
        assert.deepEqual(await notas(), { 'notas.txt': 'sin guardar\n' });
        await orden('nano el-discriminante.md');
        assert.match(await ultima('.cli-error'), /^nano: el-discriminante.md: es una página/);
        await orden('nano a/b');
        assert.match(await ultima('.cli-error'), /^nano: a\/b: el nombre solo puede llevar/);
        await orden('rm notas.txt');
        await orden('rm el-discriminante.md');
        assert.match(await ultima('.cli-error'), /^rm: el-discriminante.md: es una página/);
        await orden('man');
        assert.match(await ultima('.cli-uso'), /man --help/);
        await orden('man vim');
        assert.equal(await ultima('.cli-error'), 'man: no hay ayuda sobre «vim». Escribe help para ver las órdenes.');
        // Todas las órdenes tienen su ayuda en los cinco idiomas.
        const ayudas = await pagina.evaluate(async () => {
            const codigo = await (await fetch(document.querySelector('script[src*="theme/style.js"]').src)).text();
            const mensajes = new Function(`${codigo.slice(codigo.indexOf('var MENSAJES'), codigo.indexOf('var idioma'))}; return { MENSAJES, ORDENES };`)();
            const huecos = [];
            for (const [idioma, textos] of Object.entries(mensajes.MENSAJES)) {
                for (const nombre of mensajes.ORDENES) {
                    if (!textos.usos[nombre]) huecos.push(`${idioma}: falta la ayuda de ${nombre}`);
                    if (!textos.ayuda.some(linea => linea.startsWith(`  ${nombre} `))) huecos.push(`${idioma}: ${nombre} no está en help`);
                }
                for (const [clave, texto] of Object.entries(mensajes.MENSAJES.es)) {
                    const cuenta = valor => typeof valor === 'string' ? valor.split('%s').length : 0;
                    if (!(clave in textos) || cuenta(texto) !== cuenta(textos[clave])) huecos.push(`${idioma}: ${clave}`);
                }
            }
            return huecos;
        });
        assert.deepEqual(ayudas, []);
        await orden('plot --help');
        await orden('man calc');
        assert.match(await pagina.locator('.cli-salida').innerText(), /Uso: calc EXPRESIÓN/);
        await campo.press('ArrowUp');
        assert.equal(await campo.inputValue(), 'man calc', '↑ recupera la orden anterior');
        await campo.press('ArrowUp');
        assert.equal(await campo.inputValue(), 'plot --help');
        await campo.press('ArrowDown');
        await campo.press('ArrowDown');
        assert.equal(await campo.inputValue(), '', '↓ vuelve a la línea vacía');
        // Con el foco fuera de los campos, lo que se escribe va al prompt.
        await campo.fill('');
        await pagina.locator('.page-title').click();
        await pagina.keyboard.type('ls');
        assert.equal(await campo.inputValue(), 'ls', 'Lo que se teclea fuera de un campo va al prompt');
        assert.equal(await pagina.evaluate(() => document.activeElement.classList.contains('cli-campo')), true, 'El foco pasa al prompt');
        await pagina.locator('#exe-client-search-text').fill('');
        await pagina.locator('#exe-client-search-text').pressSequentially('raiz');
        assert.equal(await pagina.locator('#exe-client-search-text').inputValue(), 'raiz', 'En el buscador se escribe en el buscador');
        assert.equal(await campo.inputValue(), 'ls', 'El buscador no manda nada al prompt');
        await pagina.locator('#exe-client-search-text').fill('');
        await orden('clear');
        assert.equal(await pagina.locator('.cli-salida').innerText(), '', 'clear borra la terminal');
        await orden('grep discriminante');
        assert.equal(await pagina.locator('main .page-content').isVisible(), false, 'grep muestra los resultados del buscador');
        assert.ok(await pagina.locator('#exe-client-search-results-list li').count() > 0);
        await pagina.locator('.cli-volver').click();
        assert.equal(await pagina.locator('main .page-content').isVisible(), true, '«Volver a la página» la vuelve a mostrar');
        await Promise.all([pagina.waitForURL(urls.find(url => url.endsWith('el-discriminante.html'))), orden('cd el-discriminante')]);
        await lista();
        // Como en bash: desde un archivo de ecuaciones-completas/, «..» es la carpeta del recurso.
        await Promise.all([pagina.waitForURL(urls.find(url => url.endsWith('test.html'))), orden('cd ../actividades/test')]);
        await lista();
        await Promise.all([pagina.waitForURL(urls[0]), orden('cd ..')]);
        await lista();
        await Promise.all([pagina.waitForURL(urls.find(url => url.endsWith('ecuaciones-completas.html'))), orden('cd ecuaciones-completas')]);
        await lista();
        await Promise.all([pagina.waitForURL(urls[0]), orden('cd')]);
        await lista();

        // «cd -» vuelve a la página de antes, también si se llegó con el índice o con «atrás»;
        // «cat» abre una página, como dice el prompt de la cabecera.
        const completas = urls.find(url => url.endsWith('ecuaciones-completas.html'));
        await Promise.all([pagina.waitForURL(completas), orden('cd -')]);
        await lista();
        await Promise.all([pagina.waitForURL(urls[0]), orden('cd -')]);
        await lista();
        await pulsar('a.cli-siguiente');
        await Promise.all([pagina.waitForURL(urls[0]), orden('cd -')]);
        await lista();
        await Promise.all([pagina.waitForURL(completas), orden('cat ecuaciones-completas/README.md')]);
        await lista();
        await pagina.goBack();
        await lista();
        await Promise.all([pagina.waitForURL(completas), orden('cd -')]);
        await lista();
        const nueva = await navegador.newPage();
        await nueva.goto(urls[0]);
        await nueva.locator('.cli-campo').fill('cd -');
        await nueva.locator('.cli-campo').press('Enter');
        assert.match(await nueva.locator('.cli-error').innerText(), /todavía no has estado en otra página/);
        await nueva.close();

        // «Ver solución» despliega la resolución y cambia de rótulo.
        await abrir(urls.find(url => url.endsWith('ejercicios-resueltos.html')));
        const boton = pagina.locator('.feedbacktooglebutton').first();
        assert.equal(await boton.inputValue(), 'Ver solución');
        assert.equal(await pagina.locator('.feedback.js-feedback').first().isVisible(), false);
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
                const textos = await pagina.locator('.exe-sortableList-options > li').allTextContents();
                const indice = textos.findIndex(texto => texto.trim().startsWith(correctas[i]));
                if (indice === i) break;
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
        assert.equal(await pagina.locator('.form-feedback-correct').count(), TEST.length, 'Diez aciertos marcados');

        // Miniatura del estilo: una pantalla de 1440 × 840 dibujada a 1200 × 700.
        if (process.env.CAPTURA) {
            const captura = await navegador.newPage({ viewport: { width: 1440, height: 840 }, deviceScaleFactor: 1200 / 1440 });
            await captura.goto(urls.find(url => url.endsWith('la-formula-general.html')));
            await captura.waitForFunction(() => document.body.classList.contains('cli-lista'));
            await captura.evaluate(() => document.fonts.ready);
            await captura.evaluate(() => document.querySelector('.exe-open-exelearning')?.remove());
            await captura.addStyleTag({ content: '.cli-cursor { animation: none !important; }' });
            for (const ruta of process.env.CAPTURA.split(',')) await captura.screenshot({ path: ruta });
            await captura.close();
        }

        // Tras cada respuesta, por larga que sea, la última línea queda a la vista.
        for (const [width, height] of [[1280, 800], [1100, 450], [390, 800], [320, 568]]) {
            await pagina.setViewportSize({ width, height });
            await abrir(urls.find(url => url.endsWith('el-discriminante.html')));
            for (const texto of ['ls', 'plot [-3:4] x^2, 2x+3', 'table x^2', 'help', 'calc 2+2', 'vim', 'echo --help']) {
                await orden(texto);
                const sobra = await pagina.evaluate(() => {
                    const barra = document.querySelector('.cli-barra').getBoundingClientRect();
                    return Math.min(innerHeight, barra.top) - document.querySelector('.cli-espera').getBoundingClientRect().bottom;
                });
                assert.ok(sobra >= 0, `Se ve el prompt tras «${texto}» a ${width} × ${height} (${sobra})`);
            }
        }

        // Móvil: el índice se abre sobre la página y nada es más ancho que la pantalla.
        for (const ancho of [390, 320]) {
            await pagina.setViewportSize({ width: ancho, height: 800 });
            for (const url of urls) {
                await abrir(url);
                assert.equal(await pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `Cabe en ${ancho} px: ${url}`);
            }
            await abrir(urls[3]);
            await orden('nano');
            assert.equal(await pagina.evaluate(() => {
                const barra = document.querySelector('.cli-barra').getBoundingClientRect();
                const nano = document.querySelector('.cli-nano').getBoundingClientRect();
                return nano.top >= 0 && nano.bottom <= barra.top + 1;
            }), true, `nano se abre a la vista a ${ancho} px`);
            await pagina.locator('.cli-nano-texto').fill('una línea bastante larga para que se parta en el móvil');
            await pulsar('a.cli-siguiente');
            assert.match(await pagina.locator('.cli-nano-texto').inputValue(), /^una línea/, `nano sigue abierto a ${ancho} px`);
            assert.equal(await pagina.evaluate(() => scrollY), 0, `La página nueva se ve desde el principio a ${ancho} px`);
            await pagina.locator('.cli-nano-tecla', { hasText: 'Salir' }).click();
            assert.equal(await pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `nano cabe en ${ancho} px`);
            await pagina.locator('.cli-nano-tecla', { hasText: 'No' }).click();
            for (const texto of ['help', 'echo --help', 'plot [-3:4] x^2, 2x+3', 'table [-3:3] x^2-2x-3, 2x+3, sqrt(x)', 'date']) await orden(texto);
            assert.equal(await pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `La terminal cabe en ${ancho} px`);
            assert.equal(await pagina.locator('.cli-arbol').isVisible(), false, `Índice cerrado a ${ancho} px`);
            await pagina.locator('.cli-indice').click();
            assert.equal(await pagina.locator('.cli-arbol').isVisible(), true, `«Índice» lo abre a ${ancho} px`);
            assert.equal(await pagina.locator('.cli-indice').getAttribute('aria-expanded'), 'true');
            await pagina.keyboard.press('Escape');
            assert.equal(await pagina.locator('.cli-arbol').isVisible(), false, 'Escape lo cierra');
            assert.equal(await pagina.evaluate(() => document.activeElement.classList.contains('cli-indice')), true, 'El foco vuelve al botón');
        }
        assert.deepEqual(errores, [], errores.join('\n'));
        console.log(`CORRECTO (${process.argv[3] || 'chromium'}): ${urls.length} páginas, árbol, prompt, barra de estado, terminal (plot, table, calc, factor, notas, nano, cd -, historial), soluciones, ordenar, test y móvil a 390 y 320 px.`);
    } finally {
        await navegador.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
