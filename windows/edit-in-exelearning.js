/* SPDX-License-Identifier: AGPL-3.0-or-later
   «Editar en eXeLearning» del ejemplo publicado, como el enlace de los estilos de Ernesto
   Serrano, pero en la barra de tareas: eXeLearning, con su icono, junto a Inicio y al
   Explorador. Abre en eXeLearning en línea el .elpx que publica la web. No forma parte
   del estilo: herramientas/empaquetar.py lo añade solo al HTML del ejemplo. */
window.addEventListener('load', function () {
    var barra = document.querySelector('.win-barra-centro');
    var logotipo = document.querySelector('link[rel="icon"]');
    if (!barra || !logotipo || document.querySelector('.win-editar')) return;
    var enlace = document.createElement('a');
    enlace.className = 'win-tarea win-editar';
    enlace.href = 'https://static.exelearning.dev/?url=https://jjdeharo.github.io/exelearning-estilos/windows/descargas/ecuaciones-segundo-grado.elpx';
    enlace.target = '_blank';
    enlace.rel = 'noopener';
    enlace.setAttribute('aria-label', 'Editar en eXeLearning');
    enlace.title = 'Editar en eXeLearning';
    var icono = document.createElement('span');
    icono.className = 'win-icono';
    icono.setAttribute('aria-hidden', 'true');
    icono.style.backgroundImage = 'url("' + logotipo.href + '")';
    enlace.append(icono);
    barra.append(enlace);
});
