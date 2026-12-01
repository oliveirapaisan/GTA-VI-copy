# LEONIDA — Open World

Proyecto web 3D de mundo abierto inspirado en los juegos de acción urbana.

## Estructura
- `index.html`: punto de entrada y carga de librerías.
- `styles.css`: interfaz, HUD y diseño adaptable.
- `src/game.js`: escena Three.js, ciudad, vehículos, peatones, controles, cámara y misiones.

## Ejecutar
Abre la web publicada en GitHub Pages. Para trabajar localmente, sirve la carpeta con cualquier servidor estático (por ejemplo, Live Server en VS Code); no hace falta instalar un backend.

## Controles
- WASD o flechas: caminar / conducir.
- Shift: correr.
- E: entrar o salir de un coche.

Los modelos 3D externos requieren conexión a Internet. Los modelos de personajes se cargan desde sus URLs configuradas en `src/game.js`.
