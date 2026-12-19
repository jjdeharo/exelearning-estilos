/*!
 * Consola — estilo de eXeLearning
 * Presenta el recurso como una terminal de Linux: barra de título, el índice
 * como la salida de «tree», cada página abierta desde su prompt y una barra de
 * estado como la de tmux para pasar de una página a otra.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Juan José de Haro (@jjdeharo), 2026.
 */
(function () {
    'use strict';

    var raiz = document.documentElement;
    // Antes del primer pintado, para que la página no aparezca un instante sin la terminal.
    raiz.classList.add('cli-js');

    // Nombre de usuario y de máquina del prompt: neutros, para cualquier recurso.
    var USUARIO = 'aula';
    var MAQUINA = 'exe';

    var TEXTOS = {
        es: { index: 'Índice', previous: 'Anterior', next: 'Siguiente', bar: 'Navegación' },
        ca: { index: 'Índex', previous: 'Anterior', next: 'Següent', bar: 'Navegació' },
        gl: { index: 'Índice', previous: 'Anterior', next: 'Seguinte', bar: 'Navegación' },
        eu: { index: 'Aurkibidea', previous: 'Aurrekoa', next: 'Hurrengoa', bar: 'Nabigazioa' },
        en: { index: 'Index', previous: 'Previous', next: 'Next', bar: 'Navigation' },
    };

    // Mensajes de la terminal. Cada %s se sustituye, en orden, por los valores que se pasan.
    // «usos» es la ayuda de cada orden («ORDEN --help» o «help ORDEN»); su primera línea es el uso.
    var MENSAJES = {
        es: {
            entrada: 'Terminal: escribe una orden y pulsa Intro. Escribe help para ver las órdenes.',
            ayuda: ['Órdenes disponibles:',
                '  ls              lista las páginas de esta carpeta',
                '  cd PÁGINA       abre una página; «cd ..» sube un nivel y «cd» vuelve al inicio',
                '  cd -            vuelve a la página en la que estabas antes',
                '  grep PALABRA    busca una palabra en todo el recurso',
                '  plot FUNCIÓN    dibuja una función: plot [-3:5] x^2-2x-3',
                '  table FUNCIÓN   tabla de valores: table [-3:3] x^2-2x-3',
                '  calc EXPRESIÓN  calcula: calc 2*5^2-50',
                '  factor NÚMERO   descompone en factores primos: factor 60',
                '  echo TEXTO      escribe un texto; para apuntarlo: echo TEXTO >> notas.txt',
                '  nano ARCHIVO    abre un archivo para escribir en él: nano notas.txt',
                '  cat ARCHIVO     muestra un archivo: cat notas.txt',
                '  rm ARCHIVO      borra un archivo: rm notas.txt',
                '  date            dice la fecha y la hora',
                '  clear           borra la terminal',
                '  help            muestra esta ayuda',
                '  man ORDEN       explica cómo se usa una orden',
                'Cada orden explica cómo se usa con --help, por ejemplo plot --help.',
                'Las flechas ↑ y ↓ recuperan las órdenes anteriores; el tabulador completa los nombres.'],
            usos: {
                ls: ['Uso: ls',
                    'Lista las páginas de la carpeta en la que estás.',
                    'Las carpetas acaban en «/» y se abren con cd.'],
                cd: ['Uso: cd PÁGINA',
                    'Abre una página.',
                    '',
                    '  cd PÁGINA   abre esa página de esta carpeta',
                    '  cd ..       sube a la carpeta de arriba',
                    '  cd          vuelve al inicio',
                    '  cd -        vuelve a la página en la que estabas antes',
                    'Escribe el principio del nombre y pulsa el tabulador para completarlo.'],
                grep: ['Uso: grep PALABRA',
                    'Busca una palabra en todas las páginas y muestra dónde aparece.'],
                plot: ['Uso: plot [INTERVALO] FUNCIÓN',
                    'Dibuja la gráfica de una función de x.',
                    '',
                    '  plot x^2-2x-3          entre x = -10 y x = 10',
                    '  plot [-3:5] x^2-2x-3   entre x = -3 y x = 5',
                    '  plot [-3:5] [-5:6] x^2 también fija el alto',
                    '',
                    'Varias funciones, hasta cuatro, separadas por coma y espacio:',
                    '  plot [-3:4] x^2, 2x+3  dibuja las dos y dice dónde se cortan',
                    '',
                    'Se escribe como en la calculadora:',
                    '  potencias  x^2  (o x**2)',
                    '  producto   2x  o  2*x',
                    '  funciones  sqrt(x)  abs(x)  sin(x)  cos(x)',
                    '             tan(x)  ln(x)  log(x)  exp(x)',
                    '  constante  pi',
                    'log es el logaritmo decimal y ln, el neperiano;',
                    'los ángulos van en radianes.',
                    '',
                    'Los puntos «o» son los cortes con el eje X;',
                    'debajo de la gráfica se dicen con números.'],
                calc: ['Uso: calc EXPRESIÓN',
                    'Calcula una expresión y escribe el resultado.',
                    '',
                    '  calc 2*5^2-50      da 0',
                    '  calc sqrt(25)      da 5',
                    '  calc 3^2-2*3-3     comprueba que x = 3 es solución',
                    '',
                    'Se escribe como en plot (plot --help), sin la x.'],
                table: ['Uso: table [INTERVALO] FUNCIÓN',
                    'Escribe la tabla de valores de una función de x.',
                    '',
                    '  table x^2-2x-3           de x = -5 a x = 5',
                    '  table [-3:3] x^2-2x-3    de x = -3 a x = 3',
                    '  table [0:2:0.5] x^2      de 0,5 en 0,5',
                    '  table [-3:3] x^2, 2x+3   dos funciones a la vez',
                    '',
                    'La función se escribe como en plot (plot --help).'],
                factor: ['Uso: factor NÚMERO…',
                    'Descompone números enteros en factores primos.',
                    '',
                    '  factor 60      da 60: 2 2 3 5',
                    '  factor 12 18   descompone los dos'],
                echo: ['Uso: echo TEXTO [>> ARCHIVO]',
                    'Escribe un texto en la terminal o lo apunta en un archivo.',
                    '',
                    '  echo hola                                    escribe hola',
                    '  echo repasar el discriminante >> notas.txt   lo apunta al final de notas.txt',
                    '  date >> notas.txt                            apunta la fecha',
                    '',
                    'También se apunta lo que responden otras órdenes: calc 2*5^2-50 >> notas.txt',
                    'cat notas.txt muestra lo apuntado y permite descargarlo; rm notas.txt lo borra.',
                    'nano notas.txt lo abre para corregirlo o escribir varias líneas.',
                    'Los archivos se guardan solo en este navegador: no se envían a ningún sitio,',
                    'pero los puede leer quien use después este mismo navegador.'],
                nano: ['Uso: nano [ARCHIVO]',
                    'Abre un archivo tuyo para escribir en él; si no existe, lo crea al guardar.',
                    'Sin nombre, abre notas.txt.',
                    '',
                    '  Ctrl+O   guarda (también Ctrl+S)',
                    '  Ctrl+X   sale; si hay texto seleccionado, lo corta',
                    '',
                    'Al pasar de página sigue abierto, con el texto como estaba.',
                    'Con cambios sin guardar, pregunta antes de salir. Si se cierra la pestaña,',
                    'quedan en notas.txt.save y nano ofrece recuperarlos.'],
                cat: ['Uso: cat ARCHIVO',
                    'Muestra un archivo tuyo, como notas.txt, y permite descargarlo.',
                    'Con el nombre de una página del recurso, la abre.',
                    'echo --help explica cómo se toman notas.'],
                rm: ['Uso: rm ARCHIVO',
                    'Borra un archivo tuyo, como notas.txt. No se puede recuperar.',
                    'Las páginas del recurso no se pueden borrar.'],
                date: ['Uso: date',
                    'Dice la fecha y la hora.',
                    '',
                    '  date >> notas.txt   apunta la fecha en tus notas'],
                man: ['Uso: man ORDEN',
                    'Explica cómo se usa una orden, como ORDEN --help.'],
                clear: ['Uso: clear',
                    'Borra lo escrito en la terminal.'],
                help: ['Uso: help [ORDEN]',
                    'Sin nada, lista las órdenes; con una orden, explica cómo se usa.',
                    'También vale ORDEN --help.'],
            },
            noOrden: 'bash: %s: orden no encontrada. Escribe help para ver las órdenes.',
            sinAyuda: '%s: no hay ayuda sobre «%s». Escribe help para ver las órdenes.',
            masAyuda: 'Escribe %s --help para ver cómo se usa.',
            noExiste: 'bash: cd: %s: No existe el archivo o el directorio',
            resultados: '%s: resultados arriba.',
            volver: 'Volver a la página',
            sinResultados: '%s: sin resultados',
            noEntiendo: '%s: no se entiende «%s». Escribe %s --help.',
            faltaAlgo: '%s: la expresión está incompleta. Escribe %s --help.',
            conX: 'calc: calcula números; para usar la x, dibuja la función con plot.',
            noReal: 'calc: el resultado no es un número real',
            infinito: 'calc: división entre cero',
            intervalo: '%s: el intervalo se escribe con dos números de menor a mayor, así: [-3:5]',
            sinValores: 'plot: la función no tiene valores reales entre x = %s y x = %s',
            grafica: 'Gráfica de y = %s entre x = %s y x = %s',
            cortes: '# corta el eje X en %s',
            muchosCortes: '# corta el eje X %s veces entre x = %s y x = %s',
            sinCortes: '# no corta el eje X entre x = %s y x = %s',
            y: 'y',
            sinAnterior: 'bash: cd: todavía no has estado en otra página',
            noExisteArchivo: '%s: %s: No existe el archivo o el directorio',
            guardado: '# guardado en %s; para verlo: cat %s',
            borrado: '# borrado %s',
            yaExiste: 'bash: %s: ya existe. Usa >> para añadir al final, o rm para borrarlo antes.',
            esPagina: '%s: %s: es una página del recurso; usa otro nombre, como notas.txt',
            nombreMal: '%s: %s: el nombre solo puede llevar letras, números, puntos y guiones, como notas.txt',
            sinNombre: 'bash: falta el nombre del archivo, por ejemplo >> notas.txt',
            sinGuardar: 'bash: %s: este navegador no deja guardar archivos',
            noGuarda: '%s: lo que responde esta orden no se puede guardar en un archivo',
            descargar: 'Descargar %s',
            demasiadas: '%s: como mucho, cuatro funciones a la vez',
            decimal: '# «%s» se ha leído como un decimal; para separar dos funciones, deja un espacio después de la coma',
            seCortan: 'se cortan en %s',
            noSeCortan: 'no se cortan entre x = %s y x = %s',
            muchasVeces: 'se cortan en más de ocho puntos entre x = %s y x = %s',
            coinciden: 'son iguales entre x = %s y x = %s',
            paso: 'table: el paso es un número mayor que cero y la tabla tiene como mucho 200 filas',
            indefinido: 'no existe',
            noEntero: 'factor: «%s» no es un entero positivo',
            muyGrande: 'factor: «%s» es demasiado grande',
            misNotas: 'notas.txt',
            nanoTexto: 'Texto de %s',
            nanoModificado: 'Modificado',
            nanoGuardar: 'Guardar',
            nanoSalir: 'Salir',
            nanoCancelar: 'Cancelar',
            si: 'Sí',
            no: 'No',
            teclaSi: 'S',
            teclaNo: 'N',
            nanoPregunta: '¿Guardar los cambios?',
            nanoCambiado: '%s ha cambiado desde que lo abriste. ¿Guardar este texto en su lugar?',
            nanoBorrador: 'La última vez quedaron cambios sin guardar. ¿Recuperarlos? Si no, se borran.',
            nanoGuardado: '[ Guardado en %s ]',
            nanoNuevo: '[ Archivo nuevo ]',
            dias: 'dom lun mar mié jue vie sáb',
            meses: 'ene feb mar abr may jun jul ago sep oct nov dic',
        },
        ca: {
            entrada: 'Terminal: escriu una ordre i prem Retorn. Escriu help per veure les ordres.',
            ayuda: ['Ordres disponibles:',
                '  ls              llista les pàgines d\'aquesta carpeta',
                '  cd PÀGINA       obre una pàgina; «cd ..» puja un nivell i «cd» torna a l\'inici',
                '  cd -            torna a la pàgina on eres abans',
                '  grep PARAULA    cerca una paraula en tot el recurs',
                '  plot FUNCIÓ     dibuixa una funció: plot [-3:5] x^2-2x-3',
                '  table FUNCIÓ    taula de valors: table [-3:3] x^2-2x-3',
                '  calc EXPRESSIÓ  calcula: calc 2*5^2-50',
                '  factor NOMBRE   descompon en factors primers: factor 60',
                '  echo TEXT       escriu un text; per apuntar-lo: echo TEXT >> notes.txt',
                '  nano FITXER     obre un fitxer per escriure-hi: nano notes.txt',
                '  cat FITXER      mostra un fitxer: cat notes.txt',
                '  rm FITXER       esborra un fitxer: rm notes.txt',
                '  date            diu la data i l\'hora',
                '  clear           esborra el terminal',
                '  help            mostra aquesta ajuda',
                '  man ORDRE       explica com s\'usa una ordre',
                'Cada ordre explica com s\'usa amb --help, per exemple plot --help.',
                'Les fletxes ↑ i ↓ recuperen les ordres anteriors; el tabulador completa els noms.'],
            usos: {
                ls: ['Ús: ls',
                    'Llista les pàgines de la carpeta on ets.',
                    'Les carpetes acaben en «/» i s\'obren amb cd.'],
                cd: ['Ús: cd PÀGINA',
                    'Obre una pàgina.',
                    '',
                    '  cd PÀGINA   obre aquesta pàgina de la carpeta',
                    '  cd ..       puja a la carpeta de dalt',
                    '  cd          torna a l\'inici',
                    '  cd -        torna a la pàgina on eres abans',
                    'Escriu el començament del nom i prem el tabulador per completar-lo.'],
                grep: ['Ús: grep PARAULA',
                    'Cerca una paraula en totes les pàgines i mostra on apareix.'],
                plot: ['Ús: plot [INTERVAL] FUNCIÓ',
                    'Dibuixa la gràfica d\'una funció de x.',
                    '',
                    '  plot x^2-2x-3          entre x = -10 i x = 10',
                    '  plot [-3:5] x^2-2x-3   entre x = -3 i x = 5',
                    '  plot [-3:5] [-5:6] x^2 també fixa l\'alçada',
                    '',
                    'Diverses funcions, fins a quatre, separades per coma i espai:',
                    '  plot [-3:4] x^2, 2x+3  dibuixa les dues i diu on es tallen',
                    '',
                    'S\'escriu com a la calculadora:',
                    '  potències  x^2  (o x**2)',
                    '  producte   2x  o  2*x',
                    '  funcions   sqrt(x)  abs(x)  sin(x)  cos(x)',
                    '             tan(x)  ln(x)  log(x)  exp(x)',
                    '  constant   pi',
                    'log és el logaritme decimal i ln, el neperià;',
                    'els angles van en radians.',
                    '',
                    'Els punts «o» són els talls amb l\'eix X;',
                    'sota la gràfica es diuen amb números.'],
                calc: ['Ús: calc EXPRESSIÓ',
                    'Calcula una expressió i escriu el resultat.',
                    '',
                    '  calc 2*5^2-50      dona 0',
                    '  calc sqrt(25)      dona 5',
                    '  calc 3^2-2*3-3     comprova que x = 3 és solució',
                    '',
                    'S\'escriu com a plot (plot --help), sense la x.'],
                table: ['Ús: table [INTERVAL] FUNCIÓ',
                    'Escriu la taula de valors d\'una funció de x.',
                    '',
                    '  table x^2-2x-3           de x = -5 a x = 5',
                    '  table [-3:3] x^2-2x-3    de x = -3 a x = 3',
                    '  table [0:2:0.5] x^2      de 0,5 en 0,5',
                    '  table [-3:3] x^2, 2x+3   dues funcions alhora',
                    '',
                    'La funció s\'escriu com a plot (plot --help).'],
                factor: ['Ús: factor NOMBRE…',
                    'Descompon nombres enters en factors primers.',
                    '',
                    '  factor 60      dona 60: 2 2 3 5',
                    '  factor 12 18   descompon tots dos'],
                echo: ['Ús: echo TEXT [>> FITXER]',
                    'Escriu un text al terminal o l\'apunta en un fitxer.',
                    '',
                    '  echo hola                                    escriu hola',
                    '  echo repassar el discriminant >> notes.txt   ho apunta al final de notes.txt',
                    '  date >> notes.txt                            apunta la data',
                    '',
                    'També s\'apunta el que responen altres ordres: calc 2*5^2-50 >> notes.txt',
                    'cat notes.txt mostra el que has apuntat i permet descarregar-ho; rm notes.txt ho esborra.',
                    'nano notes.txt l\'obre per corregir-lo o escriure-hi diverses línies.',
                    'Els fitxers es desen només en aquest navegador: no s\'envien enlloc,',
                    'però els pot llegir qui faci servir després aquest mateix navegador.'],
                nano: ['Ús: nano [FITXER]',
                    'Obre un fitxer teu per escriure-hi; si no existeix, el crea en desar.',
                    'Sense nom, obre notes.txt.',
                    '',
                    '  Ctrl+O   desa (també Ctrl+S)',
                    '  Ctrl+X   surt; si hi ha text seleccionat, el retalla',
                    '',
                    'En canviar de pàgina continua obert, amb el text com estava.',
                    'Amb canvis sense desar, pregunta abans de sortir. Si es tanca la pestanya,',
                    'queden a notes.txt.save i nano ofereix recuperar-los.'],
                cat: ['Ús: cat FITXER',
                    'Mostra un fitxer teu, com notes.txt, i permet descarregar-lo.',
                    'Amb el nom d\'una pàgina del recurs, l\'obre.',
                    'echo --help explica com es prenen notes.'],
                rm: ['Ús: rm FITXER',
                    'Esborra un fitxer teu, com notes.txt. No es pot recuperar.',
                    'Les pàgines del recurs no es poden esborrar.'],
                date: ['Ús: date',
                    'Diu la data i l\'hora.',
                    '',
                    '  date >> notes.txt   apunta la data a les teves notes'],
                man: ['Ús: man ORDRE',
                    'Explica com s\'usa una ordre, com ORDRE --help.'],
                clear: ['Ús: clear',
                    'Esborra el que hi ha escrit al terminal.'],
                help: ['Ús: help [ORDRE]',
                    'Sense res, llista les ordres; amb una ordre, explica com s\'usa.',
                    'També val ORDRE --help.'],
            },
            noOrden: 'bash: %s: no s\'ha trobat l\'ordre. Escriu help per veure les ordres.',
            sinAyuda: '%s: no hi ha ajuda sobre «%s». Escriu help per veure les ordres.',
            masAyuda: 'Escriu %s --help per veure com s\'usa.',
            noExiste: 'bash: cd: %s: No existeix el fitxer o el directori',
            resultados: '%s: resultats a dalt.',
            volver: 'Torna a la pàgina',
            sinResultados: '%s: cap resultat',
            noEntiendo: '%s: no s\'entén «%s». Escriu %s --help.',
            faltaAlgo: '%s: l\'expressió està incompleta. Escriu %s --help.',
            conX: 'calc: calcula números; per usar la x, dibuixa la funció amb plot.',
            noReal: 'calc: el resultat no és un nombre real',
            infinito: 'calc: divisió entre zero',
            intervalo: '%s: l\'interval s\'escriu amb dos números de menor a major, així: [-3:5]',
            sinValores: 'plot: la funció no té valors reals entre x = %s i x = %s',
            grafica: 'Gràfica de y = %s entre x = %s i x = %s',
            cortes: '# talla l\'eix X a %s',
            muchosCortes: '# talla l\'eix X %s vegades entre x = %s i x = %s',
            sinCortes: '# no talla l\'eix X entre x = %s i x = %s',
            y: 'i',
            sinAnterior: 'bash: cd: encara no has estat en cap altra pàgina',
            noExisteArchivo: '%s: %s: No existeix el fitxer o el directori',
            guardado: '# desat a %s; per veure-ho: cat %s',
            borrado: '# esborrat %s',
            yaExiste: 'bash: %s: ja existeix. Fes servir >> per afegir al final, o rm per esborrar-lo abans.',
            esPagina: '%s: %s: és una pàgina del recurs; fes servir un altre nom, com notes.txt',
            nombreMal: '%s: %s: el nom només pot tenir lletres, números, punts i guions, com notes.txt',
            sinNombre: 'bash: falta el nom del fitxer, per exemple >> notes.txt',
            sinGuardar: 'bash: %s: aquest navegador no deixa desar fitxers',
            noGuarda: '%s: el que respon aquesta ordre no es pot desar en un fitxer',
            descargar: 'Descarrega %s',
            demasiadas: '%s: com a màxim, quatre funcions alhora',
            decimal: '# «%s» s\'ha llegit com un decimal; per separar dues funcions, deixa un espai després de la coma',
            seCortan: 'es tallen a %s',
            noSeCortan: 'no es tallen entre x = %s i x = %s',
            muchasVeces: 'es tallen en més de vuit punts entre x = %s i x = %s',
            coinciden: 'són iguals entre x = %s i x = %s',
            paso: 'table: el pas és un nombre més gran que zero i la taula té com a màxim 200 files',
            indefinido: 'no existeix',
            noEntero: 'factor: «%s» no és un enter positiu',
            muyGrande: 'factor: «%s» és massa gran',
            misNotas: 'notes.txt',
            nanoTexto: 'Text de %s',
            nanoModificado: 'Modificat',
            nanoGuardar: 'Desa',
            nanoSalir: 'Surt',
            nanoCancelar: 'Cancel·la',
            si: 'Sí',
            no: 'No',
            teclaSi: 'S',
            teclaNo: 'N',
            nanoPregunta: 'Vols desar els canvis?',
            nanoCambiado: '%s ha canviat des que el vas obrir. Vols desar aquest text al seu lloc?',
            nanoBorrador: 'L\'última vegada van quedar canvis sense desar. Vols recuperar-los? Si no, s\'esborren.',
            nanoGuardado: '[ Desat a %s ]',
            nanoNuevo: '[ Fitxer nou ]',
            dias: 'dg dl dt dc dj dv ds',
            meses: 'gen febr març abr maig juny jul ag set oct nov des',
        },
        gl: {
            entrada: 'Terminal: escribe unha orde e preme Intro. Escribe help para ver as ordes.',
            ayuda: ['Ordes dispoñibles:',
                '  ls              lista as páxinas deste cartafol',
                '  cd PÁXINA       abre unha páxina; «cd ..» sobe un nivel e «cd» volve ao inicio',
                '  cd -            volve á páxina na que estabas antes',
                '  grep PALABRA    busca unha palabra en todo o recurso',
                '  plot FUNCIÓN    debuxa unha función: plot [-3:5] x^2-2x-3',
                '  table FUNCIÓN   táboa de valores: table [-3:3] x^2-2x-3',
                '  calc EXPRESIÓN  calcula: calc 2*5^2-50',
                '  factor NÚMERO   descompón en factores primos: factor 60',
                '  echo TEXTO      escribe un texto; para apuntalo: echo TEXTO >> notas.txt',
                '  nano FICHEIRO   abre un ficheiro para escribir nel: nano notas.txt',
                '  cat FICHEIRO    amosa un ficheiro: cat notas.txt',
                '  rm FICHEIRO     borra un ficheiro: rm notas.txt',
                '  date            di a data e a hora',
                '  clear           borra o terminal',
                '  help            amosa esta axuda',
                '  man ORDE        explica como se usa unha orde',
                'Cada orde explica como se usa con --help, por exemplo plot --help.',
                'As frechas ↑ e ↓ recuperan as ordes anteriores; o tabulador completa os nomes.'],
            usos: {
                ls: ['Uso: ls',
                    'Lista as páxinas do cartafol no que estás.',
                    'Os cartafoles rematan en «/» e ábrense con cd.'],
                cd: ['Uso: cd PÁXINA',
                    'Abre unha páxina.',
                    '',
                    '  cd PÁXINA   abre esa páxina deste cartafol',
                    '  cd ..       sobe ao cartafol de arriba',
                    '  cd          volve ao inicio',
                    '  cd -        volve á páxina na que estabas antes',
                    'Escribe o comezo do nome e preme o tabulador para completalo.'],
                grep: ['Uso: grep PALABRA',
                    'Busca unha palabra en todas as páxinas e amosa onde aparece.'],
                plot: ['Uso: plot [INTERVALO] FUNCIÓN',
                    'Debuxa a gráfica dunha función de x.',
                    '',
                    '  plot x^2-2x-3          entre x = -10 e x = 10',
                    '  plot [-3:5] x^2-2x-3   entre x = -3 e x = 5',
                    '  plot [-3:5] [-5:6] x^2 tamén fixa o alto',
                    '',
                    'Varias funcións, ata catro, separadas por coma e espazo:',
                    '  plot [-3:4] x^2, 2x+3  debuxa as dúas e di onde se cortan',
                    '',
                    'Escríbese coma na calculadora:',
                    '  potencias  x^2  (ou x**2)',
                    '  produto    2x  ou  2*x',
                    '  funcións   sqrt(x)  abs(x)  sin(x)  cos(x)',
                    '             tan(x)  ln(x)  log(x)  exp(x)',
                    '  constante  pi',
                    'log é o logaritmo decimal e ln, o neperiano;',
                    'os ángulos van en radiáns.',
                    '',
                    'Os puntos «o» son os cortes co eixe X;',
                    'debaixo da gráfica dinse con números.'],
                calc: ['Uso: calc EXPRESIÓN',
                    'Calcula unha expresión e escribe o resultado.',
                    '',
                    '  calc 2*5^2-50      dá 0',
                    '  calc sqrt(25)      dá 5',
                    '  calc 3^2-2*3-3     comproba que x = 3 é solución',
                    '',
                    'Escríbese coma en plot (plot --help), sen a x.'],
                table: ['Uso: table [INTERVALO] FUNCIÓN',
                    'Escribe a táboa de valores dunha función de x.',
                    '',
                    '  table x^2-2x-3           de x = -5 a x = 5',
                    '  table [-3:3] x^2-2x-3    de x = -3 a x = 3',
                    '  table [0:2:0.5] x^2      de 0,5 en 0,5',
                    '  table [-3:3] x^2, 2x+3   dúas funcións á vez',
                    '',
                    'A función escríbese coma en plot (plot --help).'],
                factor: ['Uso: factor NÚMERO…',
                    'Descompón números enteiros en factores primos.',
                    '',
                    '  factor 60      dá 60: 2 2 3 5',
                    '  factor 12 18   descompón os dous'],
                echo: ['Uso: echo TEXTO [>> FICHEIRO]',
                    'Escribe un texto no terminal ou apúntao nun ficheiro.',
                    '',
                    '  echo ola                                    escribe ola',
                    '  echo repasar o discriminante >> notas.txt   apúntao ao final de notas.txt',
                    '  date >> notas.txt                           apunta a data',
                    '',
                    'Tamén se apunta o que responden outras ordes: calc 2*5^2-50 >> notas.txt',
                    'cat notas.txt amosa o apuntado e permite descargalo; rm notas.txt bórrao.',
                    'nano notas.txt ábreo para corrixilo ou escribir varias liñas.',
                    'Os ficheiros gárdanse só neste navegador: non se envían a ningún sitio,',
                    'pero pódeos ler quen use despois este mesmo navegador.'],
                nano: ['Uso: nano [FICHEIRO]',
                    'Abre un ficheiro teu para escribir nel; se non existe, créao ao gardar.',
                    'Sen nome, abre notas.txt.',
                    '',
                    '  Ctrl+O   garda (tamén Ctrl+S)',
                    '  Ctrl+X   sae; se hai texto seleccionado, córtao',
                    '',
                    'Ao pasar de páxina segue aberto, co texto como estaba.',
                    'Con cambios sen gardar, pregunta antes de saír. Se se pecha a lapela,',
                    'quedan en notas.txt.save e nano ofrece recuperalos.'],
                cat: ['Uso: cat FICHEIRO',
                    'Amosa un ficheiro teu, como notas.txt, e permite descargalo.',
                    'Co nome dunha páxina do recurso, ábrea.',
                    'echo --help explica como se toman notas.'],
                rm: ['Uso: rm FICHEIRO',
                    'Borra un ficheiro teu, como notas.txt. Non se pode recuperar.',
                    'As páxinas do recurso non se poden borrar.'],
                date: ['Uso: date',
                    'Di a data e a hora.',
                    '',
                    '  date >> notas.txt   apunta a data nas túas notas'],
                man: ['Uso: man ORDE',
                    'Explica como se usa unha orde, como ORDE --help.'],
                clear: ['Uso: clear',
                    'Borra o escrito no terminal.'],
                help: ['Uso: help [ORDE]',
                    'Sen nada, lista as ordes; cunha orde, explica como se usa.',
                    'Tamén vale ORDE --help.'],
            },
            noOrden: 'bash: %s: non se atopou a orde. Escribe help para ver as ordes.',
            sinAyuda: '%s: non hai axuda sobre «%s». Escribe help para ver as ordes.',
            masAyuda: 'Escribe %s --help para ver como se usa.',
            noExiste: 'bash: cd: %s: Non existe o ficheiro ou o directorio',
            resultados: '%s: resultados arriba.',
            volver: 'Volver á páxina',
            sinResultados: '%s: sen resultados',
            noEntiendo: '%s: non se entende «%s». Escribe %s --help.',
            faltaAlgo: '%s: a expresión está incompleta. Escribe %s --help.',
            conX: 'calc: calcula números; para usar a x, debuxa a función con plot.',
            noReal: 'calc: o resultado non é un número real',
            infinito: 'calc: división entre cero',
            intervalo: '%s: o intervalo escríbese con dous números de menor a maior, así: [-3:5]',
            sinValores: 'plot: a función non ten valores reais entre x = %s e x = %s',
            grafica: 'Gráfica de y = %s entre x = %s e x = %s',
            cortes: '# corta o eixe X en %s',
            muchosCortes: '# corta o eixe X %s veces entre x = %s e x = %s',
            sinCortes: '# non corta o eixe X entre x = %s e x = %s',
            y: 'e',
            sinAnterior: 'bash: cd: aínda non estiveches noutra páxina',
            noExisteArchivo: '%s: %s: Non existe o ficheiro ou o directorio',
            guardado: '# gardado en %s; para velo: cat %s',
            borrado: '# borrado %s',
            yaExiste: 'bash: %s: xa existe. Usa >> para engadir ao final, ou rm para borralo antes.',
            esPagina: '%s: %s: é unha páxina do recurso; usa outro nome, como notas.txt',
            nombreMal: '%s: %s: o nome só pode levar letras, números, puntos e guións, como notas.txt',
            sinNombre: 'bash: falta o nome do ficheiro, por exemplo >> notas.txt',
            sinGuardar: 'bash: %s: este navegador non deixa gardar ficheiros',
            noGuarda: '%s: o que responde esta orde non se pode gardar nun ficheiro',
            descargar: 'Descargar %s',
            demasiadas: '%s: como moito, catro funcións á vez',
            decimal: '# «%s» leuse como un decimal; para separar dúas funcións, deixa un espazo despois da coma',
            seCortan: 'córtanse en %s',
            noSeCortan: 'non se cortan entre x = %s e x = %s',
            muchasVeces: 'córtanse en máis de oito puntos entre x = %s e x = %s',
            coinciden: 'son iguais entre x = %s e x = %s',
            paso: 'table: o paso é un número maior ca cero e a táboa ten como moito 200 filas',
            indefinido: 'non existe',
            noEntero: 'factor: «%s» non é un enteiro positivo',
            muyGrande: 'factor: «%s» é demasiado grande',
            misNotas: 'notas.txt',
            nanoTexto: 'Texto de %s',
            nanoModificado: 'Modificado',
            nanoGuardar: 'Gardar',
            nanoSalir: 'Saír',
            nanoCancelar: 'Cancelar',
            si: 'Si',
            no: 'Non',
            teclaSi: 'S',
            teclaNo: 'N',
            nanoPregunta: 'Gardar os cambios?',
            nanoCambiado: '%s cambiou desde que o abriches. Gardar este texto no seu lugar?',
            nanoBorrador: 'A última vez quedaron cambios sen gardar. Recuperalos? Se non, bórranse.',
            nanoGuardado: '[ Gardado en %s ]',
            nanoNuevo: '[ Ficheiro novo ]',
            dias: 'dom lun mar mér xov ven sáb',
            meses: 'xan feb mar abr mai xuñ xul ago set out nov dec',
        },
        eu: {
            entrada: 'Terminala: idatzi agindu bat eta sakatu Sartu. Idatzi help aginduak ikusteko.',
            ayuda: ['Erabil daitezkeen aginduak:',
                '  ls              karpeta honetako orriak zerrendatzen ditu',
                '  cd ORRIA        orri bat irekitzen du; «cd ..» maila bat igotzen da eta «cd» hasierara itzultzen da',
                '  cd -            lehen zeunden orrira itzultzen da',
                '  grep HITZA      hitz bat bilatzen du baliabide osoan',
                '  plot FUNTZIOA   funtzio bat marrazten du: plot [-3:5] x^2-2x-3',
                '  table FUNTZIOA  balio-taula: table [-3:3] x^2-2x-3',
                '  calc ADIERAZPENA  kalkulatzen du: calc 2*5^2-50',
                '  factor ZENBAKIA  faktore lehenetan deskonposatzen du: factor 60',
                '  echo TESTUA     testu bat idazten du; apuntatzeko: echo TESTUA >> oharrak.txt',
                '  nano FITXATEGIA fitxategi bat irekitzen du bertan idazteko: nano oharrak.txt',
                '  cat FITXATEGIA  fitxategi bat erakusten du: cat oharrak.txt',
                '  rm FITXATEGIA   fitxategi bat ezabatzen du: rm oharrak.txt',
                '  date            data eta ordua esaten ditu',
                '  clear           terminala garbitzen du',
                '  help            laguntza hau erakusten du',
                '  man AGINDUA     agindu bat nola erabili azaltzen du',
                'Agindu bakoitzak --help-ekin azaltzen du nola erabili, adibidez plot --help.',
                '↑ eta ↓ geziek aurreko aginduak berreskuratzen dituzte; tabulagailuak izenak osatzen ditu.'],
            usos: {
                ls: ['Erabilera: ls',
                    'Zauden karpetako orriak zerrendatzen ditu.',
                    'Karpetak «/» ikurrarekin amaitzen dira eta cd-rekin irekitzen dira.'],
                cd: ['Erabilera: cd ORRIA',
                    'Orri bat irekitzen du.',
                    '',
                    '  cd ORRIA    karpeta honetako orri hori irekitzen du',
                    '  cd ..       goiko karpetara igotzen da',
                    '  cd          hasierara itzultzen da',
                    '  cd -        lehen zeunden orrira itzultzen da',
                    'Idatzi izenaren hasiera eta sakatu tabulagailua osatzeko.'],
                grep: ['Erabilera: grep HITZA',
                    'Hitz bat bilatzen du orri guztietan eta non agertzen den erakusten du.'],
                plot: ['Erabilera: plot [TARTEA] FUNTZIOA',
                    'x-ren funtzio baten grafikoa marrazten du.',
                    '',
                    '  plot x^2-2x-3          x = -10 eta x = 10 artean',
                    '  plot [-3:5] x^2-2x-3   x = -3 eta x = 5 artean',
                    '  plot [-3:5] [-5:6] x^2 altuera ere finkatzen du',
                    '',
                    'Hainbat funtzio, lau gehienez, komaz eta zuriunez bereizita:',
                    '  plot [-3:4] x^2, 2x+3  biak marrazten ditu eta non ebakitzen diren esaten du',
                    '',
                    'Kalkulagailuan bezala idazten da:',
                    '  berreturak  x^2  (edo x**2)',
                    '  biderkadura 2x  edo  2*x',
                    '  funtzioak   sqrt(x)  abs(x)  sin(x)  cos(x)',
                    '              tan(x)  ln(x)  log(x)  exp(x)',
                    '  konstantea  pi',
                    'log logaritmo hamartarra da, eta ln, nepertarra;',
                    'angeluak radianetan doaz.',
                    '',
                    '«o» puntuak X ardatzarekiko ebakidurak dira;',
                    'grafikoaren azpian zenbakiekin esaten dira.'],
                calc: ['Erabilera: calc ADIERAZPENA',
                    'Adierazpen bat kalkulatzen du eta emaitza idazten du.',
                    '',
                    '  calc 2*5^2-50      0 ematen du',
                    '  calc sqrt(25)      5 ematen du',
                    '  calc 3^2-2*3-3     x = 3 soluzioa dela egiaztatzen du',
                    '',
                    'plot-en bezala idazten da (plot --help), x gabe.'],
                table: ['Erabilera: table [TARTEA] FUNTZIOA',
                    'x-ren funtzio baten balio-taula idazten du.',
                    '',
                    '  table x^2-2x-3           x = -5etik x = 5era',
                    '  table [-3:3] x^2-2x-3    x = -3tik x = 3ra',
                    '  table [0:2:0.5] x^2      0,5eko urratsekin',
                    '  table [-3:3] x^2, 2x+3   bi funtzio batera',
                    '',
                    'Funtzioa plot-en bezala idazten da (plot --help).'],
                factor: ['Erabilera: factor ZENBAKIA…',
                    'Zenbaki osoak faktore lehenetan deskonposatzen ditu.',
                    '',
                    '  factor 60      60: 2 2 3 5 ematen du',
                    '  factor 12 18   biak deskonposatzen ditu'],
                echo: ['Erabilera: echo TESTUA [>> FITXATEGIA]',
                    'Testu bat terminalean idazten du, edo fitxategi batean apuntatzen du.',
                    '',
                    '  echo kaixo                                         kaixo idazten du',
                    '  echo diskriminatzailea errepasatu >> oharrak.txt   oharrak.txt-ren amaieran apuntatzen du',
                    '  date >> oharrak.txt                                data apuntatzen du',
                    '',
                    'Beste agindu batzuen erantzuna ere apunta daiteke: calc 2*5^2-50 >> oharrak.txt',
                    'cat oharrak.txt-k apuntatutakoa erakusten du eta deskargatzen uzten du; rm oharrak.txt-k ezabatzen du.',
                    'nano oharrak.txt-k ireki egiten du, zuzentzeko edo hainbat lerro idazteko.',
                    'Fitxategiak nabigatzaile honetan bakarrik gordetzen dira: ez dira inora bidaltzen,',
                    'baina gero nabigatzaile hau bera erabiltzen duenak irakur ditzake.'],
                nano: ['Erabilera: nano [FITXATEGIA]',
                    'Zure fitxategi bat irekitzen du bertan idazteko; ez badago, gordetzean sortzen du.',
                    'Izenik gabe, oharrak.txt irekitzen du.',
                    '',
                    '  Ctrl+O   gorde egiten du (Ctrl+S ere bai)',
                    '  Ctrl+X   irten egiten da; testua hautatuta badago, ebaki egiten du',
                    '',
                    'Orriz aldatzean irekita jarraitzen du, testua zegoen bezala.',
                    'Gorde gabeko aldaketak badaude, irten aurretik galdetzen du. Fitxa ixten bada,',
                    'oharrak.txt.save fitxategian geratzen dira, eta nano-k berreskuratzea eskaintzen du.'],
                cat: ['Erabilera: cat FITXATEGIA',
                    'Zure fitxategi bat erakusten du, oharrak.txt adibidez, eta deskargatzen uzten du.',
                    'Baliabideko orri baten izenarekin, orria irekitzen du.',
                    'echo --help aginduak azaltzen du nola hartu oharrak.'],
                rm: ['Erabilera: rm FITXATEGIA',
                    'Zure fitxategi bat ezabatzen du, oharrak.txt adibidez. Ezin da berreskuratu.',
                    'Baliabideko orriak ezin dira ezabatu.'],
                date: ['Erabilera: date',
                    'Data eta ordua esaten ditu.',
                    '',
                    '  date >> oharrak.txt   data zure oharretan apuntatzen du'],
                man: ['Erabilera: man AGINDUA',
                    'Agindu bat nola erabili azaltzen du, AGINDUA --help bezala.'],
                clear: ['Erabilera: clear',
                    'Terminalean idatzitakoa garbitzen du.'],
                help: ['Erabilera: help [AGINDUA]',
                    'Ezer gabe, aginduak zerrendatzen ditu; agindu batekin, nola erabili azaltzen du.',
                    'AGINDUA --help ere balio du.'],
            },
            noOrden: 'bash: %s: ez da agindua aurkitu. Idatzi help aginduak ikusteko.',
            sinAyuda: '%s: ez dago «%s»-ri buruzko laguntzarik. Idatzi help aginduak ikusteko.',
            masAyuda: 'Idatzi %s --help nola erabili ikusteko.',
            noExiste: 'bash: cd: %s: Ez dago halako fitxategi edo direktoriorik',
            resultados: '%s: emaitzak goian.',
            volver: 'Itzuli orrira',
            sinResultados: '%s: ez dago emaitzarik',
            noEntiendo: '%s: ez da ulertzen «%s». Idatzi %s --help.',
            faltaAlgo: '%s: adierazpena osatu gabe dago. Idatzi %s --help.',
            conX: 'calc: zenbakiak kalkulatzen ditu; x erabiltzeko, marraztu funtzioa plot-ekin.',
            noReal: 'calc: emaitza ez da zenbaki erreala',
            infinito: 'calc: zeroz zatitzea',
            intervalo: '%s: tartea bi zenbakirekin idazten da, txikienetik handienera, honela: [-3:5]',
            sinValores: 'plot: funtzioak ez du balio errealik x = %s eta x = %s artean',
            grafica: 'y = %s funtzioaren grafikoa, x = %s eta x = %s artean',
            cortes: '# X ardatza ebakitzen du hemen: %s',
            muchosCortes: '# X ardatza %s aldiz ebakitzen du x = %s eta x = %s artean',
            sinCortes: '# ez du X ardatza ebakitzen x = %s eta x = %s artean',
            y: 'eta',
            sinAnterior: 'bash: cd: oraindik ez zara beste orri batean egon',
            noExisteArchivo: '%s: %s: Ez dago halako fitxategi edo direktoriorik',
            guardado: '# gordeta: %s; ikusteko: cat %s',
            borrado: '# ezabatuta: %s',
            yaExiste: 'bash: %s: badago lehendik ere. Erabili >> amaieran gehitzeko, edo rm aurretik ezabatzeko.',
            esPagina: '%s: %s: baliabideko orri bat da; erabili beste izen bat, oharrak.txt adibidez',
            nombreMal: '%s: %s: izenak letrak, zenbakiak, puntuak eta marratxoak bakarrik izan ditzake, oharrak.txt adibidez',
            sinNombre: 'bash: fitxategiaren izena falta da, adibidez >> oharrak.txt',
            sinGuardar: 'bash: %s: nabigatzaile honek ez du fitxategiak gordetzen uzten',
            noGuarda: '%s: agindu honen erantzuna ezin da fitxategi batean gorde',
            descargar: 'Deskargatu %s',
            demasiadas: '%s: gehienez lau funtzio batera',
            decimal: '# «%s» zenbaki hamartar gisa irakurri da; bi funtzio bereizteko, utzi zuriune bat komaren ondoren',
            seCortan: 'hemen ebakitzen dira: %s',
            noSeCortan: 'ez dira ebakitzen x = %s eta x = %s artean',
            muchasVeces: 'zortzi puntu baino gehiagotan ebakitzen dira x = %s eta x = %s artean',
            coinciden: 'berdinak dira x = %s eta x = %s artean',
            paso: 'table: urratsa zero baino handiagoa da, eta taulak 200 errenkada ditu gehienez',
            indefinido: 'ez da existitzen',
            noEntero: 'factor: «%s» ez da zenbaki oso positiboa',
            muyGrande: 'factor: «%s» handiegia da',
            misNotas: 'oharrak.txt',
            nanoTexto: '%s fitxategiaren testua',
            nanoModificado: 'Aldatuta',
            nanoGuardar: 'Gorde',
            nanoSalir: 'Irten',
            nanoCancelar: 'Utzi',
            si: 'Bai',
            no: 'Ez',
            teclaSi: 'B',
            teclaNo: 'E',
            nanoPregunta: 'Aldaketak gorde?',
            nanoCambiado: '%s aldatu egin da ireki zenuenetik. Testu hau gorde haren ordez?',
            nanoBorrador: 'Azken aldian gorde gabeko aldaketak geratu ziren. Berreskuratu? Bestela, ezabatu egingo dira.',
            nanoGuardado: '[ Gordeta: %s ]',
            nanoNuevo: '[ Fitxategi berria ]',
            dias: 'ig al ar az og or lr',
            meses: 'urt ots mar api mai eka uzt abu ira urr aza abe',
        },
        en: {
            entrada: 'Terminal: type a command and press Enter. Type help to see the commands.',
            ayuda: ['Available commands:',
                '  ls              list the pages in this folder',
                '  cd PAGE         open a page; "cd .." goes up one level and "cd" goes back to the start',
                '  cd -            go back to the page you were on before',
                '  grep WORD       search the whole resource for a word',
                '  plot FUNCTION   draw a function: plot [-3:5] x^2-2x-3',
                '  table FUNCTION  table of values: table [-3:3] x^2-2x-3',
                '  calc EXPRESSION calculate: calc 2*5^2-50',
                '  factor NUMBER   break a number into prime factors: factor 60',
                '  echo TEXT       print a text; to write it down: echo TEXT >> notes.txt',
                '  nano FILE       open a file to write in it: nano notes.txt',
                '  cat FILE        show a file: cat notes.txt',
                '  rm FILE         delete a file: rm notes.txt',
                '  date            print the date and time',
                '  clear           clear the terminal',
                '  help            show this help',
                '  man COMMAND     explain how to use a command',
                'Every command explains how to use it with --help, for example plot --help.',
                'The ↑ and ↓ arrows bring back earlier commands; Tab completes names.'],
            usos: {
                ls: ['Usage: ls',
                    'List the pages in the folder you are in.',
                    'Folders end in "/" and open with cd.'],
                cd: ['Usage: cd PAGE',
                    'Open a page.',
                    '',
                    '  cd PAGE     open that page in this folder',
                    '  cd ..       go up to the folder above',
                    '  cd          go back to the start',
                    '  cd -        go back to the page you were on before',
                    'Type the beginning of the name and press Tab to complete it.'],
                grep: ['Usage: grep WORD',
                    'Search every page for a word and show where it appears.'],
                plot: ['Usage: plot [RANGE] FUNCTION',
                    'Draw the graph of a function of x.',
                    '',
                    '  plot x^2-2x-3          from x = -10 to x = 10',
                    '  plot [-3:5] x^2-2x-3   from x = -3 to x = 5',
                    '  plot [-3:5] [-5:6] x^2 also sets the height',
                    '',
                    'Several functions, up to four, separated by a comma and a space:',
                    '  plot [-3:4] x^2, 2x+3  draws both and says where they cross',
                    '',
                    'Write it as on a calculator:',
                    '  powers     x^2  (or x**2)',
                    '  product    2x  or  2*x',
                    '  functions  sqrt(x)  abs(x)  sin(x)  cos(x)',
                    '             tan(x)  ln(x)  log(x)  exp(x)',
                    '  constant   pi',
                    'log is the common logarithm and ln the natural one;',
                    'angles are in radians.',
                    '',
                    'The "o" points are where it crosses the X axis;',
                    'below the graph they are given as numbers.'],
                calc: ['Usage: calc EXPRESSION',
                    'Calculate an expression and print the result.',
                    '',
                    '  calc 2*5^2-50      gives 0',
                    '  calc sqrt(25)      gives 5',
                    '  calc 3^2-2*3-3     checks that x = 3 is a solution',
                    '',
                    'Written as in plot (plot --help), without x.'],
                table: ['Usage: table [RANGE] FUNCTION',
                    'Print the table of values of a function of x.',
                    '',
                    '  table x^2-2x-3           from x = -5 to x = 5',
                    '  table [-3:3] x^2-2x-3    from x = -3 to x = 3',
                    '  table [0:2:0.5] x^2      in steps of 0.5',
                    '  table [-3:3] x^2, 2x+3   two functions at once',
                    '',
                    'Write the function as in plot (plot --help).'],
                factor: ['Usage: factor NUMBER…',
                    'Break whole numbers into prime factors.',
                    '',
                    '  factor 60      gives 60: 2 2 3 5',
                    '  factor 12 18   does both'],
                echo: ['Usage: echo TEXT [>> FILE]',
                    'Print a text in the terminal or write it down in a file.',
                    '',
                    '  echo hello                                  prints hello',
                    '  echo revise the discriminant >> notes.txt   adds it to the end of notes.txt',
                    '  date >> notes.txt                           writes down the date',
                    '',
                    'You can also save what other commands answer: calc 2*5^2-50 >> notes.txt',
                    'cat notes.txt shows your notes and lets you download them; rm notes.txt deletes them.',
                    'nano notes.txt opens it so you can correct it or write several lines.',
                    'Files are kept only in this browser: they are not sent anywhere,',
                    'but anyone who uses this same browser later can read them.'],
                nano: ['Usage: nano [FILE]',
                    'Open one of your files to write in it; if it does not exist, saving creates it.',
                    'Without a name, it opens notes.txt.',
                    '',
                    '  Ctrl+O   save (Ctrl+S too)',
                    '  Ctrl+X   exit; if there is selected text, cut it',
                    '',
                    'It stays open when you go to another page, with the text as it was.',
                    'With unsaved changes, it asks before closing. If the tab is closed,',
                    'they stay in notes.txt.save and nano offers to recover them.'],
                cat: ['Usage: cat FILE',
                    'Show one of your files, such as notes.txt, and let you download it.',
                    'With the name of a page, open that page.',
                    'echo --help explains how to take notes.'],
                rm: ['Usage: rm FILE',
                    'Delete one of your files, such as notes.txt. It cannot be recovered.',
                    'The pages of the resource cannot be deleted.'],
                date: ['Usage: date',
                    'Print the date and time.',
                    '',
                    '  date >> notes.txt   writes the date in your notes'],
                man: ['Usage: man COMMAND',
                    'Explain how to use a command, like COMMAND --help.'],
                clear: ['Usage: clear',
                    'Clear what is written in the terminal.'],
                help: ['Usage: help [COMMAND]',
                    'On its own, list the commands; with a command, explain how to use it.',
                    'COMMAND --help works too.'],
            },
            noOrden: 'bash: %s: command not found. Type help to see the commands.',
            sinAyuda: '%s: no help on "%s". Type help to see the commands.',
            masAyuda: 'Type %s --help to see how to use it.',
            noExiste: 'bash: cd: %s: No such file or directory',
            resultados: '%s: results above.',
            volver: 'Back to the page',
            sinResultados: '%s: no results',
            noEntiendo: '%s: cannot understand "%s". Type %s --help.',
            faltaAlgo: '%s: the expression is incomplete. Type %s --help.',
            conX: 'calc: calculates numbers; to use x, draw the function with plot.',
            noReal: 'calc: the result is not a real number',
            infinito: 'calc: division by zero',
            intervalo: '%s: write the range as two numbers from lower to higher, like this: [-3:5]',
            sinValores: 'plot: the function has no real values between x = %s and x = %s',
            grafica: 'Graph of y = %s from x = %s to x = %s',
            cortes: '# crosses the X axis at %s',
            muchosCortes: '# crosses the X axis %s times between x = %s and x = %s',
            sinCortes: '# does not cross the X axis between x = %s and x = %s',
            y: 'and',
            sinAnterior: 'bash: cd: you have not been on another page yet',
            noExisteArchivo: '%s: %s: No such file or directory',
            guardado: '# saved in %s; to see it: cat %s',
            borrado: '# deleted %s',
            yaExiste: 'bash: %s: already exists. Use >> to add to the end, or rm to delete it first.',
            esPagina: '%s: %s: is a page of the resource; use another name, such as notes.txt',
            nombreMal: '%s: %s: the name can only have letters, numbers, dots and hyphens, such as notes.txt',
            sinNombre: 'bash: the file name is missing, for example >> notes.txt',
            sinGuardar: 'bash: %s: this browser does not allow saving files',
            noGuarda: '%s: what this command answers cannot be saved in a file',
            descargar: 'Download %s',
            demasiadas: '%s: four functions at once at most',
            decimal: '# "%s" was read as a decimal; to separate two functions, leave a space after the comma',
            seCortan: 'cross at %s',
            noSeCortan: 'do not cross between x = %s and x = %s',
            muchasVeces: 'cross at more than eight points between x = %s and x = %s',
            coinciden: 'are equal between x = %s and x = %s',
            paso: 'table: the step is a number greater than zero and the table has 200 rows at most',
            indefinido: 'undefined',
            noEntero: 'factor: "%s" is not a positive whole number',
            muyGrande: 'factor: "%s" is too large',
            misNotas: 'notes.txt',
            nanoTexto: 'Text of %s',
            nanoModificado: 'Modified',
            nanoGuardar: 'Save',
            nanoSalir: 'Exit',
            nanoCancelar: 'Cancel',
            si: 'Yes',
            no: 'No',
            teclaSi: 'Y',
            teclaNo: 'N',
            nanoPregunta: 'Save the changes?',
            nanoCambiado: '%s has changed since you opened it. Save this text in its place?',
            nanoBorrador: 'There were unsaved changes last time. Recover them? If not, they are deleted.',
            nanoGuardado: '[ Saved in %s ]',
            nanoNuevo: '[ New file ]',
            dias: 'Sun Mon Tue Wed Thu Fri Sat',
            meses: 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec',
        },
    };
    var ORDENES = ['calc', 'cat', 'cd', 'clear', 'date', 'echo', 'factor', 'grep', 'help', 'ls', 'man', 'nano', 'plot', 'rm', 'table'];
    // Las que pueden guardar su respuesta en un archivo con «>>» o «>».
    var CON_RESPUESTA = ['calc', 'cat', 'date', 'echo', 'factor', 'help', 'ls', 'man', 'plot', 'table'];

    var idioma = (raiz.lang || 'es').slice(0, 2);
    var estrecha = window.matchMedia('(max-width: 59.99rem)');
    // La misma condición que en style.css: la ventana tiene alto fijo y se desplaza por dentro.
    var ventanaFija = window.matchMedia('(min-width: 60rem) and (min-height: 30rem)');
    var sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
    var piezas = {};
    // Lo que la terminal necesita saber: el árbol de páginas, la carpeta del recurso y la página abierta.
    var estado = {};

    // Primero las cadenas de eXeLearning, que ya vienen en el idioma del recurso.
    function texto(clave) {
        if (window.$exe_i18n && window.$exe_i18n[clave]) return window.$exe_i18n[clave];
        return (TEXTOS[idioma] || TEXTOS.en)[clave];
    }

    function crear(etiqueta, clase, contenido) {
        var nodo = document.createElement(etiqueta);
        if (clase) nodo.className = clase;
        if (contenido) nodo.textContent = contenido;
        return nodo;
    }

    // «Ecuaciones de segundo grado» → «ecuaciones-de-segundo-grado», como un nombre de carpeta.
    function nombreDeArchivo(titulo) {
        var nombre = titulo
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
        return (nombre || 'pagina').slice(0, 40).replace(/-+$/, '');
    }

    /* ---------- Las páginas como un árbol de carpetas ---------- */

    // Recorre el índice de eXeLearning y anota, para cada página, su nivel y sus antecesoras.
    function leerArbol(nav) {
        var paginas = [];
        (function recorrer(ul, antecesoras) {
            if (!ul) return;
            var elementos = ul.children;
            for (var i = 0; i < elementos.length; i++) {
                var enlace = elementos[i].querySelector(':scope > a');
                if (!enlace) continue;
                var pagina = {
                    enlace: enlace,
                    titulo: enlace.textContent.trim(),
                    antecesoras: antecesoras,
                    ultima: i === elementos.length - 1,
                };
                pagina.nombre = nombreDeArchivo(pagina.titulo);
                pagina.hijas = [];
                if (antecesoras.length) antecesoras[antecesoras.length - 1].hijas.push(pagina);
                paginas.push(pagina);
                recorrer(elementos[i].querySelector(':scope > ul'), antecesoras.concat(pagina));
            }
        })(nav.querySelector(':scope > ul'), []);
        return paginas;
    }

    // La carpeta del recurso: contiene las páginas de primer nivel.
    function carpetaRaiz(paginas, carpeta) {
        return {
            nombre: carpeta,
            raiz: true,
            antecesoras: [],
            hijas: paginas.filter(function (pagina) {
                return !pagina.antecesoras.length;
            }),
        };
    }

    // Ramas de «tree»: «│   » si la antecesora tiene hermanas detrás, «├── » o «└── » en la propia.
    function dibujarRamas(paginas) {
        paginas.forEach(function (pagina) {
            var rama = '';
            pagina.antecesoras.forEach(function (antecesora) {
                rama += antecesora.ultima ? '    ' : '│   ';
            });
            rama += pagina.ultima ? '└── ' : '├── ';
            var dibujo = crear('span', 'cli-rama', rama);
            dibujo.setAttribute('aria-hidden', 'true');
            var titulo = crear('span', 'cli-rama-titulo');
            while (pagina.enlace.firstChild) titulo.append(pagina.enlace.firstChild);
            pagina.enlace.append(dibujo, titulo);
        });
    }

    // Una página con subpáginas es una carpeta, y su contenido, el README.md de esa carpeta.
    // Las demás son archivos dentro de la carpeta de su madre, o en la del recurso.
    function carpetaDe(pagina) {
        if (!pagina) return estado.raiz;
        if (pagina.hijas.length) return pagina;
        return pagina.antecesoras[pagina.antecesoras.length - 1] || estado.raiz;
    }

    function madreDe(carpeta) {
        if (carpeta.raiz) return carpeta;
        return carpeta.antecesoras[carpeta.antecesoras.length - 1] || estado.raiz;
    }

    function rutaDe(carpeta) {
        var partes = ['~', estado.raiz.nombre];
        if (!carpeta.raiz) {
            carpeta.antecesoras.forEach(function (antecesora) {
                partes.push(antecesora.nombre);
            });
            partes.push(carpeta.nombre);
        }
        return partes.join('/');
    }

    function prompt(rutaActual, orden) {
        var linea = crear('p', 'cli-prompt');
        linea.setAttribute('aria-hidden', 'true');
        linea.append(
            crear('span', 'cli-usuario', USUARIO + '@' + MAQUINA),
            crear('span', '', ':'),
            crear('span', 'cli-ruta', rutaActual),
            crear('span', '', '$ ')
        );
        if (orden) linea.append(crear('span', 'cli-orden', orden));
        return linea;
    }

    /* ---------- Las piezas de la ventana ---------- */

    function construirTitulo(pantalla, principal, carpeta) {
        var barra = crear('div', 'cli-titulo');
        var cabecera = principal.querySelector('.package-header');
        if (cabecera) barra.append(cabecera);
        else barra.append(crear('p', 'package-title', USUARIO + '@' + MAQUINA + ': ~/' + carpeta));
        pantalla.prepend(barra);
        piezas.titulo = barra;
    }

    function construirArbol(principal, nav, paginas, carpeta) {
        var arbol = crear('div', 'cli-arbol');
        arbol.id = 'cli-arbol';
        var cabecera = crear('h2', 'cli-arbol-titulo', texto('index'));
        arbol.append(prompt('~/' + carpeta, 'tree'), cabecera, nav);
        dibujarRamas(paginas);
        var buscador = document.getElementById('exe-client-search-form');
        if (buscador) {
            arbol.append(buscador);
            buscador.addEventListener('submit', function () {
                if (estrecha.matches) mostrarArbol(false);
            });
        }
        // Delante de la página, donde lo pone eXeLearning: el índice va primero al tabular.
        principal.before(arbol);
        piezas.arbol = arbol;
    }

    function construirPrompt(principal) {
        var titulo = principal.querySelector('.page-title');
        if (!titulo) return;
        var actual = estado.actual;
        var orden = 'cat ' + (!actual ? 'index.md' : actual.hijas.length ? 'README.md' : actual.nombre + '.md');
        titulo.before(prompt(rutaDe(carpetaDe(actual)), orden));
        construirTerminal(principal);
    }

    /* ---------- La terminal: moverse y buscar (ls, cd, grep) ---------- */

    function mensaje(clave) {
        var lista = MENSAJES[idioma] || MENSAJES.en;
        var cadena = lista[clave];
        if (typeof cadena !== 'string') return cadena;
        var valores = arguments;
        var i = 1;
        // Con una función, lo que escribe quien lee (un «$&», un «%s») se copia tal cual.
        return cadena.replace(/%s/g, function () { return valores[i++]; });
    }

    function escribir(lineas, clase) {
        [].concat(lineas).forEach(function (linea) {
            // Una línea vacía lleva un espacio para que ocupe su alto, como en la terminal.
            // Las que empiezan con sangría (las listas de la ayuda) la conservan al partirse.
            var clases = ['cli-salida-linea', clase, /^ {2}\S/.test(linea) && 'cli-sangrada'].filter(Boolean).join(' ');
            piezas.salida.append(crear('div', clases, String(linea) || ' '));
        });
    }

    // Las entradas de una carpeta, como las muestra «ls»: subcarpetas con «/» y páginas con «.md».
    function entradas(carpeta) {
        var lista = carpeta.raiz ? [] : [{ nombre: 'README.md', pagina: carpeta }];
        carpeta.hijas.forEach(function (pagina) {
            lista.push(pagina.hijas.length
                ? { nombre: pagina.nombre + '/', pagina: pagina, carpeta: true }
                : { nombre: pagina.nombre + '.md', pagina: pagina });
        });
        return lista;
    }

    function ordenLs() {
        var linea = crear('div', 'cli-salida-linea cli-ls');
        entradas(carpetaDe(estado.actual)).forEach(function (entrada) {
            var enlace = crear('a', entrada.carpeta ? 'cli-ls-carpeta' : 'cli-ls-archivo', entrada.nombre);
            enlace.href = entrada.pagina.enlace.href;
            enlace.title = entrada.pagina.titulo;
            linea.append(enlace, ' ');
        });
        Object.keys(leerArchivos()).sort().forEach(function (nombre) {
            linea.append(crear('span', 'cli-ls-propio', nombre), ' ');
        });
        piezas.salida.append(linea);
    }

    // Sigue una ruta («..», «~», «carpeta/página», con o sin «.md») desde la carpeta abierta.
    function resolver(ruta) {
        var nodo = carpetaDe(estado.actual);
        var partes = ruta.split('/');
        for (var i = 0; i < partes.length; i++) {
            var parte = partes[i].replace(/\.md$/i, '');
            if (!parte || parte === '.') continue;
            if (parte === '~' && i === 0) { nodo = estado.raiz; continue; }
            if (parte === '..') { nodo = madreDe(nodo); continue; }
            if (parte === 'README' && !nodo.raiz) continue;
            var buscada = nombreDeArchivo(parte);
            var siguiente = nodo.hijas.filter(function (hija) {
                return hija.nombre === buscada;
            })[0];
            if (!siguiente) return null;
            nodo = siguiente;
        }
        return nodo;
    }

    function abrir(nodo) {
        var pagina = nodo.raiz ? estado.paginas[0] : nodo;
        if (pagina && pagina !== estado.actual) location.href = pagina.enlace.href;
    }

    // «cd -»: la página en la que se estaba antes, se llegara como se llegara a esta. Se guarda en
    // la pestaña. También al volver con el botón «atrás», cuando el navegador no recarga la página.
    function anotarPagina() {
        var clave = 'cli-paginas:' + estado.raiz.nombre;
        var actual = estado.actual ? estado.actual.enlace.href : '';
        if (!actual) return;
        try {
            var paso = JSON.parse(sessionStorage.getItem(clave)) || {};
            if (paso.actual !== actual) paso = { actual: actual, anterior: paso.actual || '' };
            sessionStorage.setItem(clave, JSON.stringify(paso));
            estado.anterior = paso.anterior;
        } catch (error) {
            // Sin almacenamiento, no hay página anterior.
        }
    }

    function ordenCdAnterior() {
        var anterior = estado.paginas.filter(function (pagina) {
            return pagina.enlace.href === estado.anterior;
        })[0];
        if (!anterior) return escribir(mensaje('sinAnterior'), 'cli-error');
        abrir(anterior);
    }

    function ordenCd(argumento) {
        if (!argumento || argumento === '~') return abrir(estado.raiz);
        if (argumento === '-') return ordenCdAnterior();
        var destino = resolver(argumento);
        if (!destino) return escribir(mensaje('noExiste', argumento), 'cli-error');
        abrir(destino);
    }

    // «grep» usa el buscador del recurso; las opciones («-i», «-r»…) se pasan por alto.
    function ordenGrep(argumentos) {
        var palabra = argumentos.filter(function (argumento) {
            return argumento.charAt(0) !== '-';
        }).join(' ').replace(/^["']|["']$/g, '');
        var formulario = document.getElementById('exe-client-search-form');
        var campo = document.getElementById('exe-client-search-text');
        if (!palabra) return uso('grep');
        if (!formulario || !campo) return escribir(mensaje('noOrden', 'grep'), 'cli-error');
        campo.value = palabra;
        if (formulario.requestSubmit) formulario.requestSubmit();
        else formulario.dispatchEvent(new Event('submit', { cancelable: true }));
        var hay = document.querySelector('#exe-client-search-results-list li');
        escribir(mensaje(hay ? 'resultados' : 'sinResultados', palabra));
        // La búsqueda oculta la página; el botón «Ocultar» del buscador la vuelve a mostrar,
        // pero en el móvil está dentro del índice cerrado: la terminal ofrece el mismo paso.
        var ocultar = document.getElementById('exe-client-search-reset');
        if (ocultar) {
            var volver = crear('button', 'cli-volver', mensaje('volver'));
            volver.type = 'button';
            volver.addEventListener('click', function (evento) {
                evento.stopPropagation();
                ocultar.click();
                volver.disabled = true;
                piezas.campo.focus();
            });
            var linea = crear('div', 'cli-salida-linea');
            linea.append(volver);
            piezas.salida.append(linea);
        }
        var resultados = document.getElementById('exe-client-search-results');
        if (hay && resultados) {
            piezas.seguir = false;
            resultados.scrollIntoView({ block: 'start' });
        }
    }

    /* ---------- calc, plot, table y factor: expresiones como en la calculadora ---------- */

    var FUNCIONES = {
        sqrt: Math.sqrt,
        abs: Math.abs,
        sin: Math.sin,
        cos: Math.cos,
        tan: Math.tan,
        ln: Math.log,
        log: Math.log10,
        exp: Math.exp,
    };
    // Los nombres que se reconocen dentro de una palabra: «2xpi» es 2 · x · π.
    var NOMBRES = Object.keys(FUNCIONES).concat(['pi', 'x']).sort(function (a, b) {
        return b.length - a.length;
    });

    // Un fallo de escritura: el símbolo que no se entiende, o nada si la expresión se queda a medias.
    function ErrorDeExpresion(simbolo) {
        this.simbolo = simbolo;
    }

    function trocear(fuente) {
        var fichas = [];
        var patron = /\s*(?:(\d+(?:[.,]\d*)?|[.,]\d+)|([a-zA-Z]+)|(\*\*|[-+*\/^()]))/y;
        var pos = 0;
        fuente = fuente.trim();
        while (pos < fuente.length) {
            patron.lastIndex = pos;
            var trozo = patron.exec(fuente);
            if (!trozo) throw new ErrorDeExpresion(fuente.slice(pos).trim().charAt(0));
            pos = patron.lastIndex;
            if (trozo[1]) {
                fichas.push({ tipo: 'numero', valor: parseFloat(trozo[1].replace(',', '.')) });
            } else if (trozo[2]) {
                var palabra = trozo[2].toLowerCase();
                while (palabra) {
                    var nombre = NOMBRES.filter(function (candidato) {
                        return palabra.indexOf(candidato) === 0;
                    })[0];
                    if (!nombre) throw new ErrorDeExpresion(trozo[2]);
                    fichas.push({ tipo: 'nombre', valor: nombre });
                    palabra = palabra.slice(nombre.length);
                }
            } else {
                fichas.push({ tipo: 'signo', valor: trozo[3] === '**' ? '^' : trozo[3] });
            }
        }
        return fichas;
    }

    // Convierte el texto en una función de x, sin eval: suma, producto (también «2x»),
    // signo, potencia (por la derecha: 2^3^2 = 2^9) y, dentro, números, x, pi y funciones.
    function compilar(fuente) {
        var fichas = trocear(fuente);
        var pos = 0;
        var resultado = { usaX: false };

        function mira(valor) {
            var ficha = fichas[pos];
            return ficha && (valor === undefined || ficha.valor === valor) ? ficha : null;
        }
        function exige(valor) {
            if (!mira(valor)) throw new ErrorDeExpresion(fichas[pos] ? fichas[pos].valor : '');
            pos++;
        }
        function suma() {
            var a = producto();
            while (mira('+') || mira('-')) {
                var resta = fichas[pos++].valor === '-';
                a = (function (izquierda, derecha) {
                    return resta
                        ? function (x) { return izquierda(x) - derecha(x); }
                        : function (x) { return izquierda(x) + derecha(x); };
                })(a, producto());
            }
            return a;
        }
        function producto() {
            var a = signo();
            for (;;) {
                var division = false;
                var b;
                if (mira('*') || mira('/')) {
                    division = fichas[pos++].valor === '/';
                    b = signo();
                } else if (mira() && (mira().tipo !== 'signo' || mira('('))) {
                    b = potencia();
                } else {
                    return a;
                }
                a = (function (izquierda, derecha, dividir) {
                    return dividir
                        ? function (x) { return izquierda(x) / derecha(x); }
                        : function (x) { return izquierda(x) * derecha(x); };
                })(a, b, division);
            }
        }
        function signo() {
            if (mira('-')) {
                pos++;
                var a = signo();
                return function (x) { return -a(x); };
            }
            if (mira('+')) {
                pos++;
                return signo();
            }
            return potencia();
        }
        function potencia() {
            var base = elemento();
            if (!mira('^')) return base;
            pos++;
            var exponente = signo();
            return function (x) { return Math.pow(base(x), exponente(x)); };
        }
        function elemento() {
            var ficha = fichas[pos++];
            if (!ficha) throw new ErrorDeExpresion('');
            if (ficha.tipo === 'numero') return function () { return ficha.valor; };
            if (ficha.valor === 'x') {
                resultado.usaX = true;
                return function (x) { return x; };
            }
            if (ficha.valor === 'pi') return function () { return Math.PI; };
            if (FUNCIONES[ficha.valor]) {
                var funcion = FUNCIONES[ficha.valor];
                exige('(');
                var argumento = suma();
                exige(')');
                return function (x) { return funcion(argumento(x)); };
            }
            if (ficha.valor === '(') {
                var dentro = suma();
                exige(')');
                return dentro;
            }
            throw new ErrorDeExpresion(ficha.valor);
        }

        resultado.f = suma();
        if (pos < fichas.length) throw new ErrorDeExpresion(fichas[pos].valor);
        return resultado;
    }

    // Una expresión mal escrita: dice qué símbolo no se entiende o que falta algo.
    function errorDeExpresion(orden, error) {
        if (!(error instanceof ErrorDeExpresion)) throw error;
        if (error.simbolo) escribir(mensaje('noEntiendo', orden, error.simbolo, orden), 'cli-error');
        else escribir(mensaje('faltaAlgo', orden, orden), 'cli-error');
    }

    // Hasta tres decimales; «≈» si el número se ha redondeado.
    function numero(valor, aproximado) {
        var redondeado = Math.round(valor * 1000) / 1000;
        if (Object.is(redondeado, -0)) redondeado = 0;
        var cadena = String(redondeado);
        if (aproximado && Math.abs(valor - redondeado) > 1e-9) cadena = '≈ ' + cadena;
        return cadena;
    }

    function ordenCalc(expresion) {
        if (!expresion) return uso('calc');
        var compilada;
        try {
            compilada = compilar(expresion);
        } catch (error) {
            return errorDeExpresion('calc', error);
        }
        if (compilada.usaX) return escribir(mensaje('conX'), 'cli-error');
        var valor = compilada.f(0);
        if (isNaN(valor)) return escribir(mensaje('noReal'), 'cli-error');
        if (!isFinite(valor)) return escribir(mensaje('infinito'), 'cli-error');
        // Doce cifras significativas: 0.1+0.2 da 0.3 y no 0.30000000000000004.
        var resultado = Number(valor.toPrecision(12));
        escribir(String(Object.is(resultado, -0) ? 0 : resultado));
    }

    // Un paso «redondo» (1, 2 o 5 por una potencia de 10) cercano al que se pide.
    function pasoRedondo(aproximado) {
        var potencia = Math.pow(10, Math.floor(Math.log10(aproximado)));
        var cociente = aproximado / potencia;
        return (cociente < 1.5 ? 1 : cociente < 3.5 ? 2 : cociente < 7.5 ? 5 : 10) * potencia;
    }

    // Los puntos en los que la función corta el eje X o lo toca: cambios de signo, que se
    // afinan por bisección (descartando asíntotas), y mínimos de |f| que llegan a cero.
    function cortes(f, x0, x1) {
        var muestras = 2000;
        var paso = (x1 - x0) / muestras;
        var xs = [];
        var ys = [];
        for (var i = 0; i <= muestras; i++) {
            xs.push(x0 + i * paso);
            ys.push(f(xs[i]));
        }
        var encontrados = [];
        for (var j = 0; j <= muestras; j++) {
            var ya = ys[j];
            var yb = ys[j + 1];
            if (!isFinite(ya)) continue;
            if (ya === 0) {
                encontrados.push(xs[j]);
            } else if (j < muestras && isFinite(yb) && yb !== 0 && (ya < 0) !== (yb < 0)) {
                var a = xs[j];
                var b = xs[j + 1];
                var fa = ya;
                for (var k = 0; k < 60; k++) {
                    var m = (a + b) / 2;
                    var fm = f(m);
                    if ((fm < 0) === (fa < 0)) { a = m; fa = fm; } else { b = m; }
                }
                var raiz = (a + b) / 2;
                if (Math.abs(f(raiz)) < 1e-6 * Math.max(1, Math.abs(ya), Math.abs(yb))) encontrados.push(raiz);
            } else if (j > 0 && j < muestras && isFinite(ys[j - 1]) && isFinite(yb)
                && Math.abs(ya) < Math.abs(ys[j - 1]) && Math.abs(ya) <= Math.abs(yb)
                && (ys[j - 1] < 0) === (ya < 0) && (yb < 0) === (ya < 0)) {
                var izquierda = xs[j - 1];
                var derecha = xs[j + 1];
                for (var n = 0; n < 100; n++) {
                    var tercio1 = izquierda + (derecha - izquierda) / 3;
                    var tercio2 = derecha - (derecha - izquierda) / 3;
                    if (Math.abs(f(tercio1)) < Math.abs(f(tercio2))) derecha = tercio2; else izquierda = tercio1;
                }
                var toque = (izquierda + derecha) / 2;
                if (Math.abs(f(toque)) < 1e-9) encontrados.push(toque);
            }
        }
        var unicos = [];
        encontrados.sort(function (p, q) { return p - q; }).forEach(function (valor) {
            if (!unicos.length || valor - unicos[unicos.length - 1] > paso) unicos.push(valor);
        });
        return unicos;
    }

    // El alto de la gráfica: del menor al mayor valor, redondeados a un paso redondo. Si hay
    // una asíntota (tan, 1/x), se dejan fuera los valores extremos para que se vea la curva.
    function altoAutomatico(f, x0, x1) {
        var valores = [];
        for (var i = 0; i <= 400; i++) {
            var y = f(x0 + (x1 - x0) * i / 400);
            if (isFinite(y)) valores.push(y);
        }
        if (!valores.length) return null;
        valores.sort(function (a, b) { return a - b; });
        var y0 = valores[0];
        var y1 = valores[valores.length - 1];
        var q05 = valores[Math.floor(valores.length * 0.05)];
        var q95 = valores[Math.floor(valores.length * 0.95)];
        if (q95 > q05 && y1 - y0 > 10 * (q95 - q05)) {
            y0 = q05;
            y1 = q95;
        }
        if (y1 - y0 < 1e-9) {
            y0 -= 1;
            y1 += 1;
        }
        var paso = pasoRedondo((y1 - y0) / 10);
        return [Math.floor(y0 / paso + 1e-9) * paso, Math.ceil(y1 / paso - 1e-9) * paso];
    }

    function claseDeCurva(indice) {
        return indice < 0 ? 'cli-eje' : 'cli-curva' + (indice ? ' cli-curva-' + (indice + 1) : '');
    }

    // Cuántos caracteres caben a lo ancho en la salida de la terminal.
    function caracteresDeAncho() {
        var medida = crear('span', 'cli-salida-linea', '0000000000');
        medida.style.cssText = 'position:absolute;visibility:hidden;white-space:pre';
        piezas.pantalla.append(medida);
        var ancho = medida.getBoundingClientRect().width / 10;
        medida.remove();
        return Math.floor(piezas.pantalla.clientWidth / (ancho || 10));
    }

    // Un carácter por curva. No se usa «#», como en gnuplot, porque aquí empieza los comentarios.
    var TRAZOS = '*@%$';

    // Dibuja las funciones con caracteres, como la terminal «dumb» de gnuplot: ejes con «-», «|» y «+»,
    // cada curva con su carácter y, con «o», los puntos que se señalan (los cortes).
    function dibujarGrafica(funciones, x0, x1, y0, y1, puntos) {
        var filas = 21;
        var dy = (y1 - y0) / (filas - 1);
        var fila = function (y) { return Math.round((y1 - y) / dy); };
        var fila0 = 0 >= y0 && 0 <= y1 ? fila(0) : null;
        var etiquetas = {};
        etiquetas[0] = numero(y1);
        etiquetas[filas - 1] = numero(y0);
        if (fila0 !== null && fila0 > 0 && fila0 < filas - 1) etiquetas[fila0] = '0';
        var margen = Math.max(etiquetas[0].length, etiquetas[filas - 1].length);
        var columnas = Math.max(20, Math.min(71, caracteresDeAncho() - margen - 1));
        var dx = (x1 - x0) / (columnas - 1);
        var columna = function (x) { return Math.round((x - x0) / dx); };
        var columna0 = 0 >= x0 && 0 <= x1 ? columna(0) : null;

        var lienzo = [];
        for (var r = 0; r < filas; r++) {
            lienzo.push([]);
            for (var c = 0; c < columnas; c++) lienzo[r].push(' ');
        }
        var poner = function (r, c, caracter) {
            if (r >= 0 && r < filas && c >= 0 && c < columnas) lienzo[r][c] = caracter;
        };
        if (fila0 !== null) for (var c1 = 0; c1 < columnas; c1++) poner(fila0, c1, '-');
        if (columna0 !== null) for (var r1 = 0; r1 < filas; r1++) poner(r1, columna0, '|');
        if (fila0 !== null && columna0 !== null) poner(fila0, columna0, '+');

        funciones.forEach(function (funcion, numeroDeCurva) {
            var anterior = null;
            var yAnterior = null;
            for (var c2 = 0; c2 < columnas; c2++) {
                var y = funcion.f(x0 + c2 * dx);
                if (!isFinite(y)) {
                    anterior = null;
                    continue;
                }
                var actual = fila(y);
                // Un salto mayor que todo el alto es una asíntota: no se une.
                var unir = anterior !== null && Math.abs(y - yAnterior) <= y1 - y0;
                var desde = unir && actual > anterior + 1 ? anterior + 1 : actual;
                var hasta = unir && actual < anterior - 1 ? anterior - 1 : actual;
                var arriba = Math.max(0, Math.min(desde, hasta));
                var abajo = Math.min(filas - 1, Math.max(desde, hasta));
                for (var r2 = arriba; r2 <= abajo; r2++) poner(r2, c2, TRAZOS.charAt(numeroDeCurva));
                anterior = actual;
                yAnterior = y;
            }
        });
        puntos.forEach(function (punto) { poner(fila(punto.y), columna(punto.x), 'o'); });

        // Marcas del eje X: un paso redondo cada 12 columnas, más o menos, sin que se monten.
        var base = [];
        for (var c3 = 0; c3 < columnas + 4; c3++) base.push(' ');
        var paso = pasoRedondo((x1 - x0) / Math.max(1, columnas / 12));
        var ultima = -2;
        for (var marca = Math.ceil(x0 / paso - 1e-9) * paso; marca <= x1 + 1e-9; marca += paso) {
            var rotulo = numero(marca);
            var inicio = Math.max(0, columna(marca) - (rotulo.length - 1));
            if (inicio <= ultima + 1 || inicio + rotulo.length > base.length) continue;
            for (var i = 0; i < rotulo.length; i++) base[inicio + i] = rotulo.charAt(i);
            ultima = inicio + rotulo.length - 1;
        }

        var dibujo = crear('pre', 'cli-grafica');
        var añadir = function (texto, clase) {
            if (!texto) return;
            dibujo.append(clase ? crear('span', clase, texto) : document.createTextNode(texto));
        };
        lienzo.forEach(function (caracteres, r3) {
            añadir((etiquetas[r3] || '').padStart(margen) + ' ', 'cli-grafica-rotulo');
            // Se agrupan los caracteres seguidos de la misma clase en un solo elemento.
            var linea = caracteres.join('').replace(/\s+$/, '');
            linea.replace(/\*+|@+|%+|\$+|o+|[^*@%$o]+/g, function (tramo) {
                añadir(tramo, tramo.charAt(0) === 'o' ? 'cli-corte' : claseDeCurva(TRAZOS.indexOf(tramo.charAt(0))));
                return tramo;
            });
            añadir('\n');
        });
        añadir(' '.repeat(margen + 1) + base.join('').replace(/\s+$/, ''), 'cli-grafica-rotulo');
        return dibujo;
    }

    // Las funciones van separadas por comas, como en gnuplot, o por punto y coma. Una coma entre
    // dos cifras, sin espacios, es la del decimal: «0,5x» es una sola función.
    function separarFunciones(fuente) {
        var partes = [''];
        for (var i = 0; i < fuente.length; i++) {
            var caracter = fuente.charAt(i);
            var decimal = caracter === ',' && /\d/.test(fuente.charAt(i - 1)) && /\d/.test(fuente.charAt(i + 1));
            if (caracter === ';' || (caracter === ',' && !decimal)) partes.push('');
            else partes[partes.length - 1] += caracter;
        }
        return partes;
    }

    // Lo común a plot y table: los intervalos entre corchetes, como en gnuplot, y las funciones;
    // «y =» o «f(x) =» delante se aceptan y se quitan. Si algo está mal, lo dice y no devuelve nada.
    function leerFunciones(orden, resto, maximoDeRangos, admitePaso) {
        var rangos = [];
        var trozo;
        var patronRango = /^\[([^\]]*)\]\s*/;
        while (rangos.length < maximoDeRangos && (trozo = patronRango.exec(resto))) {
            var limites = trozo[1].split(':');
            var valores;
            try {
                valores = limites.map(function (limite) {
                    var compilada = compilar(limite);
                    return compilada.usaX ? NaN : compilada.f(0);
                });
            } catch (error) {
                valores = [];
            }
            var bien = (valores.length === 2 || (admitePaso && valores.length === 3)) && valores.every(isFinite);
            if (!bien || valores[0] >= valores[1]) {
                escribir(mensaje('intervalo', orden), 'cli-error');
                return null;
            }
            rangos.push(valores);
            resto = resto.slice(trozo[0].length);
        }
        if (!resto.trim()) {
            uso(orden);
            return null;
        }
        var partes = separarFunciones(resto);
        if (partes.length > TRAZOS.length) {
            escribir(mensaje('demasiadas', orden), 'cli-error');
            return null;
        }
        try {
            var funciones = partes.map(function (parte) {
                var expresion = parte.replace(/^\s*(?:y|[a-z]\s*\(\s*x\s*\))\s*=\s*/i, '').trim();
                return { texto: expresion, f: compilar(expresion).f };
            });
            return { rangos: rangos, funciones: funciones };
        } catch (error) {
            errorDeExpresion(orden, error);
            return null;
        }
    }

    // «x^2,2x+3» se entiende como x elevado a 2,2: se avisa, porque lo normal es querer dos funciones.
    function avisarDeDecimal(funciones) {
        funciones.forEach(function (funcion) {
            var dudoso = /\^\s*([1-9]\d*,\d+)/.exec(funcion.texto);
            if (dudoso) escribir(mensaje('decimal', dudoso[1]), 'cli-comentario');
        });
    }

    function enumerar(lista) {
        var ultimo = lista[lista.length - 1];
        return lista.length > 1 ? lista.slice(0, -1).join(', ') + ' ' + mensaje('y') + ' ' + ultimo : ultimo;
    }

    // Los puntos en los que se cortan dos funciones, o «iguales» si coinciden en todo el intervalo.
    function intersecciones(f, g, x0, x1) {
        var comunes = 0;
        var distintos = 0;
        for (var i = 0; i <= 200; i++) {
            var x = x0 + (x1 - x0) * i / 200;
            var a = f(x);
            var b = g(x);
            if (!isFinite(a) || !isFinite(b)) continue;
            if (Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a))) comunes++;
            else distintos++;
        }
        var puntos = comunes && !distintos ? [] : cortes(function (x) { return f(x) - g(x); }, x0, x1);
        return {
            iguales: comunes > 0 && !distintos,
            puntos: puntos.map(function (x) { return { x: x, y: f(x) }; }),
        };
    }

    // Debajo de varias curvas: qué carácter es cada una y dónde se corta cada par.
    function escribirIntersecciones(funciones, pares, x0, x1) {
        funciones.forEach(function (funcion, i) {
            var linea = crear('div', 'cli-salida-linea');
            linea.append(crear('span', claseDeCurva(i), TRAZOS.charAt(i)), ' y = ' + funcion.texto);
            piezas.salida.append(linea);
        });
        pares.forEach(function (par) {
            var frase;
            if (par.iguales) frase = mensaje('coinciden', numero(x0), numero(x1));
            else if (!par.puntos.length) frase = mensaje('noSeCortan', numero(x0), numero(x1));
            else if (par.puntos.length > 8) frase = mensaje('muchasVeces', numero(x0), numero(x1));
            else {
                frase = mensaje('seCortan', enumerar(par.puntos.map(function (punto) {
                    return '(' + numero(punto.x, true) + ', ' + numero(punto.y, true) + ')';
                })));
            }
            var quienes = funciones.length > 2 ? enumerar([par.a.texto, par.b.texto]) + ': ' : '';
            escribir('# ' + quienes + frase, 'cli-comentario');
        });
    }

    function escribirCortes(raices, x0, x1) {
        var resumen;
        if (!raices.length) {
            resumen = mensaje('sinCortes', numero(x0), numero(x1));
        } else if (raices.length > 8) {
            resumen = mensaje('muchosCortes', raices.length, numero(x0), numero(x1));
        } else {
            resumen = mensaje('cortes', enumerar(raices.map(function (raiz) {
                var valor = numero(raiz, true);
                return 'x ' + (valor.indexOf('≈') === 0 ? valor : '= ' + valor);
            })));
        }
        escribir(resumen, 'cli-comentario');
    }

    // «plot [x0:x1] [y0:y1] FUNCIÓN, FUNCIÓN…», como en gnuplot.
    function ordenPlot(resto) {
        var leido = leerFunciones('plot', resto, 2);
        if (!leido) return;
        var funciones = leido.funciones;
        var x0 = leido.rangos[0] ? leido.rangos[0][0] : -10;
        var x1 = leido.rangos[0] ? leido.rangos[0][1] : 10;
        var alto = leido.rangos[1];
        if (!alto) {
            // El alto que necesita cada una; el de la gráfica las contiene a todas.
            var altos = funciones.map(function (funcion) {
                return altoAutomatico(funcion.f, x0, x1);
            }).filter(Boolean);
            if (!altos.length) return escribir(mensaje('sinValores', numero(x0), numero(x1)), 'cli-error');
            alto = [
                Math.min.apply(null, altos.map(function (par) { return par[0]; })),
                Math.max.apply(null, altos.map(function (par) { return par[1]; })),
            ];
        }
        var raices = [];
        var pares = [];
        var puntos = [];
        if (funciones.length === 1) {
            raices = cortes(funciones[0].f, x0, x1);
            puntos = raices.map(function (x) { return { x: x, y: 0 }; });
        } else {
            funciones.forEach(function (a, i) {
                funciones.slice(i + 1).forEach(function (b) {
                    var par = intersecciones(a.f, b.f, x0, x1);
                    par.a = a;
                    par.b = b;
                    pares.push(par);
                    // Si se solapan en un tramo, los puntos taparían las curvas.
                    if (par.puntos.length <= 40) puntos = puntos.concat(par.puntos);
                });
            });
        }
        var dibujo = dibujarGrafica(funciones, x0, x1, alto[0], alto[1], puntos);
        var nombres = funciones.map(function (funcion) { return funcion.texto; }).join(', y = ');
        dibujo.setAttribute('role', 'img');
        dibujo.setAttribute('aria-label', mensaje('grafica', nombres, numero(x0), numero(x1)));
        piezas.salida.append(dibujo);
        if (funciones.length === 1) escribirCortes(raices, x0, x1);
        else escribirIntersecciones(funciones, pares, x0, x1);
        avisarDeDecimal(funciones);
    }

    // «table [x0:x1:paso] FUNCIÓN, FUNCIÓN…»: la tabla de valores. Sin paso, de 1 en 1, o el paso
    // redondo que deje unas diez filas si el intervalo es muy corto o muy largo.
    function ordenTable(resto) {
        var leido = leerFunciones('table', resto, 1, true);
        if (!leido) return;
        var rango = leido.rangos[0] || [-5, 5];
        var largo = rango[1] - rango[0];
        var paso = rango.length === 3 ? rango[2] : largo >= 3 && largo <= 20 ? 1 : pasoRedondo(largo / 10);
        var filas = Math.floor(largo / paso + 1e-9) + 1;
        if (!(paso > 0) || filas > 200) return escribir(mensaje('paso'), 'cli-error');
        var funciones = leido.funciones;
        var cabecera = ['x'].concat(funciones.map(function (funcion) {
            return funciones.length > 1 ? funcion.texto : 'y';
        }));
        var datos = [cabecera];
        for (var i = 0; i < filas; i++) {
            var x = Number((rango[0] + i * paso).toPrecision(12));
            if (Math.abs(x) < paso * 1e-9) x = 0;
            datos.push([numero(x, true)].concat(funciones.map(function (funcion) {
                var y = funcion.f(x);
                return isFinite(y) ? numero(y, true) : mensaje('indefinido');
            })));
        }
        var tabla = crear('table', 'cli-tabla');
        tabla.setAttribute('aria-label', funciones.map(function (funcion) { return 'y = ' + funcion.texto; }).join(', '));
        var partes = [crear('thead'), crear('tbody')];
        datos.forEach(function (fila, f) {
            var tr = crear('tr');
            fila.forEach(function (valor, c) {
                var celda = crear(f && c ? 'td' : 'th', '', valor);
                if (!f || !c) celda.scope = f ? 'row' : 'col';
                tr.append(celda);
            });
            partes[f ? 1 : 0].append(tr);
        });
        tabla.append(partes[0], partes[1]);
        // Como texto, para guardarla en un archivo: columnas alineadas por la derecha.
        var anchos = cabecera.map(function (nombre, c) {
            return Math.max.apply(null, datos.map(function (fila) { return fila[c].length; }));
        });
        tabla.cliTexto = datos.map(function (fila) {
            return fila.map(function (valor, c) { return valor.padStart(anchos[c]); }).join('  ');
        }).join('\n');
        piezas.salida.append(tabla);
        avisarDeDecimal(funciones);
    }

    // «factor 60» → «60: 2 2 3 5», como en Linux.
    function ordenFactor(argumentos) {
        if (!argumentos.length) return uso('factor');
        argumentos.forEach(function (argumento) {
            var resto = /^\+?\d+$/.test(argumento) ? Number(argumento) : 0;
            if (!resto) return escribir(mensaje('noEntero', argumento), 'cli-error');
            if (resto > Number.MAX_SAFE_INTEGER) return escribir(mensaje('muyGrande', argumento), 'cli-error');
            var linea = resto + ':';
            // 2, 3 y, desde 5, solo los de la forma 6k ± 1.
            for (var primo = 2, salto = 2; primo * primo <= resto;) {
                if (resto % primo === 0) {
                    linea += ' ' + primo;
                    resto /= primo;
                } else if (primo < 5) {
                    primo += primo === 2 ? 1 : 2;
                } else {
                    primo += salto;
                    salto = 6 - salto;
                }
            }
            escribir(resto > 1 ? linea + ' ' + resto : linea);
        });
    }

    /* ---------- Notas: echo, cat, rm y date, con «>>» para guardar ---------- */

    // Los archivos de quien lee se guardan en su navegador (localStorage), uno por recurso. La clave
    // es la carpeta del recurso y no su dirección, que en un Moodle cambia al actualizarlo.
    function leerArchivos() {
        try {
            var guardados = JSON.parse(localStorage.getItem('cli-archivos:' + estado.raiz.nombre));
            return guardados && typeof guardados === 'object' ? guardados : {};
        } catch (error) {
            return {};
        }
    }

    function guardarArchivos(archivos) {
        try {
            localStorage.setItem('cli-archivos:' + estado.raiz.nombre, JSON.stringify(archivos));
            return true;
        } catch (error) {
            return false;
        }
    }

    function tiene(archivos, nombre) {
        return Object.prototype.hasOwnProperty.call(archivos, nombre);
    }

    // Si el nombre no sirve para un archivo, lo dice.
    function nombreValido(quien, nombre, archivos) {
        var fallo = !/^[\p{L}\p{N}][\p{L}\p{N}_.-]{0,59}$/u.test(nombre) ? 'nombreMal'
            : !tiene(archivos, nombre) && resolver(nombre) ? 'esPagina' : '';
        if (fallo) escribir(mensaje(fallo, quien, nombre), 'cli-error');
        return !fallo;
    }

    // Separa «orden >> archivo» u «orden > archivo». No lo son «x > 3», una flecha («->», «=>»)
    // ni lo que va entre comillas: es más fácil que sean parte de una nota.
    function leerRedireccion(linea) {
        if (/[^>]>>\s*$/.test(linea)) return { falta: true };
        var trozos = /^(.*?[^>])(>>?)\s*([^\s>]+)\s*$/.exec(linea);
        if (!trozos || !/^[\p{L}_.~/]/u.test(trozos[3]) || /["'”»]$/.test(trozos[3])) return null;
        if (trozos[2] === '>' && /[-=]$/.test(trozos[1])) return null;
        return { orden: trozos[1], añade: trozos[2] === '>>', archivo: trozos[3] };
    }

    // Da la orden con la salida desviada y guarda lo que responde. Un error se queda en la
    // pantalla, como el de bash, y entonces no se guarda nada.
    function guardarRespuesta(redireccion) {
        var nombre = redireccion.archivo;
        var orden = redireccion.orden.trim().split(/\s+/)[0];
        var archivos = leerArchivos();
        if (ORDENES.indexOf(orden) < 0) return interpretar(redireccion.orden);
        if (CON_RESPUESTA.indexOf(orden) < 0) return escribir(mensaje('noGuarda', orden), 'cli-error');
        if (!nombreValido('bash', nombre, archivos)) return;
        if (!redireccion.añade && tiene(archivos, nombre)) return escribir(mensaje('yaExiste', nombre), 'cli-error');

        var desvio = crear('div');
        piezas.salida = desvio;
        try {
            interpretar(redireccion.orden);
        } finally {
            piezas.salida = piezas.pantalla;
        }
        if (desvio.querySelector('.cli-error, .cli-uso')) {
            piezas.salida.append.apply(piezas.salida, desvio.childNodes);
            return;
        }
        var respuesta = [].map.call(desvio.children, function (nodo) {
            return (nodo.cliTexto || nodo.textContent).replace(/[ \t]+$/gm, '') + '\n';
        }).join('');
        archivos[nombre] = (tiene(archivos, nombre) ? archivos[nombre] : '') + respuesta;
        if (guardarArchivos(archivos)) escribir(mensaje('guardado', nombre, nombre), 'cli-comentario');
        else escribir(mensaje('sinGuardar', nombre), 'cli-error');
    }

    // Las comillas que abren y cierran palabras se quitan, como en bash; un apóstrofo se queda.
    function ordenEcho(resto) {
        escribir(resto.replace(/(^|\s)(["'])(.*?)\2(?=\s|$)/g, '$1$3'));
    }

    function ordenCat(argumentos) {
        if (!argumentos.length) return uso('cat');
        var archivos = leerArchivos();
        argumentos.forEach(function (argumento) {
            if (tiene(archivos, argumento)) {
                escribir(archivos[argumento].replace(/\n$/, '').split('\n'));
                if (piezas.salida === piezas.pantalla) escribirDescarga(argumento, archivos[argumento]);
                return;
            }
            var pagina = resolver(argumento);
            if (!pagina) return escribir(mensaje('noExisteArchivo', 'cat', argumento), 'cli-error');
            if (piezas.salida !== piezas.pantalla) return escribir(mensaje('esPagina', 'cat', argumento), 'cli-error');
            if (pagina !== estado.actual) return abrir(pagina);
            piezas.seguir = false;
            document.querySelector('.page-title').scrollIntoView({ block: 'start' });
        });
    }

    // Detrás del archivo, un enlace para descargarlo: lo que se guarda en el navegador se puede perder.
    function escribirDescarga(nombre, contenido) {
        var boton = crear('button', 'cli-volver', mensaje('descargar', nombre));
        boton.type = 'button';
        boton.addEventListener('click', function () {
            var enlace = crear('a');
            enlace.href = URL.createObjectURL(new Blob([contenido], { type: 'text/plain;charset=utf-8' }));
            enlace.download = nombre;
            document.body.append(enlace);
            enlace.click();
            enlace.remove();
            setTimeout(function () { URL.revokeObjectURL(enlace.href); }, 1000);
        });
        var linea = crear('div', 'cli-salida-linea');
        linea.append(boton);
        piezas.salida.append(linea);
    }

    function ordenRm(argumentos) {
        if (!argumentos.length) return uso('rm');
        var archivos = leerArchivos();
        argumentos.forEach(function (nombre) {
            if (!tiene(archivos, nombre)) {
                return escribir(mensaje(resolver(nombre) ? 'esPagina' : 'noExisteArchivo', 'rm', nombre), 'cli-error');
            }
            delete archivos[nombre];
            if (guardarArchivos(archivos)) escribir(mensaje('borrado', nombre), 'cli-comentario');
            else escribir(mensaje('sinGuardar', nombre), 'cli-error');
        });
    }

    // «sáb 19 dic 2026 12:30:00 CET». Los nombres son propios: no todos los navegadores traen los
    // del gallego y el euskera.
    function ordenDate(argumentos) {
        if (argumentos.length) return uso('date');
        var ahora = new Date();
        var dia = mensaje('dias').split(' ')[ahora.getDay()];
        var mes = mensaje('meses').split(' ')[ahora.getMonth()];
        var fecha = idioma === 'eu'
            ? [ahora.getFullYear(), mes, ahora.getDate(), dia]
            : [dia, ahora.getDate(), mes, ahora.getFullYear()];
        fecha.push([ahora.getHours(), ahora.getMinutes(), ahora.getSeconds()].map(pad).join(':'));
        try {
            new Intl.DateTimeFormat('es', { timeZoneName: 'short' }).formatToParts(ahora).forEach(function (parte) {
                if (parte.type === 'timeZoneName') fecha.push(parte.value);
            });
        } catch (error) {
            // Sin el nombre del huso, la hora se entiende igual.
        }
        escribir(fecha.join(' '));
    }

    /* ---------- nano: un editor para las notas ---------- */

    // Un archivo termina en salto de línea, como en Linux; en el editor no se ve.
    function sinSaltoFinal(contenido) {
        return contenido.replace(/\n$/, '');
    }

    function ordenNano(argumentos) {
        if (argumentos.length > 1) return uso('nano');
        var nombre = argumentos[0] || mensaje('misNotas');
        var archivos = leerArchivos();
        if (nombreValido('nano', nombre, archivos)) abrirNano(nombre, archivos);
    }

    // El editor va debajo de la página, como una división de tmux: en la ventana ancha se lee
    // mientras se escribe. Mientras está abierto, la terminal está ocupada y no hay prompt.
    // «previo» es el editor que estaba abierto en la página de la que se viene (recuperarNano).
    function abrirNano(nombre, archivos, previo) {
        var nano = {
            nombre: nombre,
            // Lo que hay guardado, para saber si el texto ha cambiado y si lo ha cambiado otra pestaña.
            guardado: tiene(archivos, nombre) ? archivos[nombre] : null,
            borrador: false,
            respuestas: null,
        };
        nano.nodo = crear('section', 'cli-nano');
        nano.nodo.setAttribute('aria-label', 'nano ' + nombre);
        var titulo = crear('div', 'cli-nano-titulo');
        nano.estado = crear('span', 'cli-nano-estado');
        titulo.append(crear('span', 'cli-nano-programa', 'nano'), crear('span', 'cli-nano-nombre', nombre), nano.estado);
        nano.texto = crear('textarea', 'cli-nano-texto');
        nano.texto.setAttribute('aria-label', mensaje('nanoTexto', nombre));
        // Al volver «atrás», que el navegador no ponga el texto que había entonces: vale el último.
        nano.texto.setAttribute('autocomplete', 'off');
        nano.texto.value = sinSaltoFinal(nano.guardado || '');
        nano.mensaje = crear('p', 'cli-nano-mensaje');
        nano.mensaje.id = 'cli-nano-mensaje';
        nano.mensaje.setAttribute('role', 'status');
        nano.teclas = crear('div', 'cli-nano-teclas');
        nano.nodo.append(titulo, nano.texto, nano.mensaje, nano.teclas);
        nano.texto.addEventListener('input', function () {
            nano.mensaje.textContent = '';
            marcarModificado();
            // A cada cambio, y no solo al salir: al ir «atrás», Chrome enseña la página guardada
            // antes de que esta reciba «pagehide».
            anotarNano();
        });
        nano.nodo.addEventListener('keydown', teclaDeNano);

        piezas.nano = nano;
        piezas.formulario.hidden = true;
        document.querySelector('.exe-web-site main.page').after(nano.nodo);
        ponerTeclas();
        if (previo) seguirEnNano(previo, archivos);
        else escribirAlFinal();
        if (previo && modificado()) return;
        if (tiene(archivos, nombre + '.save')) {
            preguntar(mensaje('nanoBorrador'), function () {
                nano.borrador = true;
                nano.texto.value = sinSaltoFinal(archivos[nombre + '.save']);
                marcarModificado();
                escribirAlFinal();
            }, function () {
                quitarBorrador();
            }, null, Boolean(previo));
        } else if (nano.guardado === null) {
            nano.mensaje.textContent = mensaje('nanoNuevo');
        }
    }

    // Sin llevar el foco ni mover la página: se ha pasado a otra para leerla. Lo que se teclee va
    // al editor, donde estaba el cursor (escribirEnTerminal).
    function seguirEnNano(previo, archivos) {
        var nano = piezas.nano;
        if (previo.texto !== sinSaltoFinal(previo.guardado || '')) {
            nano.texto.value = previo.texto;
            nano.guardado = previo.guardado;
            nano.borrador = tiene(archivos, nano.nombre + '.save');
        }
        nano.texto.setSelectionRange(previo.inicio, previo.fin);
        nano.texto.scrollTop = previo.desplazado;
        marcarModificado();
    }

    function escribirAlFinal() {
        var campo = piezas.nano.texto;
        campo.focus();
        campo.setSelectionRange(campo.value.length, campo.value.length);
        campo.scrollTop = campo.scrollHeight;
        enseñarNano();
    }

    // En la ventana ancha el editor está siempre a la vista; en las demás, al final de la página.
    function enseñarNano() {
        if (!ventanaFija.matches) piezas.nano.nodo.scrollIntoView({ block: 'end', behavior: 'instant' });
    }

    function modificado() {
        return piezas.nano.texto.value !== sinSaltoFinal(piezas.nano.guardado || '');
    }

    function marcarModificado() {
        piezas.nano.estado.textContent = modificado() ? mensaje('nanoModificado') : '';
    }

    // Los atajos de la última línea de nano, que también se pueden pulsar.
    function tecla(atajo, rotulo, accion) {
        var boton = crear('button', 'cli-nano-tecla');
        boton.type = 'button';
        var signo = crear('span', 'cli-nano-atajo', atajo);
        signo.setAttribute('aria-hidden', 'true');
        boton.append(signo, ' ' + rotulo);
        boton.setAttribute('aria-keyshortcuts', atajo.replace('^', 'Control+'));
        boton.addEventListener('click', accion);
        piezas.nano.teclas.append(boton);
        return boton;
    }

    function ponerTeclas() {
        piezas.nano.teclas.textContent = '';
        tecla('^O', mensaje('nanoGuardar'), function () {
            guardarNano(function () { piezas.nano.texto.focus(); });
        });
        tecla('^X', mensaje('nanoSalir'), salirDeNano);
    }

    // Una pregunta en la línea de mensajes, como las de nano: se contesta con la letra o con su botón.
    // Con «sinFoco», la pregunta espera a que se vaya a ella.
    function preguntar(pregunta, siSi, siNo, siCancela, sinFoco) {
        var nano = piezas.nano;
        var responder = function (accion) {
            return function () {
                nano.respuestas = null;
                nano.texto.readOnly = false;
                nano.mensaje.textContent = '';
                ponerTeclas();
                nano.texto.focus();
                accion();
            };
        };
        nano.mensaje.textContent = pregunta;
        nano.texto.readOnly = true;
        nano.teclas.textContent = '';
        nano.respuestas = { si: responder(siSi), no: responder(siNo) };
        var botones = [
            tecla(mensaje('teclaSi'), mensaje('si'), nano.respuestas.si),
            tecla(mensaje('teclaNo'), mensaje('no'), nano.respuestas.no),
        ];
        if (siCancela) {
            nano.respuestas.cancela = responder(siCancela);
            botones.push(tecla('^C', mensaje('nanoCancelar'), nano.respuestas.cancela));
        }
        botones.forEach(function (boton) { boton.setAttribute('aria-describedby', nano.mensaje.id); });
        if (sinFoco) return;
        botones[0].focus();
        enseñarNano();
    }

    function teclaDeNano(evento) {
        var nano = piezas.nano;
        if (!nano || evento.isComposing || evento.altKey) return;
        var pulsada = evento.key.toLowerCase();
        var control = evento.ctrlKey && !evento.metaKey && !evento.shiftKey;
        var accion = null;
        if (nano.respuestas) {
            if (evento.key === 'Escape' || (control && pulsada === 'c')) accion = nano.respuestas.cancela;
            else if (evento.ctrlKey || evento.metaKey) return;
            else if (pulsada === mensaje('teclaSi').toLowerCase()) accion = nano.respuestas.si;
            else if (pulsada === mensaje('teclaNo').toLowerCase()) accion = nano.respuestas.no;
        } else if ((control && pulsada === 'o') || ((control || evento.metaKey) && pulsada === 's')) {
            accion = guardarNano;
        } else if (control && pulsada === 'x' && nano.texto.selectionStart === nano.texto.selectionEnd) {
            // Con texto seleccionado, Ctrl+X corta, como en cualquier otro campo.
            accion = salirDeNano;
        }
        if (!accion) return;
        evento.preventDefault();
        accion();
    }

    function quitarBorrador() {
        var archivos = leerArchivos();
        if (!tiene(archivos, piezas.nano.nombre + '.save')) return;
        delete archivos[piezas.nano.nombre + '.save'];
        guardarArchivos(archivos);
        piezas.nano.borrador = false;
    }

    // «despues» se llama solo si se ha guardado.
    function guardarNano(despues) {
        var nano = piezas.nano;
        var archivos = leerArchivos();
        var hay = tiene(archivos, nano.nombre) ? archivos[nano.nombre] : null;
        var escribirArchivo = function () {
            var contenido = nano.texto.value && nano.texto.value + '\n';
            archivos = leerArchivos();
            archivos[nano.nombre] = contenido;
            delete archivos[nano.nombre + '.save'];
            if (!guardarArchivos(archivos)) {
                nano.mensaje.textContent = mensaje('sinGuardar', nano.nombre).replace('bash', 'nano');
                return;
            }
            nano.guardado = contenido;
            nano.borrador = false;
            marcarModificado();
            nano.mensaje.textContent = mensaje('nanoGuardado', nano.nombre);
            if (despues) despues();
        };
        if (hay !== null && hay !== nano.guardado) {
            preguntar(mensaje('nanoCambiado', nano.nombre), escribirArchivo, function () {});
        } else {
            escribirArchivo();
        }
    }

    function salirDeNano() {
        if (!modificado()) return cerrarNano();
        preguntar(mensaje('nanoPregunta'), function () {
            guardarNano(cerrarNano);
        }, function () {
            quitarBorrador();
            cerrarNano();
        }, function () {});
    }

    function cerrarNano() {
        quitarNano();
        anotarNano();
        // En la ventana ancha se estaba leyendo: la página se queda donde estaba.
        piezas.campo.focus({ preventScroll: ventanaFija.matches });
    }

    function quitarNano() {
        piezas.nano.nodo.remove();
        piezas.nano = null;
        piezas.formulario.hidden = false;
    }

    // El editor sigue abierto al pasar de página: se anota en la pestaña (sessionStorage) lo que
    // hace falta para dejarlo igual en la siguiente.
    function anotarNano() {
        var nano = piezas.nano;
        var clave = 'cli-nano:' + estado.raiz.nombre;
        try {
            if (!nano) return sessionStorage.removeItem(clave);
            sessionStorage.setItem(clave, JSON.stringify({
                nombre: nano.nombre,
                guardado: nano.guardado,
                texto: nano.texto.value,
                inicio: nano.texto.selectionStart,
                fin: nano.texto.selectionEnd,
                desplazado: nano.texto.scrollTop,
            }));
        } catch (error) {
            // Sin almacenamiento, se cierra al pasar de página; los cambios quedan en «.save».
        }
    }

    // También al volver con el botón «atrás», cuando el navegador enseña la página como se dejó:
    // vale lo último que se hizo con el editor, no lo que había entonces.
    function recuperarNano() {
        var previo = null;
        try {
            previo = JSON.parse(sessionStorage.getItem('cli-nano:' + estado.raiz.nombre));
        } catch (error) {
            // Sin almacenamiento, no hay nada que recuperar.
        }
        if (piezas.nano) quitarNano();
        if (previo && typeof previo.nombre === 'string' && typeof previo.texto === 'string') {
            abrirNano(previo.nombre, leerArchivos(), previo);
        }
    }

    function dejarPagina() {
        guardarBorrador();
        anotarNano();
    }

    // Al dejar la página con cambios, el texto queda en «notas.txt.save», como hace nano cuando se
    // cierra de golpe. También al ocultarla: un móvil puede cerrarla después sin avisar.
    function guardarBorrador() {
        var nano = piezas.nano;
        if (!nano || (!modificado() && !nano.borrador)) return;
        if (!modificado()) return quitarBorrador();
        var archivos = leerArchivos();
        archivos[nano.nombre + '.save'] = nano.texto.value + '\n';
        nano.borrador = guardarArchivos(archivos);
    }

    /* ---------- Ayuda de cada orden ---------- */

    function ayudaDe(orden, quien) {
        var usos = (MENSAJES[idioma] || MENSAJES.en).usos;
        if (ORDENES.indexOf(orden) < 0) return escribir(mensaje('sinAyuda', quien || 'help', orden), 'cli-error');
        escribir(usos[orden]);
    }

    // Sin lo necesario: la línea de uso y cómo ver la ayuda completa.
    function uso(orden) {
        escribir([(MENSAJES[idioma] || MENSAJES.en).usos[orden][0], mensaje('masAyuda', orden)], 'cli-uso');
    }

    /* ---------- Historial: las flechas ↑ y ↓, como en bash ---------- */

    // Se guarda en la pestaña (sessionStorage) para que siga al pasar de página con cd.
    function leerHistorial() {
        try {
            var guardado = JSON.parse(sessionStorage.getItem('cli-historial'));
            return Array.isArray(guardado) ? guardado : [];
        } catch (error) {
            return [];
        }
    }

    function anotarEnHistorial(linea) {
        var historial = piezas.historial;
        if (linea.trim() && historial[historial.length - 1] !== linea) historial.push(linea);
        if (historial.length > 100) historial.splice(0, historial.length - 100);
        piezas.posicion = historial.length;
        try {
            sessionStorage.setItem('cli-historial', JSON.stringify(historial));
        } catch (error) {
            // Sin almacenamiento, el historial dura lo que la página.
        }
    }

    function recorrerHistorial(campo, sentido) {
        var historial = piezas.historial;
        if (!historial.length) return;
        if (piezas.posicion === historial.length) piezas.borrador = campo.value;
        piezas.posicion = Math.max(0, Math.min(historial.length, piezas.posicion + sentido));
        campo.value = piezas.posicion === historial.length ? piezas.borrador || '' : historial[piezas.posicion];
        campo.setSelectionRange(campo.value.length, campo.value.length);
    }

    function ejecutar(linea) {
        var eco = prompt(rutaDe(carpetaDe(estado.actual)), linea);
        eco.className = 'cli-salida-linea cli-eco';
        eco.removeAttribute('aria-hidden');
        piezas.salida.append(eco);
        anotarEnHistorial(linea);
        piezas.seguir = true;
        var redireccion = leerRedireccion(linea);
        if (redireccion && redireccion.falta) escribir(mensaje('sinNombre'), 'cli-error');
        else if (redireccion) guardarRespuesta(redireccion);
        else interpretar(linea);
        marcarDesplazables();
        if (piezas.seguir) seguirPrompt();
    }

    // Como en una terminal, tras cada respuesta se ve la última línea: si el prompt ha quedado por
    // debajo de lo visible (el borde de la ventana, la barra de tmux o el teclado del móvil), se baja.
    function seguirPrompt() {
        if (piezas.nano) return;
        var pagina = document.querySelector('.exe-web-site main.page');
        var vista = window.visualViewport;
        var limite = vista ? vista.offsetTop + vista.height : window.innerHeight;
        limite = Math.min(limite, ventanaFija.matches
            ? pagina.getBoundingClientRect().bottom
            : document.querySelector('.cli-barra').getBoundingClientRect().top);
        var falta = piezas.formulario.getBoundingClientRect().bottom + 12 - limite;
        if (falta > 0) (ventanaFija.matches ? pagina : window).scrollBy({ top: falta, behavior: 'instant' });
    }

    function interpretar(linea) {
        var partes = linea.trim().split(/\s+/);
        var orden = partes[0];
        var argumentos = partes.slice(1);
        var resto = linea.trim().slice(orden.length).trim();
        if (!orden) return;
        var pideAyuda = argumentos.indexOf('--help') >= 0 || argumentos.indexOf('-h') >= 0;
        // En echo, «--help» dentro de un texto es parte del texto.
        if (ORDENES.indexOf(orden) >= 0 && pideAyuda && (orden !== 'echo' || argumentos.length === 1)) {
            return ayudaDe(orden);
        }
        if (orden === 'help' || orden === 'ayuda') {
            if (argumentos[0]) ayudaDe(argumentos[0]);
            else escribir(mensaje('ayuda'));
        } else if (orden === 'ls') ordenLs();
        else if (orden === 'cd') ordenCd(argumentos[0]);
        else if (orden === 'grep') ordenGrep(argumentos);
        else if (orden === 'plot') ordenPlot(resto);
        else if (orden === 'calc') ordenCalc(resto);
        else if (orden === 'table') ordenTable(resto);
        else if (orden === 'factor') ordenFactor(argumentos);
        else if (orden === 'echo') ordenEcho(resto);
        else if (orden === 'cat') ordenCat(argumentos);
        else if (orden === 'nano') ordenNano(argumentos);
        else if (orden === 'rm') ordenRm(argumentos);
        else if (orden === 'date') ordenDate(argumentos);
        else if (orden === 'man') {
            if (argumentos[0]) ayudaDe(argumentos[0], 'man');
            else uso('man');
        }
        else if (orden === 'clear') piezas.salida.textContent = '';
        else escribir(mensaje('noOrden', orden), 'cli-error');
    }

    // El tabulador completa la orden, la última parte de la ruta de «cd» y «cat», y los archivos propios. Con la línea vacía
    // no hace nada, para que siga sirviendo para pasar de un control a otro.
    function completar(campo) {
        var valor = campo.value;
        if (!valor.trim()) return false;
        var partes = valor.split(/\s+/);
        var opciones;
        var parcial = partes[partes.length - 1];
        var prefijo = '';
        var propios = Object.keys(leerArchivos()).sort();
        if (partes.length === 1) {
            opciones = ORDENES.map(function (orden) { return orden + ' '; });
        } else if (partes[0] === 'rm' || partes[0] === 'nano' || /^>>?$/.test(partes[partes.length - 2])) {
            opciones = propios;
        } else if ((partes[0] === 'help' || partes[0] === 'man') && partes.length === 2) {
            opciones = ORDENES;
        } else if ((partes[0] === 'cd' || partes[0] === 'cat') && partes.length === 2) {
            var corte = parcial.lastIndexOf('/');
            prefijo = parcial.slice(0, corte + 1);
            var carpeta = prefijo ? resolver(prefijo) : carpetaDe(estado.actual);
            if (!carpeta) return true;
            parcial = parcial.slice(corte + 1);
            opciones = entradas(carpeta).map(function (entrada) { return entrada.nombre; }).concat(['../']);
            if (partes[0] === 'cat' && !prefijo) opciones = opciones.concat(propios);
        } else {
            return true;
        }
        var validas = opciones.filter(function (opcion) {
            return opcion.indexOf(parcial) === 0;
        });
        if (validas.length === 1) {
            partes[partes.length - 1] = prefijo + validas[0];
            campo.value = partes.join(' ');
        } else if (validas.length > 1) {
            escribir(validas.join('  '));
            seguirPrompt();
        }
        return true;
    }

    function construirTerminal(principal) {
        var terminal = crear('div', 'cli-terminal');
        piezas.salida = crear('div', 'cli-salida');
        // La salida se desvía al guardar una respuesta en un archivo; la pantalla es siempre esta.
        piezas.pantalla = piezas.salida;
        piezas.salida.setAttribute('role', 'log');
        piezas.salida.setAttribute('aria-live', 'polite');

        var formulario = crear('form', 'cli-espera');
        var linea = prompt(rutaDe(carpetaDe(estado.actual)));
        linea.classList.remove('cli-prompt');
        linea.className = 'cli-prompt-texto';
        var entrada = crear('span', 'cli-entrada');
        var campo = crear('input', 'cli-campo');
        campo.type = 'text';
        campo.setAttribute('aria-label', mensaje('entrada'));
        campo.title = mensaje('entrada');
        campo.setAttribute('autocomplete', 'off');
        campo.setAttribute('autocapitalize', 'off');
        campo.setAttribute('spellcheck', 'false');
        campo.setAttribute('enterkeyhint', 'go');
        // «help» como ejemplo, en gris: no está escrito y desaparece al escribir.
        campo.placeholder = 'help';
        var cursor = crear('span', 'cli-cursor');
        cursor.setAttribute('aria-hidden', 'true');
        entrada.append(cursor, campo);
        formulario.append(linea, entrada);

        formulario.addEventListener('submit', function (evento) {
            evento.preventDefault();
            ejecutar(campo.value);
            campo.value = '';
        });
        piezas.historial = leerHistorial();
        piezas.posicion = piezas.historial.length;
        campo.addEventListener('keydown', function (evento) {
            if (evento.key === 'Tab' && !evento.shiftKey && completar(campo)) evento.preventDefault();
            if (evento.key === 'ArrowUp' || evento.key === 'ArrowDown') {
                evento.preventDefault();
                recorrerHistorial(campo, evento.key === 'ArrowUp' ? -1 : 1);
            }
        });
        // Pulsar en cualquier parte de la línea lleva al campo, como en una terminal.
        formulario.addEventListener('click', function () {
            campo.focus();
        });

        piezas.formulario = formulario;
        terminal.append(piezas.salida, formulario);
        var contenido = principal.querySelector('.page-content');
        if (contenido) contenido.after(terminal);
        piezas.campo = campo;
    }

    function enlaceDeBarra(nodo, clase, rotulo) {
        if (nodo && nodo.href) {
            nodo.className = 'cli-tecla ' + clase;
            nodo.textContent = '';
            nodo.append(crear('span', 'cli-tecla-texto', rotulo));
            return nodo;
        }
        var apagado = crear('span', 'cli-tecla ' + clase);
        apagado.append(crear('span', 'cli-tecla-texto', rotulo));
        apagado.setAttribute('aria-disabled', 'true');
        return apagado;
    }

    function pad(numero) {
        return String(numero).padStart(2, '0');
    }

    function reloj() {
        var ahora = new Date();
        piezas.reloj.textContent = pad(ahora.getHours()) + ':' + pad(ahora.getMinutes());
    }

    // Barra de estado como la de tmux: sesión, anterior, índice, siguiente, página y hora.
    function construirBarra(pantalla, carpeta) {
        var barra = crear('nav', 'cli-barra');
        barra.setAttribute('aria-label', texto('bar'));
        var botones = document.querySelector('.nav-buttons');
        var anterior = botones && botones.querySelector('.nav-button-left');
        var siguiente = botones && botones.querySelector('.nav-button-right');

        var sesion = crear('span', 'cli-sesion', '[' + carpeta + ']');
        sesion.setAttribute('aria-hidden', 'true');

        piezas.anterior = enlaceDeBarra(anterior, 'cli-anterior', texto('previous'));
        piezas.siguiente = enlaceDeBarra(siguiente, 'cli-siguiente', texto('next'));

        piezas.indice = crear('button', 'cli-tecla cli-indice');
        piezas.indice.type = 'button';
        piezas.indice.append(crear('span', 'cli-tecla-texto', texto('index')));
        piezas.indice.setAttribute('aria-controls', 'cli-arbol');
        piezas.indice.setAttribute('aria-expanded', 'false');
        piezas.indice.addEventListener('click', function () {
            if (estrecha.matches) {
                mostrarArbol(!document.body.classList.contains('cli-arbol-abierto'));
                return;
            }
            var destino = piezas.arbol.querySelector('#siteNav a.active') || piezas.arbol.querySelector('a');
            if (destino) destino.focus();
        });

        var estado = crear('span', 'cli-estado');
        var contador = document.querySelector('.page-counter');
        if (contador) estado.append(contador);
        piezas.reloj = crear('span', 'cli-reloj');
        piezas.reloj.setAttribute('aria-hidden', 'true');
        estado.append(piezas.reloj);

        barra.append(sesion, piezas.anterior, piezas.indice, piezas.siguiente, estado);
        pantalla.append(barra);
        if (botones) botones.remove();
        reloj();
        setInterval(reloj, 15000);
    }

    function construirPie(pantalla) {
        var pie = crear('div', 'cli-pie');
        var licencia = document.getElementById('siteFooter');
        var hecho = document.getElementById('made-with-eXe');
        if (licencia) pie.append(licencia);
        if (hecho) pie.append(hecho);
        pantalla.append(pie);
    }

    /* ---------- El índice en el móvil ---------- */

    function mostrarArbol(abierto, devolverFoco) {
        document.body.classList.toggle('cli-arbol-abierto', abierto);
        piezas.indice.setAttribute('aria-expanded', abierto ? 'true' : 'false');
        piezas.arbol.inert = estrecha.matches && !abierto;
        if (abierto) {
            var destino = piezas.arbol.querySelector('#siteNav a.active') || piezas.arbol.querySelector('a, input');
            if (destino) destino.focus();
        } else if (devolverFoco) {
            piezas.indice.focus();
        }
    }

    function escuchar() {
        document.addEventListener('keydown', function (evento) {
            if (evento.key === 'Escape' && document.body.classList.contains('cli-arbol-abierto')) {
                mostrarArbol(false, true);
            }
        });
        document.addEventListener('click', function (evento) {
            if (!document.body.classList.contains('cli-arbol-abierto')) return;
            if (piezas.arbol.contains(evento.target) || piezas.indice.contains(evento.target)) return;
            mostrarArbol(false);
        });
        estrecha.addEventListener('change', function () {
            mostrarArbol(false);
        });
        document.addEventListener('keydown', desplazarVentana);
        document.addEventListener('keydown', escribirEnTerminal);
        document.addEventListener('keydown', atajoDeNano);
        window.addEventListener('pagehide', dejarPagina);
        document.addEventListener('visibilitychange', function () {
            if (document.visibilityState === 'hidden') dejarPagina();
        });
    }

    function enUnCampo() {
        var foco = document.activeElement;
        return foco && (foco.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(foco.tagName));
    }

    // Los atajos de nano valen también mientras se lee la página. La respuesta a una pregunta no:
    // una letra suelta podría borrar lo que quedó sin guardar.
    function atajoDeNano(evento) {
        if (!piezas.nano || piezas.nano.respuestas || evento.defaultPrevented || enUnCampo()) return;
        teclaDeNano(evento);
    }

    // Como en una terminal, basta con empezar a escribir: si el foco no está en un campo
    // (el buscador, las respuestas de las actividades), lo que se teclea va al prompt.
    // El espacio no, porque desplaza la página. Con nano abierto, va al editor.
    function escribirEnTerminal(evento) {
        var campo = piezas.campo;
        if (!campo || evento.defaultPrevented || evento.isComposing) return;
        if (evento.ctrlKey || evento.metaKey || evento.altKey) return;
        if (evento.key.length !== 1 || evento.key === ' ') return;
        if (enUnCampo()) return;
        if (document.body.classList.contains('cli-arbol-abierto')) mostrarArbol(false);
        if (piezas.nano) {
            if (piezas.nano.respuestas) return;
            evento.preventDefault();
            campo = piezas.nano.texto;
            campo.focus();
            campo.setRangeText(evento.key, campo.selectionStart, campo.selectionEnd, 'end');
            campo.dispatchEvent(new Event('input', { bubbles: true }));
            return;
        }
        evento.preventDefault();
        campo.focus();
        campo.value += evento.key;
        campo.setSelectionRange(campo.value.length, campo.value.length);
        campo.dispatchEvent(new Event('input', { bubbles: true }));
    }

    // Con la ventana fija, la pestaña no se desplaza: si el foco no está en ningún control,
    // las teclas de desplazamiento mueven la página de la ventana, como harían con la pestaña.
    function desplazarVentana(evento) {
        if (!ventanaFija.matches || evento.defaultPrevented || evento.altKey || evento.ctrlKey || evento.metaKey) return;
        var foco = document.activeElement;
        if (foco && foco !== document.body && foco !== document.documentElement) return;
        var pagina = document.querySelector('.exe-web-site main.page');
        var linea = 40;
        var hoja = pagina.clientHeight * 0.875;
        var saltos = {
            ArrowDown: linea,
            ArrowUp: -linea,
            PageDown: hoja,
            PageUp: -hoja,
            ' ': evento.shiftKey ? -hoja : hoja,
            Home: -pagina.scrollHeight,
            End: pagina.scrollHeight
        };
        if (!(evento.key in saltos)) return;
        evento.preventDefault();
        pagina.scrollBy({ top: saltos[evento.key], behavior: evento.repeat || sinMovimiento.matches ? 'auto' : 'smooth' });
    }

    // Una tabla o un bloque de código más ancho que la pantalla se desplaza en horizontal:
    // con tabindex se puede desplazar también con el teclado.
    function marcarDesplazables() {
        var bloques = document.querySelectorAll('.exe-content table, .exe-content pre');
        for (var i = 0; i < bloques.length; i++) {
            var bloque = bloques[i];
            if (bloque.scrollWidth > bloque.clientWidth + 1) bloque.setAttribute('tabindex', '0');
            else if (bloque.getAttribute('tabindex') === '0') bloque.removeAttribute('tabindex');
        }
    }

    function iniciar() {
        marcarDesplazables();
        window.addEventListener('resize', marcarDesplazables);
        var pantalla = document.querySelector('.exe-web-site .exe-content');
        var principal = pantalla && pantalla.querySelector('main.page');
        var nav = document.getElementById('siteNav');
        // Solo en la exportación como sitio web y una sola vez; si no, la página se lee normal.
        if (!principal || !nav || document.querySelector('.cli-barra')) {
            raiz.classList.remove('cli-js');
            return;
        }
        var tituloRecurso = principal.querySelector('.package-title');
        var carpeta = nombreDeArchivo(tituloRecurso ? tituloRecurso.textContent : 'recurso');
        var paginas = leerArbol(nav);
        var activa = nav.querySelector('a.active');
        estado.paginas = paginas;
        estado.raiz = carpetaRaiz(paginas, carpeta);
        estado.actual = paginas.filter(function (pagina) {
            return pagina.enlace === activa;
        })[0] || null;

        anotarPagina();
        window.addEventListener('pageshow', function (evento) {
            if (!evento.persisted) return;
            anotarPagina();
            recuperarNano();
        });

        construirTitulo(pantalla, principal, carpeta);
        construirArbol(principal, nav, paginas, carpeta);
        construirPrompt(principal);
        construirBarra(pantalla, carpeta);
        construirPie(pantalla);
        mostrarArbol(false);
        escuchar();
        recuperarNano();
        document.body.classList.add('cli-lista');
    }

    // Después de los manejadores «ready» de eXeLearning, que crean el buscador.
    if (window.jQuery) window.jQuery(iniciar);
    else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
    else iniciar();
})();
