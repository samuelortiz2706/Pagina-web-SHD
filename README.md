# Pagina-web-SHD
Aqui se encuentra con ayuda de Claude code mi primera pagina web, encargada de ayudar a mi papá a realizar su negocio de audifonos.


## Estructura del proyecto

```
index.html          Página principal (pestañas: ¿Quiénes somos?, Monitores a la medida, Productos, Galería, Soporte, Contacto)
css/styles.css      Estilos (colores y tipografías en variables al inicio del archivo)
js/main.js          Navegación por pestañas, menú móvil y animaciones
assets/img/         Logos optimizados (PNG + WebP) y favicon
```

## Cómo verla

Abre `index.html` en el navegador, o sirve la carpeta con un servidor local:

```
python -m http.server 5500
```

y visita http://localhost:5500

## Cómo agregar contenido

Las pestañas Productos, Galería, Soporte y Contacto ya están creadas en `index.html`.
Reemplaza el bloque `<div class="container placeholder">Contenido próximamente.</div>`
de cada una por el contenido real.
