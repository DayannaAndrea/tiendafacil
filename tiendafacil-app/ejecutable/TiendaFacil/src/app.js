/**
 * Configuración de la aplicación Express: middlewares y rutas de la API.
 */
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { autenticar, permitirRoles } from './middlewares/autenticacion.js';
import { manejoErrores, rutaNoEncontrada } from './middlewares/manejoErrores.js';
import rutasAuth from './rutas/auth.js';
import rutasCategorias from './rutas/categorias.js';
import rutasProveedores from './rutas/proveedores.js';
import rutasProductos from './rutas/productos.js';
import rutasClientes from './rutas/clientes.js';
import rutasVentas from './rutas/ventas.js';
import rutasReportes from './rutas/reportes.js';

const app = express();

app.use(express.json());

// Permite que el front-end en React (otro puerto) consuma la API
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  return next();
});

// Ruta de bienvenida para comprobar que la API está activa
app.get('/api', (req, res) => {
  res.json({ ok: true, mensaje: 'API TiendaFácil activa', version: '1.0.0' });
});

// Servicio público: inicio de sesión
app.use('/api/auth', rutasAuth);

// Servicios protegidos: requieren token
app.use('/api/categorias', autenticar, rutasCategorias);
app.use('/api/proveedores', autenticar, rutasProveedores);
app.use('/api/productos', autenticar, rutasProductos);
app.use('/api/clientes', autenticar, rutasClientes);
app.use('/api/ventas', autenticar, rutasVentas);
app.use('/api/reportes', autenticar, permitirRoles('administrador'), rutasReportes);

// Si existe la versión compilada del front-end (carpeta public o ../frontend/dist),
// la API también la publica: así toda la aplicación funciona en http://localhost:3000
const CARPETAS_FRONTEND = [
  process.env.CARPETA_FRONTEND,
  fileURLToPath(new URL('../public', import.meta.url)),
  fileURLToPath(new URL('../../frontend/dist', import.meta.url)),
].filter(Boolean);
const carpetaFrontend = CARPETAS_FRONTEND.find((c) => existsSync(`${c}/index.html`));
if (carpetaFrontend) {
  app.use(express.static(carpetaFrontend));
  // Las rutas del front-end (/productos, /venta...) devuelven index.html y React Router decide qué mostrar
  app.get(/^\/(?!api).*/, (req, res) => res.sendFile(`${carpetaFrontend}/index.html`));
}

app.use(rutaNoEncontrada);
app.use(manejoErrores);

export default app;
