# LEONIDA — Proyecto de mundo abierto 3D

Este repositorio conserva una versión web experimental y añade un proyecto **nativo de Godot 4**.

## Versión Godot (videojuego 3D)
La versión principal de desarrollo está en la carpeta `godot/`. Es un proyecto real de Godot 4, no una página HTML.

1. Instala Godot 4: https://godotengine.org/download/.
2. Descarga el repositorio.
3. En Godot, importa la carpeta `godot` (donde está `project.godot`).
4. Ejecuta con ▶ o F5.

Incluye ciudad procedural 3D, iluminación y sombras, personaje en tercera persona, peatones móviles y tráfico. Los modelos actuales son geometría procedural provisional; todavía no son personajes ni vehículos de calidad cinematográfica.

Controles: WASD mover, Shift correr, ratón mirar, Espacio saltar, Esc liberar el ratón.

**Importante:** GitHub Pages no ejecuta directamente el proyecto nativo. Para jugar a esta versión debes abrirla con Godot y exportarla a tu sistema.

## Versión web experimental
Los archivos `index.html`, `styles.css` y `src/game.js` forman la versión anterior basada en Three.js, publicada en GitHub Pages. Se mantiene separada de la versión Godot.
