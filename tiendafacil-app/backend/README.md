# TiendaFácil – Back-end (API REST)

API de la aplicación integrada TiendaFácil (GA8-220501096-AA1-EV01). Aprendiz: Dayanna Andrea García Giraldo.

## Ejecución
```bash
npm install
npm start    # http://localhost:3000/api
npm test     # pruebas unitarias y de módulos
```
Antes de iniciar: ejecutar `bd/tiendafacil_api.sql` en MySQL y crear `.env` a partir de `.env.ejemplo`.

## Estructura
```
src/
├── servidor.js            Arranque y prueba de conexión
├── app.js                 Middlewares y rutas
├── config/bd.js           Pool de conexiones MySQL
├── middlewares/           autenticacion.js (JWT y roles), manejoErrores.js
├── rutas/                 auth, categorias, proveedores, productos, clientes, ventas, reportes
└── utilidades/            validar.js, errores.js
tests/
├── unitarias/             validaciones y middlewares
└── modulos/               autenticación, productos, clientes, ventas, reportes
```

## Servicios
| Método | Endpoint | Rol |
|--------|----------|-----|
| POST | /api/auth/login | Público |
| GET | /api/auth/perfil | Todos |
| GET / POST | /api/categorias | Todos / Administrador |
| GET / POST | /api/proveedores | Todos / Administrador |
| GET / POST | /api/productos | Todos / Administrador |
| GET / PUT / DELETE | /api/productos/:codigo | Todos / Administrador |
| GET / POST | /api/clientes | Todos |
| GET | /api/clientes/:documento | Todos |
| POST | /api/clientes/:documento/abonos | Todos |
| GET / POST | /api/ventas | Todos |
| GET | /api/ventas/:id | Todos |
| GET | /api/reportes/resumen?desde=&hasta= | Administrador |
