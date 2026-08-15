EDUCORE — PAQUETE DE IDENTIDAD VISUAL
=======================================

Paleta de color (extraida de la interfaz actual del sistema)
--------------------------------------------------------------
Azul institucional : #1e4fd6
Azul claro (dark bg): #4f8cff
Navy                : #0f1e3d
Texto secundario    : #5b6b8c
Fondo claro         : #eef3ff
Blanco              : #ffffff

Contenido
---------
/svg
  logo-horizontal.svg           Logo principal (icono + wordmark), fondo transparente
  logo-horizontal-dark-bg.svg   Version para fondos oscuros / navy
  logo-stacked.svg              Version apilada con tagline "GESTAO ESCOLAR"
  logo-stacked-dark-bg.svg      Version apilada para fondos oscuros
  icon-square.svg               Icono cuadrado (base para favicon / app icon)
  monogram-circle.svg           Monograma circular ("e"), util como avatar
  favicon.svg                   Fuente vectorial del favicon

/png
  logo-horizontal.png / @2x.png       Logo horizontal en alta resolucion, fondo transparente
  logo-horizontal-dark-bg.png         Logo horizontal sobre navy
  logo-stacked@2x.png                 Logo apilado, fondo transparente
  logo-stacked-dark-bg.png            Logo apilado sobre navy
  monogram-circle@2x.png              Monograma circular, fondo transparente
  app-icon-16/32/48/64/128/180/192/256/512/1024.png   Set de icono de app en todos los tamanos estandar
  favicon-16.png / favicon-32.png / favicon-48.png    PNG individuales del favicon
  favicon.ico                         Favicon multi-resolucion (16/32/48) listo para <link rel="icon">

Uso recomendado
----------------
- Header del sistema / barra de navegacion: logo-horizontal.svg
- Pantallas de login o portadas: logo-stacked.svg o logo-stacked-dark-bg.svg
- Favicon del sitio: favicon.ico (raiz del proyecto) + app-icon-192.png y app-icon-512.png para manifest.json (PWA)
- iOS home screen: app-icon-180.png (apple-touch-icon)
- Avatar / icono compacto en listados: monogram-circle.svg

Todos los SVG son editables en cualquier editor vectorial (Illustrator, Figma, Inkscape).
