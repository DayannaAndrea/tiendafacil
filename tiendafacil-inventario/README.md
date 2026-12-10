# TiendaFácil – Módulo de inventario (Java + JDBC)

Módulo del proyecto formativo **TiendaFácil**, sistema de gestión de inventario y ventas para tiendas pequeñas.
Permite **registrar, consultar, actualizar y eliminar productos** conectándose a MySQL por medio de **JDBC**.

**Aprendiz:** Dayanna Andrea García Giraldo · Análisis y Desarrollo de Software · SENA
**Evidencia:** GA7-220501096-AA2-EV01 – Codificación de módulos del software

## Funcionalidades
| Opción | Operación | Sentencia SQL |
|---|---|---|
| 1. Registrar producto | Inserción | `INSERT` |
| 2. Consultar todos | Consulta | `SELECT` con `JOIN` a categoría |
| 3. Buscar por código | Consulta | `SELECT ... WHERE codigo = ?` |
| 4. Stock bajo | Consulta | `SELECT ... WHERE stock <= stock_minimo` |
| 5. Actualizar producto | Actualización | `UPDATE` |
| 6. Eliminar producto | Eliminación | `DELETE` (no permite borrar productos con ventas) |

## Estructura (arquitectura por capas)
```
src/main/java/co/tiendafacil/inventario/
├── App.java                     → Menú de consola (presentación)
├── conexion/ConexionBD.java     → Conexión JDBC (lee db.properties)
├── modelo/Producto.java         → Entidad producto
├── modelo/Categoria.java        → Entidad categoría
├── dao/ProductoDAO.java         → Interfaz CRUD
├── dao/ProductoDAOImpl.java     → CRUD con PreparedStatement
├── dao/CategoriaDAO.java        → Consulta de categorías
└── servicio/ProductoServicio.java → Validaciones y reglas del negocio
src/main/resources/db.properties → Datos de conexión
database/                        → Scripts SQL de la base de datos
```

## Estándares de codificación aplicados
- **Paquetes:** minúsculas (`co.tiendafacil.inventario.dao`).
- **Clases e interfaces:** PascalCase (`ProductoDAOImpl`, `ConexionBD`).
- **Métodos:** camelCase iniciando con verbo (`registrarProducto`, `buscarPorCodigo`).
- **Variables y atributos:** camelCase descriptivo (`precioVenta`, `stockMinimo`).
- **Constantes:** MAYÚSCULAS (`SQL_INSERTAR`, `ID_PROVEEDOR_POR_DEFECTO`).
- Javadoc en clases y métodos públicos, `PreparedStatement` contra inyección SQL y `try-with-resources` para cerrar conexiones.

## Cómo ejecutarlo
1. Ejecutar en MySQL los scripts `database/01_crear_tablas.sql` y `database/02_datos_iniciales.sql`.
2. Ajustar usuario y contraseña de MySQL en `src/main/resources/db.properties`.
3. Abrir el proyecto en NetBeans, IntelliJ o VS Code (proyecto Maven) y ejecutar la clase `App`,
   o desde la terminal: `mvn compile exec:java`
