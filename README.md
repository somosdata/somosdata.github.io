# somosdata.github.io

Sitio de Data (Paraná, Entre Ríos), con dos webs:

- `/` — portada con links a las dos marcas (`index.html`)
- `/dataclub/` — Data Club, camisetas y shorts de fútbol
- `/datamarketing/` — Data Marketing, agencia de marketing (una sola página, `datamarketing/index.html`)

## Data Club

Los productos salen de la planilla de Google "Data Club · Catálogo web"
(pestaña `Catalogo`), compartida como "cualquier persona con el enlace".
Cambiar un precio, marcar `Mostrar = NO` o agregar una fila se refleja
en la web sin tocar código.

Talles: `M` = 1 unidad, `M(3)` = 3, `M(0)` = agotado. Si todos los talles
están en `(0)`, el producto se muestra al final como "Sin stock" cuando tiene
foto, y se oculta cuando no tiene. Para eso, dejar `Mostrar = SI`.

Las fotos propias de Drive (`fotos.json`) tienen prioridad. Si un producto no tiene,
se usan las URLs de la columna `Foto (URL)` de la planilla (fotos provisorias del proveedor).

Los destacados del inicio se eligen solos: una premium, una retro, un short y una estándar,
de clubes distintos, con foto y con más stock dentro de su grupo.

Todo está en la carpeta `dataclub/`:

- `index.html` y las carpetas `productos/`, `nosotros/`, `envios/`,
  `mayoristas/`, `preguntas/` — páginas generadas
- `estilo.css` — estilos de todo el sitio
- `app.js` — catálogo, carrito y feed de Instagram
- `build.py` — genera las páginas. Correr `python3 dataclub/build.py`
  después de editarlo; no editar los `index.html` a mano. Las rutas
  llevan el prefijo `/dataclub` (constante `BASE`).
- `sync_fotos.py` — arma `fotos.json`; correrlo desde la carpeta `dataclub/`
