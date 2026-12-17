# Dashboard de proyectos comunales del Zulia

Estructura:
- `index.html`: la página.
- `css/styles.css`: estilos.
- `js/app.js`: lógica (filtros, gráficos, mapa, tabla).
- `js/data.js`: los datos. Para actualizar la información se reemplaza solo este archivo.

Datos incluidos: proyectos por consulta, ubicación de comunas y comunas agroproductivas (ver `js/data.js`).

Para ver el mapa en tu computadora no abras index.html con doble clic (OpenStreetMap bloquea el fondo).
En la carpeta del proyecto ejecuta `python3 -m http.server 8000` y abre http://localhost:8000

Publicación: GitHub Pages (Settings > Pages > Deploy from a branch > main > /root).
Tras actualizar `js/data.js`, sube el cambio y cambia `?v=5` a `?v=6` (en las tres líneas de index.html que lo llevan) en index.html para evitar el caché.

Mapa: © colaboradores de OpenStreetMap. Biblioteca: Leaflet.

Contactos: `js/directorio.js` (nombre, teléfono y dirección de la Sala de Gobierno Popular). Es un archivo aparte para poder omitirlo si el sitio es público.
