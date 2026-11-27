# Nocturne Orders

Panel para gestionar los pedidos de **Nocturne Souls**, mi marca de ropa. Importo el CSV de pedidos que exporta Shopify y controlo en qué punto está cada uno: pendiente, en producción, enviado o entregado.

🔗 **Demo:** https://pedrocoboslara.github.io/nocturne-orders (datos de ejemplo guardados en el navegador; el acceso solo valida el formato)

<!-- Añade aquí capturas del panel y del login -->

## Qué hace

- **Panel** con ventas, número de pedidos, ticket medio y pedidos por enviar.
- **Filtros** por texto, estado y fechas, y ranking de las prendas más vendidas.
- **Cambio de estado** de cada pedido con un desplegable de color.
- **Importación de CSV** de Shopify: agrupa las filas por pedido, valida el número de pedido con una expresión regular y, si el pedido ya existe, lo actualiza sin perder su estado.
- Modo claro y oscuro, animaciones suaves (se desactivan si el sistema pide reducir movimiento) y diseño responsive.

## Tecnologías

HTML, CSS y JavaScript para la demo web. **Oracle SQL y PL/SQL** para la base de datos.

## Base de datos (carpeta `sql`)

Ejecutar en este orden con *Run Script* en Oracle SQL Developer:

1. `01_schema.sql`: secuencia, tabla `pedidos` con restricciones (`CHECK`, `UNIQUE`, `REGEXP_LIKE` para el formato `#1001`), índices y un trigger que asigna el id.
2. `02_plsql.sql`: procedimientos `importar_pedido` (con `MERGE`), `cambiar_estado` (con control de errores) y `resumen_ventas` (con cursor), y la función `ticket_medio`.
3. `03_datos_ejemplo.sql`: 12 pedidos inventados.
4. `04_consultas.sql`: las consultas del panel (estadísticas, ranking, filtros y ventas por mes) y pruebas de los procedimientos.

## Estructura

```
index.html           demo web del panel
assets/              estilos y JavaScript
sql/                 scripts de Oracle SQL y PL/SQL
sample-orders.csv    CSV de ejemplo con datos inventados
```

## Limitaciones

- Cada pedido guarda solo la **primera prenda** y el total de unidades, así que el ranking de prendas es aproximado en pedidos con varias prendas distintas.
- La demo guarda los datos en el navegador; la conexión con la base de datos Oracle no está incluida todavía.

## Datos

Todos los datos del repositorio son inventados. No subas CSV reales: contienen datos personales de clientes.
