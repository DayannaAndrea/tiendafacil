# TiendaFácil – Aplicación web integrada

Sistema de inventario y ventas para tiendas de barrio. Integra el front-end en React con la API REST en Node.js y la base de datos MySQL.
Evidencia **GA8-220501096-AA1-EV01** · Aprendiz: **Dayanna Andrea García Giraldo** · SENA – Análisis y Desarrollo de Software

| Carpeta | Contenido | Tecnologías |
|---------|-----------|-------------|
| `backend/` | API REST, seguridad y acceso a datos | Node.js, Express, mysql2, JWT, bcrypt |
| `frontend/` | Interfaz web | React 18, Vite, React Router, Bootstrap 5 |
| `backend/bd/` | Script de la base de datos | MySQL 8 |

## Requisitos
- Node.js 20 o superior
- MySQL 8 (y MySQL Workbench)

## Puesta en marcha
1. Ejecutar `backend/bd/tiendafacil_api.sql` en MySQL Workbench.
2. En `backend/`: copiar `.env.ejemplo` como `.env`, escribir la contraseña de MySQL y ejecutar:
   ```bash
   npm install
   npm start          # API en http://localhost:3000/api
   ```
3. En `frontend/` (otra terminal):
   ```bash
   npm install
   npm run dev        # aplicación en http://localhost:5173
   ```

Usuarios de prueba: `admin@tiendafacil.com` / `Admin1234` y `vendedor@tiendafacil.com` / `Vendedor1234`.

## Pruebas
- `backend/`: `npm test` → 41 pruebas (unitarias y por módulo, sobre la base `tiendafacil_pruebas`).
- `frontend/`: `npm test` → 23 pruebas con Vitest y Testing Library.

## Compilación
- `frontend/`: `npm run build` genera la carpeta `dist/` lista para publicar en un servidor web.
