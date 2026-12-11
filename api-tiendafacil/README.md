# API TiendaFácil

Servicios web (API REST) del proyecto formativo **TiendaFácil**, sistema de inventario y ventas para tiendas de barrio.
Evidencia **GA7-220501096-AA5-EV03** · Aprendiz: **Dayanna Andrea García Giraldo** · SENA – Análisis y Desarrollo de Software

## Tecnologías
Node.js · Express · MySQL (mysql2) · JWT · bcrypt

## Cómo ejecutarla
1. Ejecutar `bd/tiendafacil_api.sql` en MySQL Workbench.
2. Copiar `.env.ejemplo` con el nombre `.env` y escribir la contraseña de MySQL en `BD_CONTRASENA`.
3. En esta carpeta:
   ```bash
   npm install
   npm start
   ```
4. La API queda en `http://localhost:3000/api`.

Usuarios de prueba: `admin@tiendafacil.com` / `Admin1234` (administrador) y `vendedor@tiendafacil.com` / `Vendedor1234` (vendedor).

## Servicios
Todos, excepto `/api` y `/api/auth/login`, requieren el encabezado `Authorization: Bearer <token>`.

| Método | Endpoint | Descripción | Rol |
|--------|----------|-------------|-----|
| GET | /api | Bienvenida | Público |
| POST | /api/auth/login | Inicia sesión y devuelve el token | Público |
| GET | /api/auth/perfil | Datos del usuario del token | Todos |
| GET | /api/categorias | Lista categorías | Todos |
| POST | /api/categorias | Crea categoría | Administrador |
| GET | /api/proveedores | Lista proveedores (`?buscar=`) | Todos |
| POST | /api/proveedores | Crea proveedor | Administrador |
| GET | /api/productos | Lista productos (`?buscar=`, `?categoria=`, `?stockBajo=true`) | Todos |
| GET | /api/productos/:codigo | Consulta producto | Todos |
| POST | /api/productos | Crea producto | Administrador |
| PUT | /api/productos/:codigo | Actualiza producto | Administrador |
| DELETE | /api/productos/:codigo | Elimina producto | Administrador |
| GET | /api/clientes | Lista clientes con total fiado | Todos |
| GET | /api/clientes/:documento | Consulta cliente y sus fiados | Todos |
| POST | /api/clientes | Crea cliente | Todos |
| GET | /api/ventas | Lista ventas (`?desde=`, `?hasta=`) | Todos |
| GET | /api/ventas/:id | Consulta venta con detalle | Todos |
| POST | /api/ventas | Registra venta y descuenta stock | Todos |
| GET | /api/reportes/resumen | Resumen de ventas (`?desde=&hasta=`) | Administrador |

La documentación completa de cada servicio (parámetros, ejemplos y errores) está en el documento Word de la evidencia.
La carpeta `postman` tiene la colección con 33 pruebas automáticas.
