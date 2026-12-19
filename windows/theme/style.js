/*!
 * Windows — estilo de eXeLearning
 * Presenta el recurso como un ordenador con Windows 11: el escritorio, una ventana del
 * Explorador de archivos con el índice en su panel, la ruta, las flechas y el buscador,
 * y la barra de tareas con el menú Inicio, los ajustes rápidos y el calendario.
 * En un móvil, la ventana ocupa toda la pantalla y la barra de tareas queda abajo.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Juan José de Haro (@jjdeharo), 2026.
 */
(function () {
    'use strict';

    var raiz = document.documentElement;
    // Antes del primer pintado, para que la página no aparezca un instante sin el escritorio.
    raiz.classList.add('win-js');

    // Lo que elige quien lee se recuerda en su dispositivo.
    var CLAVE_MAXIMIZADA = 'exe-estilo-windows-maximizada';
    var CLAVE_POSICION = 'exe-estilo-windows-posicion';
    var CLAVE_LETRA = 'exe-estilo-windows-letra';
    var CLAVE_VISTAS = 'exe-estilo-windows-vistas:';
    var ESCALAS = [0.85, 1, 1.15, 1.3, 1.5, 1.75, 2];
    if (guardado(CLAVE_MAXIMIZADA) === 'si') raiz.classList.add('win-maximizada');

    var TEXTOS = {
        es: { index: 'Índice', home: 'Inicio', previous: 'Anterior', next: 'Siguiente', search: 'Buscar', up: 'Subir a', path: 'Ruta de la página', closeIndex: 'Cerrar el índice', minimize: 'Minimizar', maximize: 'Maximizar', restore: 'Restaurar', close: 'Cerrar', openWindow: 'Abrir la ventana', desktop: 'Escritorio', showDesktop: 'Mostrar el escritorio', taskbar: 'Barra de tareas', start: 'Inicio', pinned: 'Anclado', pending: 'Te falta por ver', allSeen: 'Has visto todas las páginas.', power: 'Iniciar o apagar', lock: 'Bloquear', unlock: 'Pantalla bloqueada: pulsa para entrar', restart: 'Reiniciar', restartHint: 'Vuelve al principio y borra las páginas vistas', quick: 'Ajustes rápidos', online: 'Con conexión a internet', offline: 'Sin conexión a internet', textSize: 'Tamaño de letra', resetText: 'Volver al tamaño normal', seen: 'Has visto %1 de %2 páginas', calendar: 'Calendario', previousMonth: 'Mes anterior', nextMonth: 'Mes siguiente' },
        ca: { index: 'Índex', home: 'Inici', previous: 'Anterior', next: 'Següent', search: 'Cerca', up: 'Puja a', path: 'Camí de la pàgina', closeIndex: 'Tanca l\'índex', minimize: 'Minimitza', maximize: 'Maximitza', restore: 'Restaura', close: 'Tanca', openWindow: 'Obre la finestra', desktop: 'Escriptori', showDesktop: 'Mostra l\'escriptori', taskbar: 'Barra de tasques', start: 'Inici', pinned: 'Ancorat', pending: 'Et falta per veure', allSeen: 'Has vist totes les pàgines.', power: 'Engegada', lock: 'Bloca', unlock: 'Pantalla blocada: prem per entrar', restart: 'Reinicia', restartHint: 'Torna al principi i esborra les pàgines vistes', quick: 'Configuració ràpida', online: 'Amb connexió a internet', offline: 'Sense connexió a internet', textSize: 'Mida de la lletra', resetText: 'Torna a la mida normal', seen: 'Has vist %1 de %2 pàgines', calendar: 'Calendari', previousMonth: 'Mes anterior', nextMonth: 'Mes següent' },
        gl: { index: 'Índice', home: 'Inicio', previous: 'Anterior', next: 'Seguinte', search: 'Buscar', up: 'Subir a', path: 'Ruta da páxina', closeIndex: 'Pechar o índice', minimize: 'Minimizar', maximize: 'Maximizar', restore: 'Restaurar', close: 'Pechar', openWindow: 'Abrir a xanela', desktop: 'Escritorio', showDesktop: 'Mostrar o escritorio', taskbar: 'Barra de tarefas', start: 'Inicio', pinned: 'Ancorado', pending: 'Fáltache por ver', allSeen: 'Viches todas as páxinas.', power: 'Acender ou apagar', lock: 'Bloquear', unlock: 'Pantalla bloqueada: preme para entrar', restart: 'Reiniciar', restartHint: 'Volve ao principio e borra as páxinas vistas', quick: 'Axustes rápidos', online: 'Con conexión a internet', offline: 'Sen conexión a internet', textSize: 'Tamaño da letra', resetText: 'Volver ao tamaño normal', seen: 'Viches %1 de %2 páxinas', calendar: 'Calendario', previousMonth: 'Mes anterior', nextMonth: 'Mes seguinte' },
        eu: { index: 'Aurkibidea', home: 'Hasiera', previous: 'Aurrekoa', next: 'Hurrengoa', search: 'Bilatu', up: 'Igo hona:', path: 'Orriaren bidea', closeIndex: 'Itxi aurkibidea', minimize: 'Minimizatu', maximize: 'Maximizatu', restore: 'Leheneratu', close: 'Itxi', openWindow: 'Ireki leihoa', desktop: 'Mahaigaina', showDesktop: 'Erakutsi mahaigaina', taskbar: 'Ataza-barra', start: 'Hasi', pinned: 'Ainguratuta', pending: 'Ikusteko dituzunak', allSeen: 'Orri guztiak ikusi dituzu.', power: 'Piztu edo itzali', lock: 'Blokeatu', unlock: 'Pantaila blokeatuta: sakatu sartzeko', restart: 'Berrabiarazi', restartHint: 'Hasierara itzuli eta ikusitako orriak ezabatzen ditu', quick: 'Ezarpen azkarrak', online: 'Interneteko konexioarekin', offline: 'Interneteko konexiorik gabe', textSize: 'Letraren tamaina', resetText: 'Itzuli tamaina arruntera', seen: '%2 orritatik %1 ikusi dituzu', calendar: 'Egutegia', previousMonth: 'Aurreko hilabetea', nextMonth: 'Hurrengo hilabetea' },
        en: { index: 'Index', home: 'Home', previous: 'Previous', next: 'Next', search: 'Search', up: 'Up to', path: 'Page path', closeIndex: 'Close the index', minimize: 'Minimize', maximize: 'Maximize', restore: 'Restore', close: 'Close', openWindow: 'Open the window', desktop: 'Desktop', showDesktop: 'Show the desktop', taskbar: 'Taskbar', start: 'Start', pinned: 'Pinned', pending: 'Still to see', allSeen: 'You have seen every page.', power: 'Power', lock: 'Lock', unlock: 'Screen locked: press to enter', restart: 'Restart', restartHint: 'Goes back to the first page and clears the pages seen', quick: 'Quick settings', online: 'Connected to the internet', offline: 'No internet connection', textSize: 'Text size', resetText: 'Back to normal size', seen: 'You have seen %1 of %2 pages', calendar: 'Calendar', previousMonth: 'Previous month', nextMonth: 'Next month' },
    };

    // Iconos propios de la interfaz, con trazo fino: los de eXeLearning son para las cajas.
    var ICONOS = {
        atras: '<path d="M20 12H4.5M11 5l-7 7 7 7"/>',
        adelante: '<path d="M4 12h15.5M13 5l7 7-7 7"/>',
        subir: '<path d="M12 20V4.5M5 11l7-7 7 7"/>',
        buscar: '<circle cx="10" cy="10" r="6"/><path d="M14.5 14.5L20 20"/>',
        panel: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M9.5 5v14M5.5 9h1.5M5.5 12h1.5"/>',
        cerrar: '<path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/>',
        minimizar: '<path d="M5 12h14"/>',
        maximizar: '<rect x="5.5" y="5.5" width="13" height="13" rx="1.5"/>',
        restaurar: '<rect x="4.5" y="8" width="11.5" height="11.5" rx="1.5"/><path d="M8.5 5.5a1.5 1.5 0 0 1 1-1H17a2.5 2.5 0 0 1 2.5 2.5v7.5a1.5 1.5 0 0 1-1 1"/>',
        pc: '<rect x="3" y="4.5" width="18" height="12" rx="1.5"/><path d="M12 16.5v3M8 19.5h8"/>',
        encender: '<path d="M12 3.5v8"/><path d="M7 6.5a7.5 7.5 0 1 0 10 0"/>',
        candado: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="1.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
        reiniciar: '<path d="M19.5 12a7.5 7.5 0 1 1-2.3-5.4"/><path d="M19.5 3.5v4h-4"/>',
        arriba: '<path d="M6 15l6-6 6 6"/>',
        abajo: '<path d="M6 9l6 6 6-6"/>',
    };

    var idioma = (raiz.lang || 'es').slice(0, 2);
    var enOrdenador = window.matchMedia('(min-width: 50rem) and (min-height: 34rem)');
    var piezas = {};
    var paginas = [];
    var progreso = { vistas: [], total: 0 };
    var mesVisible = 0;

    // Primero las cadenas de eXeLearning, que ya vienen en el idioma del recurso.
    function texto(clave) {
        if (['index', 'previous', 'next', 'search'].indexOf(clave) >= 0 && window.$exe_i18n && window.$exe_i18n[clave]) return window.$exe_i18n[clave];
        return (TEXTOS[idioma] || TEXTOS.en)[clave];
    }

    function guardado(clave) {
        try { return localStorage.getItem(clave); } catch (error) { return null; }
    }

    function guardar(clave, valor) {
        try { localStorage.setItem(clave, valor); } catch (error) { /* Sin almacenamiento, no se recuerda. */ }
    }

    function crear(etiqueta, clase, contenido) {
        var nodo = document.createElement(etiqueta);
        if (clase) nodo.className = clase;
        if (contenido) nodo.textContent = contenido;
        return nodo;
    }

    function dibujo(trazo) {
        return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + trazo + '</svg>';
    }

    function poner(nodo, trazo) {
        nodo.innerHTML = dibujo(trazo);
    }

    // Un icono; los de color (carpeta, documento, Explorador, Inicio) los pinta style.css.
    function icono(nombre) {
        var envoltorio = crear('span', 'win-icono win-icono-' + nombre);
        envoltorio.setAttribute('aria-hidden', 'true');
        if (ICONOS[nombre]) poner(envoltorio, ICONOS[nombre]);
        return envoltorio;
    }

    function rotular(nodo, rotulo) {
        nodo.setAttribute('aria-label', rotulo);
        nodo.title = rotulo;
    }

    function boton(nombreIcono, rotulo, clase) {
        var nodo = crear('button', clase);
        nodo.type = 'button';
        rotular(nodo, rotulo);
        nodo.append(icono(nombreIcono));
        return nodo;
    }

    // Un botón que abre un panel: dice cuál y si está abierto.
    function abridor(nodo, idPanel) {
        nodo.setAttribute('aria-controls', idPanel);
        nodo.setAttribute('aria-expanded', 'false');
        return nodo;
    }

    function mayuscula(frase) {
        return frase.charAt(0).toUpperCase() + frase.slice(1);
    }

    /* ---------- Las páginas del recurso ---------- */

    function sinAncla(direccion) {
        return direccion.split('#')[0];
    }

    function leerPaginas(nav) {
        var enlaces = nav.querySelectorAll('a[href]');
        for (var i = 0; i < enlaces.length; i++) {
            var elemento = enlaces[i].closest('li');
            var madre = elemento && elemento.parentElement.closest('li');
            paginas.push({
                titulo: enlaces[i].textContent.trim(),
                url: sinAncla(enlaces[i].href),
                carpeta: !!(elemento && elemento.querySelector('ul')),
                madre: madre ? sinAncla(madre.querySelector('a[href]').href) : null,
                activa: enlaces[i].classList.contains('active'),
            });
        }
    }

    function pagina(url) {
        return paginas.filter(function (una) { return una.url === url; })[0] || null;
    }

    function actual() {
        return paginas.filter(function (una) { return una.activa; })[0] || pagina(sinAncla(location.href)) || paginas[0];
    }

    // El recurso se identifica por la dirección de su carpeta.
    function claveVistas() {
        return CLAVE_VISTAS + paginas[0].url.replace(/[^/]*$/, '');
    }

    // La batería se carga con las páginas vistas de este recurso, que se recuerdan en el dispositivo.
    function contarVistas() {
        var vistas = [];
        try { vistas = JSON.parse(guardado(claveVistas()) || '[]'); } catch (error) { vistas = []; }
        if (!Array.isArray(vistas)) vistas = [];
        if (vistas.indexOf(actual().url) < 0) vistas.push(actual().url);
        vistas = vistas.filter(function (url) { return pagina(url); });
        guardar(claveVistas(), JSON.stringify(vistas));
        progreso = { vistas: vistas, total: paginas.length };
    }

    /* ---------- La ventana ---------- */

    // Barra de título: una pestaña con el nombre del recurso y los tres botones de la ventana.
    function construirTitulo(principal) {
        var barra = crear('div', 'win-titulo');
        var pestana = crear('div', 'win-pestana');
        pestana.append(icono('carpeta'));
        var cabecera = principal.querySelector('.package-header');
        if (cabecera) pestana.append(cabecera);
        var controles = crear('div', 'win-controles');
        piezas.minimizar = boton('minimizar', texto('minimize'), 'win-control');
        piezas.maximizar = boton('maximizar', texto('maximize'), 'win-control');
        piezas.cerrar = boton('cerrar', texto('close'), 'win-control win-control-cerrar');
        controles.append(piezas.minimizar, piezas.maximizar, piezas.cerrar);
        barra.append(pestana, controles);
        piezas.titulo = barra;
        return barra;
    }

    function flecha(destino, clase, nombreIcono, rotulo) {
        var nodo = crear(destino ? 'a' : 'span', 'win-flecha ' + clase);
        nodo.append(icono(nombreIcono));
        if (destino) {
            nodo.href = destino.url;
            rotular(nodo, rotulo + ': ' + destino.titulo);
        } else {
            nodo.setAttribute('aria-hidden', 'true');
        }
        return nodo;
    }

    // La fila del Explorador: anterior, siguiente, subir, la ruta y el buscador.
    function construirHerramientas() {
        var fila = crear('div', 'win-herramientas');
        var esta = actual();
        var posicion = paginas.indexOf(esta);
        var madre = esta.madre ? pagina(esta.madre) : (posicion > 0 ? paginas[0] : null);

        piezas.verPanel = abridor(boton('panel', texto('index'), 'win-flecha win-ver-panel'), 'win-panel');
        var subir = flecha(madre, 'win-subir', 'subir', '');
        if (madre) rotular(subir, texto('up') + ' ' + madre.titulo);
        fila.append(
            piezas.verPanel,
            flecha(paginas[posicion - 1], 'win-atras', 'atras', texto('previous')),
            flecha(paginas[posicion + 1], 'win-adelante', 'adelante', texto('next')),
            subir
        );

        // La ruta: el ordenador, que lleva al principio, las carpetas y la página.
        var ruta = crear('nav', 'win-ruta');
        ruta.setAttribute('aria-label', texto('path'));
        var lista = crear('ol');
        var camino = [];
        for (var una = esta; una; una = una.madre ? pagina(una.madre) : null) camino.unshift(una);
        var equipo = crear('li');
        var enlaceEquipo = crear('a');
        enlaceEquipo.href = paginas[0].url;
        rotular(enlaceEquipo, paginas[0].titulo);
        enlaceEquipo.append(icono('pc'));
        equipo.append(enlaceEquipo);
        lista.append(equipo);
        camino.forEach(function (tramo) {
            var elemento = crear('li');
            var nodo = crear(tramo === esta ? 'span' : 'a', '', tramo.titulo);
            if (tramo === esta) nodo.setAttribute('aria-current', 'page');
            else nodo.href = tramo.url;
            elemento.append(nodo);
            lista.append(elemento);
        });
        ruta.append(lista);
        fila.append(ruta);

        var formulario = document.getElementById('exe-client-search-form');
        if (formulario) {
            piezas.busqueda = crear('div', 'win-busqueda');
            piezas.busqueda.id = 'win-busqueda';
            piezas.busqueda.append(formulario);
            piezas.verBusqueda = abridor(boton('buscar', texto('search'), 'win-flecha win-ver-busqueda'), 'win-busqueda');
            fila.append(piezas.verBusqueda, piezas.busqueda);
        }
        return fila;
    }

    // El panel de navegación del Explorador, con el índice de eXeLearning.
    function construirPanel(nav) {
        var panel = crear('div', 'win-panel');
        panel.id = 'win-panel';
        var cabecera = crear('div', 'win-panel-cabecera');
        cabecera.append(crear('span', '', texto('index')));
        piezas.cerrarPanel = boton('cerrar', texto('closeIndex'), 'win-flecha');
        cabecera.append(piezas.cerrarPanel);
        panel.append(cabecera, nav);
        piezas.panel = panel;
        return panel;
    }

    // La página, los botones de eXeLearning al acabarla y el pie.
    function construirContenido(principal) {
        var contenido = crear('div', 'win-contenido');
        contenido.append(principal);
        var botones = document.querySelector('.nav-buttons');
        if (botones) contenido.append(botones);
        var pie = crear('div', 'win-pie');
        ['siteFooter', 'made-with-eXe'].forEach(function (id) {
            var nodo = document.getElementById(id);
            if (nodo) pie.append(nodo);
        });
        contenido.append(pie);
        piezas.contenido = contenido;
        return contenido;
    }

    function construirVentana(pantalla, principal, nav) {
        var ventana = crear('div', 'win-ventana');
        principal.before(ventana);
        var cuerpo = crear('div', 'win-cuerpo');
        var contador = principal.querySelector('.page-counter');
        ventana.append(construirTitulo(principal), construirHerramientas(), cuerpo);
        cuerpo.append(construirPanel(nav), construirContenido(principal));
        // La barra de estado del Explorador, con el contador de páginas.
        var estado = crear('div', 'win-estado');
        if (contador) estado.append(contador);
        ventana.append(estado);
        piezas.ventana = ventana;
    }

    /* ---------- El escritorio y la barra de tareas ---------- */

    function portada() {
        return paginas.filter(function (una) { return !una.madre; });
    }

    function construirEscritorio(pantalla) {
        var escritorio = crear('nav', 'win-escritorio');
        escritorio.setAttribute('aria-label', texto('desktop'));
        portada().forEach(function (una, i) {
            var enlace = crear('a', 'win-acceso');
            enlace.href = una.url;
            enlace.title = una.titulo;
            enlace.append(icono(i === 0 ? 'equipo' : (una.carpeta ? 'carpeta' : 'documento')), crear('span', 'win-acceso-texto', una.titulo));
            escritorio.append(enlace);
        });
        pantalla.append(escritorio);
        piezas.escritorio = escritorio;
    }

    function construirInicio(tituloRecurso) {
        var inicio = crear('div', 'win-emergente win-inicio');
        inicio.id = 'win-inicio';
        inicio.append(crear('p', 'win-inicio-rotulo', texto('pinned')));
        var anclados = crear('ul', 'win-anclados');
        portada().forEach(function (una, i) {
            var elemento = crear('li');
            var enlace = crear('a');
            enlace.href = una.url;
            enlace.title = una.titulo;
            var ficha = crear('span', 'win-ficha win-ficha-' + (i % 6), i === 0 ? '' : String(i));
            ficha.setAttribute('aria-hidden', 'true');
            if (i === 0) poner(ficha, '<path d="M4 11l8-7 8 7"/><path d="M6 9.5V20h12V9.5"/>');
            enlace.append(ficha, crear('span', 'win-ficha-texto', una.titulo));
            elemento.append(enlace);
            anclados.append(elemento);
        });
        inicio.append(anclados, crear('p', 'win-inicio-rotulo', texto('pending')));
        var pendientes = paginas.filter(function (una) { return progreso.vistas.indexOf(una.url) < 0; }).slice(0, 4);
        if (pendientes.length) {
            var lista = crear('ul', 'win-pendientes');
            pendientes.forEach(function (una) {
                var elemento = crear('li');
                var enlace = crear('a');
                enlace.href = una.url;
                var textos = crear('span', 'win-pendiente-texto');
                textos.append(crear('span', '', una.titulo));
                var madre = una.madre && pagina(una.madre);
                if (madre) textos.append(crear('span', 'win-pendiente-madre', madre.titulo));
                enlace.append(icono(una.carpeta ? 'carpeta' : 'documento'), textos);
                elemento.append(enlace);
                lista.append(elemento);
            });
            inicio.append(lista);
        } else {
            inicio.append(crear('p', 'win-todo-visto', texto('allSeen')));
        }
        var pie = crear('div', 'win-inicio-pie');
        pie.append(crear('span', 'win-inicio-recurso', tituloRecurso));
        piezas.energia = abridor(boton('encender', texto('power'), 'win-flecha'), 'win-energia');
        var opciones = crear('div', 'win-energia');
        opciones.id = 'win-energia';
        opciones.hidden = true;
        piezas.bloquear = crear('button');
        piezas.reiniciar = crear('button');
        piezas.reiniciar.title = texto('restartHint');
        [[piezas.bloquear, 'candado', 'lock'], [piezas.reiniciar, 'reiniciar', 'restart']].forEach(function (opcion) {
            opcion[0].type = 'button';
            opcion[0].append(icono(opcion[1]), crear('span', '', texto(opcion[2])));
        });
        piezas.reiniciar.lastChild.append(crear('small', '', texto('restartHint')));
        opciones.append(piezas.bloquear, piezas.reiniciar);
        piezas.opcionesEnergia = opciones;
        pie.append(piezas.energia, opciones);
        inicio.append(pie);
        return inicio;
    }

    // Ajustes rápidos: la conexión, el tamaño de la letra y el progreso.
    function construirAjustes() {
        var ajustes = crear('div', 'win-emergente win-ajustes');
        ajustes.id = 'win-ajustes';
        var red = crear('p', 'win-ajuste');
        piezas.redIcono = crear('span', 'win-icono');
        piezas.redIcono.setAttribute('aria-hidden', 'true');
        piezas.redTexto = crear('span');
        red.append(piezas.redIcono, piezas.redTexto);
        var letra = crear('div', 'win-ajuste');
        var rotulo = crear('label', '', texto('textSize'));
        rotulo.htmlFor = 'win-letra';
        piezas.deslizador = crear('input');
        piezas.deslizador.type = 'range';
        piezas.deslizador.id = 'win-letra';
        piezas.deslizador.min = 0;
        piezas.deslizador.max = ESCALAS.length - 1;
        piezas.deslizador.step = 1;
        piezas.normal = crear('button', 'win-normal');
        piezas.normal.type = 'button';
        piezas.normal.title = texto('resetText');
        letra.append(rotulo, piezas.deslizador, piezas.normal);
        var avance = crear('p', 'win-ajuste win-avance');
        piezas.avanceIcono = crear('span', 'win-icono');
        piezas.avanceIcono.setAttribute('aria-hidden', 'true');
        piezas.avanceTexto = crear('span');
        avance.append(piezas.avanceIcono, piezas.avanceTexto);
        ajustes.append(letra, red, avance);
        return ajustes;
    }

    function construirCalendario() {
        var calendario = crear('div', 'win-emergente win-calendario');
        calendario.id = 'win-calendario';
        piezas.hoy = crear('p', 'win-hoy');
        var cabecera = crear('div', 'win-mes');
        piezas.mes = crear('span', 'win-mes-nombre');
        piezas.mes.setAttribute('aria-live', 'polite');
        piezas.mesAnterior = boton('arriba', texto('previousMonth'), 'win-flecha');
        piezas.mesSiguiente = boton('abajo', texto('nextMonth'), 'win-flecha');
        cabecera.append(piezas.mes, piezas.mesAnterior, piezas.mesSiguiente);
        piezas.dias = crear('table', 'win-dias');
        calendario.append(piezas.hoy, cabecera, piezas.dias);
        return calendario;
    }

    function construirBarra(pantalla, tituloRecurso) {
        var barra = crear('div', 'win-barra');
        barra.setAttribute('role', 'region');
        barra.setAttribute('aria-label', texto('taskbar'));
        var centro = crear('div', 'win-barra-centro');
        piezas.inicio = abridor(boton('inicio', texto('start'), 'win-tarea win-tarea-inicio'), 'win-inicio');
        piezas.explorador = boton('explorador', tituloRecurso, 'win-tarea win-tarea-explorador');
        centro.append(piezas.inicio, piezas.explorador);

        var bandeja = crear('div', 'win-bandeja');
        piezas.ajustes = crear('button', 'win-bandeja-boton win-ver-ajustes');
        piezas.ajustes.type = 'button';
        abridor(piezas.ajustes, 'win-ajustes');
        piezas.red = crear('span', 'win-icono win-red');
        var letra = crear('span', 'win-bandeja-letra', 'Aa');
        piezas.bateria = crear('span', 'win-icono win-bateria');
        [piezas.red, letra, piezas.bateria].forEach(function (nodo) { nodo.setAttribute('aria-hidden', 'true'); });
        piezas.ajustes.append(piezas.red, letra, piezas.bateria);
        piezas.reloj = crear('button', 'win-bandeja-boton win-reloj');
        piezas.reloj.type = 'button';
        piezas.reloj.title = texto('calendar');
        abridor(piezas.reloj, 'win-calendario');
        piezas.hora = crear('span', 'win-hora');
        piezas.fecha = crear('span', 'win-fecha');
        piezas.reloj.append(piezas.hora, piezas.fecha);
        piezas.verEscritorio = crear('button', 'win-ver-escritorio');
        piezas.verEscritorio.type = 'button';
        rotular(piezas.verEscritorio, texto('showDesktop'));
        bandeja.append(piezas.ajustes, piezas.reloj, piezas.verEscritorio);
        barra.append(centro, bandeja);
        piezas.barra = barra;

        piezas.emergentes = [
            { boton: piezas.inicio, panel: construirInicio(tituloRecurso) },
            { boton: piezas.ajustes, panel: construirAjustes() },
            { boton: piezas.reloj, panel: construirCalendario() },
        ];
        pantalla.append(barra);
        piezas.emergentes.forEach(function (uno) {
            uno.panel.inert = true;
            pantalla.append(uno.panel);
        });
    }

    // La pantalla de bloqueo: la hora, la fecha y el progreso. Se quita al pulsarla.
    function construirBloqueo(pantalla) {
        piezas.bloqueo = crear('button', 'win-bloqueo');
        piezas.bloqueo.type = 'button';
        piezas.bloqueo.setAttribute('aria-label', texto('unlock'));
        piezas.bloqueoHora = crear('span', 'win-bloqueo-hora');
        piezas.bloqueoFecha = crear('span', 'win-bloqueo-fecha');
        piezas.bloqueoAvance = crear('span', 'win-bloqueo-avance');
        piezas.bloqueo.append(piezas.bloqueoHora, piezas.bloqueoFecha, piezas.bloqueoAvance);
        piezas.bloqueo.inert = true;
        pantalla.append(piezas.bloqueo);
    }

    /* ---------- Lo que muestra la barra ---------- */

    function trazoRed(conectado) {
        var ondas = '<path d="M2.5 9.5a13.5 13.5 0 0 1 19 0"/><path d="M5.8 13a8.8 8.8 0 0 1 12.4 0"/><path d="M9 16.3a4.2 4.2 0 0 1 6 0"/><circle cx="12" cy="19" r=".9" fill="currentColor"/>';
        return conectado ? ondas : '<g opacity=".4">' + ondas + '</g><path d="M4 4l16 16"/>';
    }

    function trazoBateria(nivel) {
        var ancho = Math.max(1, Math.round(13 * nivel));
        var trazo = '<rect x="2" y="7" width="17" height="10" rx="2.5"/><path d="M21.5 10.5v3"/><rect x="4" y="9" width="' + ancho + '" height="6" rx="1" fill="currentColor" stroke="none"/>';
        // Vistas todas las páginas, el rayo de carga completa.
        if (nivel >= 1) trazo += '<path class="win-rayo" d="M11.8 4.5l-4 8.5h3.7l-1.8 6.5 5.8-9h-3.9l1.7-6z"/>';
        return trazo;
    }

    function pintarProgreso() {
        var nivel = progreso.total ? progreso.vistas.length / progreso.total : 1;
        var frase = texto('seen').replace('%1', progreso.vistas.length).replace('%2', progreso.total);
        poner(piezas.bateria, trazoBateria(nivel));
        poner(piezas.avanceIcono, trazoBateria(nivel));
        piezas.avanceTexto.textContent = Math.round(nivel * 100) + ' % · ' + frase;
        piezas.bloqueoAvance.textContent = frase;
        rotular(piezas.ajustes, texto('quick') + '. ' + frase);
    }

    function pintarRed() {
        var conectado = navigator.onLine !== false;
        poner(piezas.red, trazoRed(conectado));
        poner(piezas.redIcono, trazoRed(conectado));
        piezas.red.classList.toggle('win-sin-red', !conectado);
        piezas.redTexto.textContent = texto(conectado ? 'online' : 'offline');
    }

    function fechaEscrita(fecha, opciones) {
        return fecha.toLocaleDateString(raiz.lang || undefined, opciones);
    }

    function pintarHora() {
        var ahora = new Date();
        var hora = String(ahora.getHours()).padStart(2, '0') + ':' + String(ahora.getMinutes()).padStart(2, '0');
        var larga = mayuscula(fechaEscrita(ahora, { weekday: 'long', day: 'numeric', month: 'long' }));
        piezas.hora.textContent = hora;
        piezas.fecha.textContent = fechaEscrita(ahora, { day: '2-digit', month: '2-digit', year: 'numeric' });
        piezas.bloqueoHora.textContent = hora;
        piezas.bloqueoFecha.textContent = larga;
        piezas.hoy.textContent = larga;
    }

    function pintarMes() {
        var hoy = new Date();
        var primero = new Date(hoy.getFullYear(), hoy.getMonth() + mesVisible, 1);
        piezas.mes.textContent = mayuscula(fechaEscrita(primero, { month: 'long', year: 'numeric' }));
        piezas.dias.textContent = '';
        var cabecera = crear('tr');
        // El 1 de enero de 2024 fue lunes: la semana empieza en lunes.
        for (var d = 1; d <= 7; d++) {
            var celda = crear('th', '', mayuscula(fechaEscrita(new Date(2024, 0, d), { weekday: 'short' }).slice(0, 2)));
            celda.scope = 'col';
            celda.abbr = fechaEscrita(new Date(2024, 0, d), { weekday: 'long' });
            cabecera.append(celda);
        }
        var cabeza = crear('thead');
        cabeza.append(cabecera);
        var cuerpo = crear('tbody');
        var dia = 1 - (primero.getDay() + 6) % 7;
        // Siempre seis semanas, para que el panel no cambie de alto de un mes a otro.
        for (var semana = 0; semana < 6; semana++) {
            var fila = crear('tr');
            for (var i = 0; i < 7; i++, dia++) {
                var fecha = new Date(primero.getFullYear(), primero.getMonth(), dia);
                var hueco = crear('td', fecha.getMonth() === primero.getMonth() ? '' : 'win-otro-mes');
                var numero = crear('span', '', String(fecha.getDate()));
                if (fecha.toDateString() === hoy.toDateString()) {
                    hueco.className = 'win-dia-hoy';
                    numero.setAttribute('aria-current', 'date');
                }
                hueco.append(numero);
                fila.append(hueco);
            }
            cuerpo.append(fila);
        }
        piezas.dias.append(cabeza, cuerpo);
    }

    /* ---------- Comportamiento ---------- */

    function tieneClase(clase) {
        return document.body.classList.contains(clase);
    }

    // Menú Inicio, ajustes y calendario: solo uno abierto a la vez.
    function abrirEmergente(cual, devolverFoco) {
        piezas.emergentes.forEach(function (uno) {
            var abrir = uno === cual;
            var estaba = uno.panel.classList.contains('win-abierto');
            uno.panel.classList.toggle('win-abierto', abrir);
            uno.panel.inert = !abrir;
            uno.boton.setAttribute('aria-expanded', abrir ? 'true' : 'false');
            if (abrir) {
                if (cual.boton === piezas.reloj) {
                    mesVisible = 0;
                    pintarMes();
                }
                var primero = uno.panel.querySelector('a, button, input');
                if (primero) primero.focus({ preventScroll: true });
            } else if (estaba && devolverFoco) {
                uno.boton.focus();
            }
        });
        abrirEnergia(false);
    }

    function emergenteAbierto() {
        return piezas.emergentes.filter(function (uno) { return uno.panel.classList.contains('win-abierto'); })[0] || null;
    }

    function abrirEnergia(abierto) {
        piezas.opcionesEnergia.hidden = !abierto;
        piezas.energia.setAttribute('aria-expanded', abierto ? 'true' : 'false');
        if (abierto) piezas.bloquear.focus();
    }

    // Minimizada o cerrada, queda el escritorio; cerrada, además, se apaga su marca en la barra.
    function mostrarVentana(visible, cerrada) {
        document.body.classList.toggle('win-minimizada', !visible);
        document.body.classList.toggle('win-cerrada', !visible && !!cerrada);
        piezas.ventana.inert = !visible;
        var nombre = piezas.explorador.dataset.nombre;
        rotular(piezas.explorador, visible ? nombre : texto('openWindow') + ': ' + nombre);
        repasarEscritorio();
    }

    function pintarMaximizada() {
        var maximizada = raiz.classList.contains('win-maximizada');
        poner(piezas.maximizar.firstChild, ICONOS[maximizada ? 'restaurar' : 'maximizar']);
        rotular(piezas.maximizar, texto(maximizada ? 'restore' : 'maximize'));
        repasarEscritorio();
    }

    function maximizar() {
        var maximizada = raiz.classList.toggle('win-maximizada');
        guardar(CLAVE_MAXIMIZADA, maximizada ? 'si' : 'no');
        pintarMaximizada();
    }

    // Los accesos del escritorio que tapa la ventana no se alcanzan con el teclado.
    function repasarEscritorio() {
        var tapa = enOrdenador.matches && !tieneClase('win-minimizada') ? piezas.ventana.getBoundingClientRect() : null;
        var maximizada = raiz.classList.contains('win-maximizada');
        piezas.escritorio.querySelectorAll('a').forEach(function (enlace) {
            var caja = enlace.getBoundingClientRect();
            var x = caja.left + caja.width / 2;
            var y = caja.top + caja.height / 2;
            enlace.inert = !enOrdenador.matches || !!(tapa && (maximizada || (x > tapa.left && x < tapa.right && y > tapa.top && y < tapa.bottom)));
        });
    }

    // La ventana se mueve por su barra de título sin salirse del escritorio.
    var posicion = { x: 0, y: 0 };

    function colocar(x, y) {
        var ventana = piezas.ventana;
        var base = { x: ventana.offsetLeft, y: ventana.offsetTop, ancho: ventana.offsetWidth };
        var limite = { ancho: window.innerWidth, alto: window.innerHeight - piezas.barra.offsetHeight };
        var asa = 160;
        posicion.x = Math.round(Math.max(asa - base.x - base.ancho, Math.min(limite.ancho - asa - base.x, x)));
        posicion.y = Math.round(Math.max(-base.y, Math.min(limite.alto - 48 - base.y, y)));
        ventana.style.setProperty('--win-x', posicion.x + 'px');
        ventana.style.setProperty('--win-y', posicion.y + 'px');
    }

    function moverVentana() {
        var agarre = null;
        piezas.titulo.addEventListener('pointerdown', function (evento) {
            if (evento.button !== 0 || evento.target.closest('button, a')) return;
            if (!enOrdenador.matches || raiz.classList.contains('win-maximizada')) return;
            agarre = { x: evento.clientX - posicion.x, y: evento.clientY - posicion.y };
            piezas.titulo.setPointerCapture(evento.pointerId);
        });
        piezas.titulo.addEventListener('pointermove', function (evento) {
            if (!agarre) return;
            document.body.classList.add('win-moviendo');
            colocar(evento.clientX - agarre.x, evento.clientY - agarre.y);
        });
        ['pointerup', 'pointercancel'].forEach(function (suceso) {
            piezas.titulo.addEventListener(suceso, function () {
                if (!agarre) return;
                agarre = null;
                document.body.classList.remove('win-moviendo');
                guardar(CLAVE_POSICION, JSON.stringify(posicion));
                repasarEscritorio();
            });
        });
        piezas.titulo.addEventListener('dblclick', function (evento) {
            if (enOrdenador.matches && !evento.target.closest('button, a')) maximizar();
        });
        var antes = {};
        try { antes = JSON.parse(guardado(CLAVE_POSICION) || '{}') || {}; } catch (error) { antes = {}; }
        posicion = { x: Number(antes.x) || 0, y: Number(antes.y) || 0 };
        if (enOrdenador.matches && !raiz.classList.contains('win-maximizada')) colocar(posicion.x, posicion.y);
    }

    // En una pantalla estrecha, el índice se abre sobre la página.
    function abrirPanel(abierto, devolverFoco) {
        document.body.classList.toggle('win-panel-abierto', abierto);
        piezas.verPanel.setAttribute('aria-expanded', abierto ? 'true' : 'false');
        piezas.panel.inert = !abierto && !enOrdenador.matches;
        if (abierto) (piezas.panel.querySelector('#siteNav a.active') || piezas.cerrarPanel).focus();
        else if (devolverFoco) piezas.verPanel.focus();
    }

    function abrirBusqueda(abierta, devolverFoco) {
        if (!piezas.busqueda) return;
        document.body.classList.toggle('win-buscando', abierta);
        piezas.verBusqueda.setAttribute('aria-expanded', abierta ? 'true' : 'false');
        if (abierta) document.getElementById('exe-client-search-text').focus();
        else if (devolverFoco) piezas.verBusqueda.focus();
    }

    function escalaGuardada() {
        var valor = parseFloat(guardado(CLAVE_LETRA));
        return ESCALAS.indexOf(valor) >= 0 ? valor : 1;
    }

    function aplicarLetra(escala) {
        var porcentaje = Math.round(escala * 100) + ' %';
        piezas.contenido.style.setProperty('--win-escala', escala);
        piezas.deslizador.value = ESCALAS.indexOf(escala);
        piezas.deslizador.setAttribute('aria-valuetext', porcentaje);
        piezas.deslizador.style.setProperty('--win-relleno', 100 * ESCALAS.indexOf(escala) / (ESCALAS.length - 1) + '%');
        piezas.normal.textContent = porcentaje;
        piezas.normal.setAttribute('aria-label', porcentaje + '. ' + texto('resetText'));
        piezas.normal.disabled = escala === 1;
        marcarDesplazables();
    }

    function cambiarLetra(escala) {
        guardar(CLAVE_LETRA, String(escala));
        aplicarLetra(escala);
    }

    function bloquear(bloqueada) {
        document.body.classList.toggle('win-bloqueada', bloqueada);
        [piezas.barra, piezas.escritorio].forEach(function (nodo) { nodo.inert = bloqueada; });
        piezas.ventana.inert = bloqueada || tieneClase('win-minimizada');
        piezas.bloqueo.inert = !bloqueada;
        if (bloqueada) piezas.bloqueo.focus();
        else piezas.inicio.focus();
    }

    function escuchar() {
        piezas.emergentes.forEach(function (uno) {
            uno.boton.addEventListener('click', function () {
                abrirEmergente(emergenteAbierto() === uno ? null : uno);
            });
        });
        // Pulsar fuera cierra lo que esté abierto.
        document.addEventListener('pointerdown', function (evento) {
            var abierto = emergenteAbierto();
            if (abierto && !abierto.panel.contains(evento.target) && !abierto.boton.contains(evento.target)) abrirEmergente(null);
            if (tieneClase('win-panel-abierto') && !piezas.panel.contains(evento.target) && !piezas.verPanel.contains(evento.target)) abrirPanel(false);
        });
        document.addEventListener('keydown', function (evento) {
            if (evento.key !== 'Escape') return;
            if (!piezas.opcionesEnergia.hidden) {
                abrirEnergia(false);
                piezas.energia.focus();
            } else if (emergenteAbierto()) abrirEmergente(null, true);
            else if (tieneClase('win-panel-abierto')) abrirPanel(false, true);
            else if (tieneClase('win-buscando')) abrirBusqueda(false, true);
        });

        piezas.minimizar.addEventListener('click', function () {
            mostrarVentana(false);
            piezas.explorador.focus();
        });
        piezas.cerrar.addEventListener('click', function () {
            mostrarVentana(false, true);
            piezas.explorador.focus();
        });
        piezas.maximizar.addEventListener('click', maximizar);
        piezas.explorador.addEventListener('click', function () {
            mostrarVentana(tieneClase('win-minimizada'));
        });
        piezas.verEscritorio.addEventListener('click', function () {
            mostrarVentana(tieneClase('win-minimizada'));
        });
        // El acceso a la página que ya está abierta no recarga: muestra su ventana.
        piezas.escritorio.addEventListener('click', function (evento) {
            var enlace = evento.target.closest('a');
            if (!enlace || sinAncla(enlace.href) !== actual().url || !tieneClase('win-minimizada')) return;
            evento.preventDefault();
            mostrarVentana(true);
        });

        piezas.verPanel.addEventListener('click', function () { abrirPanel(!tieneClase('win-panel-abierto')); });
        piezas.cerrarPanel.addEventListener('click', function () { abrirPanel(false, true); });
        if (piezas.busqueda) {
            piezas.verBusqueda.addEventListener('click', function () { abrirBusqueda(!tieneClase('win-buscando')); });
            document.getElementById('exe-client-search-form').addEventListener('submit', function () {
                piezas.contenido.scrollTop = 0;
            });
        }

        piezas.energia.addEventListener('click', function () { abrirEnergia(piezas.opcionesEnergia.hidden); });
        piezas.bloquear.addEventListener('click', function () {
            abrirEmergente(null);
            bloquear(true);
        });
        piezas.bloqueo.addEventListener('click', function () { bloquear(false); });
        piezas.reiniciar.addEventListener('click', function () {
            try { localStorage.removeItem(claveVistas()); } catch (error) { /* Sin almacenamiento, nada que borrar. */ }
            location.href = paginas[0].url;
        });

        piezas.deslizador.addEventListener('input', function () { cambiarLetra(ESCALAS[Number(piezas.deslizador.value)]); });
        piezas.normal.addEventListener('click', function () {
            cambiarLetra(1);
            piezas.deslizador.focus();
        });
        piezas.mesAnterior.addEventListener('click', function () { mesVisible--; pintarMes(); });
        piezas.mesSiguiente.addEventListener('click', function () { mesVisible++; pintarMes(); });

        window.addEventListener('online', pintarRed);
        window.addEventListener('offline', pintarRed);
        window.addEventListener('resize', ajustar);
    }

    // Al cambiar el tamaño de la pantalla, cada cosa vuelve a su sitio.
    function ajustar() {
        if (enOrdenador.matches) {
            if (!raiz.classList.contains('win-maximizada')) colocar(posicion.x, posicion.y);
        } else if (tieneClase('win-minimizada')) {
            mostrarVentana(true);
        }
        if (enOrdenador.matches) abrirPanel(false);
        else piezas.panel.inert = !tieneClase('win-panel-abierto');
        repasarEscritorio();
        marcarDesplazables();
    }

    // Una tabla o un bloque de código más ancho que la pantalla se desplaza en horizontal:
    // con tabindex se puede desplazar también con el teclado.
    function marcarDesplazables() {
        var bloques = document.querySelectorAll('.win-contenido table, .win-contenido pre');
        for (var i = 0; i < bloques.length; i++) {
            if (bloques[i].scrollWidth > bloques[i].clientWidth + 1) bloques[i].setAttribute('tabindex', '0');
            else if (bloques[i].getAttribute('tabindex') === '0') bloques[i].removeAttribute('tabindex');
        }
    }

    function iniciar() {
        var pantalla = document.querySelector('.exe-web-site .exe-content');
        var principal = pantalla && pantalla.querySelector('main.page');
        var nav = document.getElementById('siteNav');
        // Solo en la exportación como sitio web y una sola vez; si no, la página se lee normal.
        if (!principal || !nav || !nav.querySelector('a[href]') || document.querySelector('.win-barra')) {
            if (!document.querySelector('.win-barra')) raiz.classList.remove('win-js');
            return;
        }
        var titulo = principal.querySelector('.package-title');
        var nombre = titulo ? titulo.textContent.trim() : document.title;
        leerPaginas(nav);
        contarVistas();
        construirVentana(pantalla, principal, nav);
        construirBarra(pantalla, nombre);
        construirEscritorio(pantalla);
        construirBloqueo(pantalla);
        piezas.explorador.dataset.nombre = nombre;
        pintarHora();
        window.setInterval(pintarHora, 15000);
        pintarMes();
        pintarRed();
        pintarProgreso();
        aplicarLetra(escalaGuardada());
        moverVentana();
        mostrarVentana(true);
        pintarMaximizada();
        abrirPanel(false);
        escuchar();
        // La página abierta, a la vista en el panel aunque el índice sea largo.
        var activa = nav.querySelector('a.active');
        if (activa && enOrdenador.matches) piezas.panel.scrollTop = Math.max(0, activa.offsetTop - piezas.panel.clientHeight / 2);
        // Las transiciones empiezan cuando ya está todo en su sitio.
        window.requestAnimationFrame(function () { document.body.classList.add('win-lista'); });
    }

    // Después de los manejadores «ready» de eXeLearning, que crean el buscador.
    if (window.jQuery) window.jQuery(iniciar);
    else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
    else iniciar();
})();
