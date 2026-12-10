# TiendaFácil – Módulo web de productos (Servlets y JSP)

Módulo web del proyecto formativo **TiendaFácil** para **registrar, consultar, buscar, editar y eliminar productos**,
desarrollado con **Java Servlets, JSP y JDBC** sobre MySQL.

**Aprendiz:** Dayanna Andrea García Giraldo · Análisis y Desarrollo de Software · SENA
**Evidencia:** GA7-220501096-AA2-EV02 – Módulos de software codificados y probados

## Requisitos de la evidencia y dónde se cumplen
| Requisito | Implementación |
|---|---|
| Formularios HTML con servlets | `producto-form.jsp` (registro/edición), búsqueda y botón eliminar en `productos.jsp`, procesados por `ProductoServlet` |
| Método **GET** | `doGet`: listar, buscar (`?buscar=`), filtrar stock bajo, abrir formularios (`?accion=nuevo`, `?accion=editar&codigo=`) |
| Método **POST** | `doPost`: guardar (insertar o actualizar) y eliminar productos |
| Elementos de **JSP** | Directivas (`<%@ page %>`, `<%@ include %>`), scriptlets (`<% %>`), expresiones (`<%= %>`), comentarios JSP (`<%-- --%>`), Expression Language (`${...}`) y objetos implícitos (`request`, `response`, `pageContext`) |
| Conexión a base de datos | JDBC con `PreparedStatement` (capa DAO) |

## Estructura
```
src/main/java/co/tiendafacil/web/
├── controlador/ProductoServlet.java → Servlet (@WebServlet "/productos"), doGet y doPost
├── conexion/ConexionBD.java         → Conexión JDBC
├── modelo/Producto.java, Categoria.java
├── dao/ProductoDAO.java, ProductoDAOImpl.java, CategoriaDAO.java
└── servicio/ProductoServicio.java   → Validaciones del negocio
src/main/webapp/
├── index.jsp                        → Redirige a /productos
├── css/estilos.css
└── WEB-INF/vistas/
    ├── encabezado.jsp, pie.jsp      → Se incluyen con <%@ include %>
    ├── productos.jsp                → Listado, búsqueda (GET) y eliminar (POST)
    └── producto-form.jsp            → Formulario de registro / edición (POST)
database/                            → Scripts SQL de la base de datos tiendafacil
```

## Cómo ejecutarlo
1. Ejecutar en MySQL `database/01_crear_tablas.sql` y `database/02_datos_iniciales.sql`.
2. Ajustar usuario y contraseña en `src/main/resources/db.properties`.
3. Abrir el proyecto Maven en NetBeans o IntelliJ y ejecutarlo en **Apache Tomcat 10** (o generar el WAR con `mvn package`
   y copiar `target/tiendafacil-web.war` a la carpeta `webapps` de Tomcat).
4. Abrir `http://localhost:8080/tiendafacil-web/`
