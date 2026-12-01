# NEXOR

Sitio web de catálogo tecnológico desarrollado como proyecto académico para TALENTO TECH. Reúne notebooks, smartphones, tablets y accesorios en una interfaz adaptable a escritorio, tablet y celular.

## Tecnologías

- HTML5 semántico
- CSS3, Flexbox y diseño responsive
- Bootstrap 5.3.3 y Bootstrap Icons
- JavaScript
- Fetch API para consultar un servicio REST
- LocalStorage para conservar el carrito
- Formspree para el formulario de contacto

## Estructura del proyecto

```text
NEXOR/
├── index.html
├── README.md
├── css/
│   └── styles.css
├── js/
│   └── app.js
```

## Funcionalidades

- Catálogo organizado por notebooks, smartphones, tablets y accesorios.
- Todos los productos y sus imágenes se obtienen desde DummyJSON mediante `fetch()`.
- No hay un catálogo local de productos ni imágenes de reemplazo de otros sitios.
- Búsqueda por nombre y categoría.
- Filtros por categoría.
- Carrito con agregado y eliminación de productos, control de cantidades y cálculo del total.
- Persistencia del carrito con `localStorage`.
- Formulario de contacto con validación HTML y envío mediante Fetch API a Formspree.
- Diseño responsive, navegación por teclado, enlace para saltar al contenido, etiquetas accesibles y textos alternativos para imágenes.

## API REST

El catálogo consulta el siguiente endpoint:

`https://dummyjson.com/products?limit=200`

La página recibe los productos en formato JSON, filtra las categorías `laptops`, `smartphones`, `tablets` y `mobile-accessories`, y crea las tarjetas con los datos e imágenes devueltos por la API. Las direcciones de las imágenes vienen dentro de la respuesta de la API; no están escritas como un catálogo de enlaces externos en el proyecto. Los precios se muestran como valores ilustrativos en pesos argentinos y no representan cotizaciones ni disponibilidad comercial.


## Imágenes

Las tarjetas usan las imágenes incluidas en los datos que devuelve DummyJSON. Todas las celdas de imagen tienen un fondo blanco uniforme para que las imágenes con transparencia se integren visualmente. Si la API no entrega una imagen o el archivo no carga, se muestra un aviso en esa tarjeta en lugar de reutilizar la foto de otro producto.


## Alcance

El carrito permite preparar una consulta, pero el sitio no procesa pagos ni confirma compras o stock. Las reseñas visibles son contenido de muestra para la presentación académica.
