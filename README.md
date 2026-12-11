# cuytv-plugin-own-server

Catálogo de un servidor propio para Cuy TV.

Copia `catalog.example.json` a `catalog.local.json` y añade tus registros `ItemCuy`. El ejemplo arranca vacío para que selecciones el contenido. El proveedor ofrece `home.getRows` y `catalog.search`. Configura enlaces HTTPS directos de tu propio servidor o biblioteca autorizada.

Prueba el proveedor desde el repositorio vecino `cuytv-plugin-sdk`.

```sh
node ../cuytv-plugin-sdk/run.mjs . home.getRows '{}' catalog.local.json
```

El servidor de referencia levanta el catálogo en loopback con `node server.mjs catalog.example.json`. Los enlaces de reproducción siguen apuntando al alojamiento HTTPS que indiques.
