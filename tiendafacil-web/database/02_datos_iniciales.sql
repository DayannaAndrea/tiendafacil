-- =============================================================
-- Datos iniciales y de prueba - Base de datos tiendafacil
-- Aprendiz: Dayanna Andrea García Giraldo
-- Evidencia: GA7-220501096-AA2-EV01
-- Ejecutar después del script de creación de la estructura
-- =============================================================
SET NAMES utf8mb4;
USE tiendafacil;

INSERT INTO categoria (nombre) VALUES
  ('Granos'), ('Bebidas'), ('Lácteos'), ('Aseo'), ('Panadería');

INSERT INTO proveedor (nit, nombre, telefono) VALUES
  ('900123456-1', 'Distribuidora Costa', '6054301122'),
  ('800987654-3', 'Bebidas del Caribe', '6054217788'),
  ('901456789-2', 'Lácteos La Sierra', '3014567890');

INSERT INTO producto (codigo, nombre, precio_venta, stock, stock_minimo, id_categoria, id_proveedor) VALUES
  ('ARR01', 'Arroz 500 g',          2500, 40, 10, 1, 1),
  ('FRI01', 'Fríjol 500 g',         4800, 25,  8, 1, 1),
  ('GAS01', 'Gaseosa 1,5 L',        4000, 30, 10, 2, 2),
  ('AGU01', 'Agua 600 ml',          1500, 50, 12, 2, 2),
  ('LEC01', 'Leche entera 1 L',     4200, 20,  8, 3, 3),
  ('QUE01', 'Queso costeño 250 g',  6500,  4,  5, 3, 3),
  ('JAB01', 'Jabón de barra',       2800, 15,  5, 4, 1),
  ('PAN01', 'Pan tajado',           5200, 10,  4, 5, 1);

-- Contraseñas de ejemplo: en el sistema real se guardan cifradas (hash)
INSERT INTO usuario (nombre, correo, contrasena, rol) VALUES
  ('Administrador TiendaFácil', 'admin@tiendafacil.com', 'hash_ejemplo_admin', 'administrador'),
  ('Vendedor Turno Mañana',     'vendedor1@tiendafacil.com', 'hash_ejemplo_v1', 'vendedor');

INSERT INTO cliente (documento, nombre, telefono) VALUES
  ('1082000001', 'Cliente de prueba 1', '3001112233'),
  ('1082000002', 'Cliente de prueba 2', NULL);

INSERT INTO venta (fecha, metodo_pago, id_usuario, id_cliente) VALUES
  ('2026-11-20 08:15:00', 'efectivo',      2, NULL),
  ('2026-11-20 10:40:00', 'transferencia', 2, NULL),
  ('2026-11-20 17:05:00', 'fiado',         1, 1);

INSERT INTO detalle_venta (id_venta, id_producto, cantidad, precio_unitario) VALUES
  (1, 1, 2, 2500), (1, 3, 1, 4000),
  (2, 5, 2, 4200), (2, 8, 1, 5200),
  (3, 2, 1, 4800), (3, 7, 3, 2800);

-- Consultas de verificación
SELECT v.id_venta, v.fecha, v.metodo_pago,
       SUM(d.cantidad * d.precio_unitario) AS total
FROM venta v JOIN detalle_venta d ON d.id_venta = v.id_venta
GROUP BY v.id_venta, v.fecha, v.metodo_pago;

SELECT codigo, nombre, stock, stock_minimo
FROM producto WHERE stock <= stock_minimo;
