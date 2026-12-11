# cuytv-plugin-own-server

Catálogo de un servidor propio para Cuy TV.

Copia `catalog.example.json` a `catalog.local.json` y añade tus registros `ItemCuy`. El ejemplo arranca vacío para que selecciones el contenido. El proveedor admite películas, audio, canales y emisoras HTTPS de tu servidor o biblioteca autorizada.

La puerta `playlist.import` recibe `text` (contenido M3U) y `origin` (URL HTTPS de la lista). Devuelve un catálogo `{ items }` que puedes pasar a `home.getRows` y buscar con `catalog.search`. Conserva nombres y grupos, distingue radio mediante `radio="true"` o `tvg-type="radio"`, resuelve rutas relativas y elimina duplicados. Las listas admiten hasta 500 canales.

Cuy TV 0.3.0 admite importar una URL HTTPS de JSON o M3U, o elegir un archivo M3U local con enlaces absolutos. Los canales y emisoras aparecen en **En vivo**. Cada importación válida reemplaza el último catálogo de **Mi servidor**.

Prueba el proveedor desde el repositorio vecino `cuytv-plugin-sdk`.

```sh
node ../cuytv-plugin-sdk/run.mjs . home.getRows '{}' catalog.local.json
```

El servidor de referencia levanta el catálogo en loopback con `node server.mjs catalog.example.json`. Los enlaces de reproducción siguen apuntando al alojamiento HTTPS que indiques.
