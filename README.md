# bandfit

App de entrenamiento con peso corporal y bandas elásticas. Se instala desde el navegador y funciona sin conexión.

- Probar en local: `python3 -m http.server` desde la carpeta superior y abrir `http://localhost:8000/bandfit/`.
- Tests: `node test.mjs`.
- Publicar: GitHub Pages, rama `main`, carpeta raíz.
- Al añadir un archivo nuevo a la app, inclúyelo también en la lista de `sw.js`.

- Al cambiar una postura en `exercises.js`, vuelve a crear las imágenes con `node tools/pictures.mjs`.

## Créditos

- Maniquí 3D: [Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html) de Quaternius, CC0. `maniqui.glb` es el modelo sin animaciones y con los huesos renombrados.
- three.js r188, licencia MIT (`three-LICENSE.txt`). `three.js` es un paquete con solo las partes que usa la app.
- Fuente Rubik, licencia OFL (`rubik-OFL.txt`).
