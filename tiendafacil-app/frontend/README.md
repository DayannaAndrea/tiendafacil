# TiendaFácil – Front-end en React (integrado con la API)

Componente front-end del proyecto formativo **TiendaFácil**, un sistema de inventario y ventas para tiendas de barrio.
Evidencia GA8-220501096-AA1-EV01 · Aprendiz: **Dayanna Andrea García Giraldo** · SENA – Análisis y Desarrollo de Software.

## Tecnologías
- React 18 + Vite 5
- React Router 6 (rutas y rutas protegidas por rol)
- Bootstrap 5 y Bootstrap Icons
- Consume la API REST del back-end con `fetch` y token JWT (capa `servicios/api.js`)
- Pruebas con Vitest y Testing Library

## Cómo ejecutarlo
```bash
npm install
npm run dev
```
Abrir http://localhost:5173 (la API debe estar iniciada en http://localhost:3000)

Pruebas: `npm test` · Compilación: `npm run build`

Usuarios de prueba:
- `admin@tiendafacil.com` / `Admin1234` → Administrador (acceso completo)
- `vendedor@tiendafacil.com` / `Vendedor1234` → Vendedor (inicio, ventas y clientes)

## Historias de usuario implementadas
| HU | Como… | Quiero… | Pantalla |
|----|-------|---------|----------|
| HU01 | usuario | iniciar sesión con correo y contraseña | Login |
| HU02 | administrador | ver las ventas del día y los productos con stock bajo | Inicio |
| HU03 | administrador | registrar, editar, buscar y eliminar productos | Productos |
| HU04 | vendedor | registrar una venta y que se descuente el stock | Registrar venta |
| HU05 | vendedor | vender fiado y registrar abonos de los clientes | Clientes y fiados |
| HU06 | administrador | registrar proveedores | Proveedores |
| HU07 | administrador | consultar ventas por fechas y productos más vendidos | Reportes |
| HU08 | vendedor | registrar abonos y ver el saldo de cada cliente | Clientes y fiados |

## Estructura
```
src/
├── componentes/   Componentes reutilizables (MenuLateral, BarraSuperior, TablaDatos, CampoFormulario, ModalConfirmacion, Aviso...)
├── contexto/      AuthContext: usuario en sesión y rol
├── hooks/         useApi: carga de datos con estado de carga y error
├── paginas/       Una página por ruta
├── servicios/     api.js: peticiones a la API y adaptadores
├── pruebas/       Pruebas con Vitest
├── utilidades/    Formato de pesos y fechas
└── estilos/       app.css (paleta TiendaFácil)
```

## Estándares de codificación
- Componentes y archivos en PascalCase; funciones y variables en camelCase, en español.
- Un componente por archivo; props con prefijo `al` para eventos (`alCambiar`, `alCerrar`).
- Validación de formularios antes de enviar y mensajes de error junto a cada campo.
- Accesibilidad: etiquetas `label`, `aria-label` en botones de solo icono, foco visible.
