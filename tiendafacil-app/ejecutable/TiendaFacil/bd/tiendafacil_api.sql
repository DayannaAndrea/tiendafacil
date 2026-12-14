-- =============================================================
-- Base de datos tiendafacil de la aplicación integrada
-- Aprendiz: Dayanna Andrea García Giraldo - GA8-220501096-AA1-EV01
-- Ejecutar completo en MySQL Workbench (rayo) antes de iniciar la API
-- =============================================================
SET NAMES utf8mb4;

DROP DATABASE IF EXISTS tiendafacil;
CREATE DATABASE tiendafacil CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci;
USE tiendafacil;

CREATE TABLE categoria (
  id_categoria INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre       VARCHAR(50)  NOT NULL,
  CONSTRAINT pk_categoria PRIMARY KEY (id_categoria),
  CONSTRAINT uq_categoria_nombre UNIQUE (nombre)
) ENGINE = InnoDB;

CREATE TABLE proveedor (
  id_proveedor INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nit          VARCHAR(20)  NOT NULL,
  nombre       VARCHAR(100) NOT NULL,
  telefono     VARCHAR(20)  NULL,
  CONSTRAINT pk_proveedor PRIMARY KEY (id_proveedor),
  CONSTRAINT uq_proveedor_nit UNIQUE (nit)
) ENGINE = InnoDB;

CREATE TABLE producto (
  id_producto  INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  codigo       VARCHAR(30)   NOT NULL,
  nombre       VARCHAR(100)  NOT NULL,
  precio_venta DECIMAL(12,2) NOT NULL,
  stock        INT           NOT NULL DEFAULT 0,
  stock_minimo INT           NOT NULL DEFAULT 5,
  id_categoria INT UNSIGNED  NOT NULL,
  id_proveedor INT UNSIGNED  NOT NULL,
  CONSTRAINT pk_producto PRIMARY KEY (id_producto),
  CONSTRAINT uq_producto_codigo UNIQUE (codigo),
  CONSTRAINT ck_producto_precio CHECK (precio_venta > 0),
  CONSTRAINT ck_producto_stock CHECK (stock >= 0 AND stock_minimo >= 0),
  CONSTRAINT fk_producto_categoria FOREIGN KEY (id_categoria)
    REFERENCES categoria (id_categoria) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_producto_proveedor FOREIGN KEY (id_proveedor)
    REFERENCES proveedor (id_proveedor) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE = InnoDB;

CREATE TABLE usuario (
  id_usuario INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre     VARCHAR(100) NOT NULL,
  correo     VARCHAR(120) NOT NULL,
  contrasena VARCHAR(255) NOT NULL,
  rol        ENUM('administrador','vendedor') NOT NULL DEFAULT 'vendedor',
  CONSTRAINT pk_usuario PRIMARY KEY (id_usuario),
  CONSTRAINT uq_usuario_correo UNIQUE (correo)
) ENGINE = InnoDB;

CREATE TABLE cliente (
  id_cliente INT UNSIGNED NOT NULL AUTO_INCREMENT,
  documento  VARCHAR(20)  NOT NULL,
  nombre     VARCHAR(100) NOT NULL,
  telefono   VARCHAR(20)  NULL,
  CONSTRAINT pk_cliente PRIMARY KEY (id_cliente),
  CONSTRAINT uq_cliente_documento UNIQUE (documento)
) ENGINE = InnoDB;

CREATE TABLE venta (
  id_venta    INT UNSIGNED NOT NULL AUTO_INCREMENT,
  fecha       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  metodo_pago ENUM('efectivo','transferencia','fiado') NOT NULL DEFAULT 'efectivo',
  id_usuario  INT UNSIGNED NOT NULL,
  id_cliente  INT UNSIGNED NULL,
  CONSTRAINT pk_venta PRIMARY KEY (id_venta),
  CONSTRAINT fk_venta_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuario (id_usuario) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_venta_cliente FOREIGN KEY (id_cliente)
    REFERENCES cliente (id_cliente) ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE = InnoDB;

CREATE TABLE detalle_venta (
  id_venta        INT UNSIGNED  NOT NULL,
  id_producto     INT UNSIGNED  NOT NULL,
  cantidad        INT           NOT NULL,
  precio_unitario DECIMAL(12,2) NOT NULL,
  CONSTRAINT pk_detalle_venta PRIMARY KEY (id_venta, id_producto),
  CONSTRAINT ck_detalle_cantidad CHECK (cantidad > 0),
  CONSTRAINT ck_detalle_precio CHECK (precio_unitario > 0),
  CONSTRAINT fk_detalle_venta FOREIGN KEY (id_venta)
    REFERENCES venta (id_venta) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_detalle_producto FOREIGN KEY (id_producto)
    REFERENCES producto (id_producto) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE = InnoDB;
CREATE TABLE abono (
  id_abono   INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  id_cliente INT UNSIGNED  NOT NULL,
  fecha      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  valor      DECIMAL(12,2) NOT NULL,
  id_usuario INT UNSIGNED  NOT NULL,
  CONSTRAINT pk_abono PRIMARY KEY (id_abono),
  CONSTRAINT ck_abono_valor CHECK (valor > 0),
  CONSTRAINT fk_abono_cliente FOREIGN KEY (id_cliente)
    REFERENCES cliente (id_cliente) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_abono_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuario (id_usuario) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE = InnoDB;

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

-- Contraseñas cifradas con bcrypt: Admin1234 y Vendedor1234
INSERT INTO usuario (nombre, correo, contrasena, rol) VALUES
  ('Administrador TiendaFácil', 'admin@tiendafacil.com', '$2a$10$qBbK5Ebi53SQYIuUAk2cxe.7A9QQnpr1HuJvwltNRPT/LUWs05Mmu', 'administrador'),
  ('Vendedor Turno Mañana', 'vendedor@tiendafacil.com', '$2a$10$ayBuB8DxsUq1dt54L6WkjeEQYBuP/Jcvru9WVxM7SZR3ZaBCB23TO', 'vendedor');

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

-- Ventas de los últimos días (fechas relativas para que el panel y los reportes muestren datos)
INSERT INTO venta (fecha, metodo_pago, id_usuario, id_cliente) VALUES
  (DATE_SUB(NOW(), INTERVAL 3 DAY), 'efectivo',      2, NULL),
  (DATE_SUB(NOW(), INTERVAL 2 DAY), 'transferencia', 2, NULL),
  (DATE_SUB(NOW(), INTERVAL 1 DAY), 'efectivo',      1, NULL),
  (DATE_SUB(NOW(), INTERVAL 2 HOUR), 'efectivo',     2, NULL),
  (DATE_SUB(NOW(), INTERVAL 1 HOUR), 'fiado',        2, 1);

INSERT INTO detalle_venta (id_venta, id_producto, cantidad, precio_unitario) VALUES
  (4, 1, 4, 2500), (4, 3, 2, 4000),
  (5, 5, 3, 4200), (5, 8, 2, 5200),
  (6, 3, 4, 4000), (6, 4, 2, 1500),
  (7, 1, 2, 2500),
  (8, 6, 1, 6500), (8, 7, 1, 2800);

INSERT INTO abono (id_cliente, fecha, valor, id_usuario) VALUES
  (1, '2026-11-25 09:00:00', 5000, 1);
