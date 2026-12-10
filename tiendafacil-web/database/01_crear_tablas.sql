-- =============================================================
-- Base de datos: tiendafacil
-- Proyecto: TiendaFácil - Sistema web de gestión de inventario y ventas
-- Aprendiz: Dayanna Andrea García Giraldo
-- Evidencia: GA6-220501096-AA2-EV02
-- Motor: MySQL 8 (InnoDB)
-- =============================================================

SET NAMES utf8mb4;
DROP DATABASE IF EXISTS tiendafacil;
CREATE DATABASE tiendafacil CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci;
USE tiendafacil;

-- -------------------------------------------------------------
-- Tabla: categoria
-- -------------------------------------------------------------
CREATE TABLE categoria (
  id_categoria INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre       VARCHAR(50)  NOT NULL,
  CONSTRAINT pk_categoria PRIMARY KEY (id_categoria),
  CONSTRAINT uq_categoria_nombre UNIQUE (nombre)
) ENGINE = InnoDB;

-- -------------------------------------------------------------
-- Tabla: proveedor
-- -------------------------------------------------------------
CREATE TABLE proveedor (
  id_proveedor INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nit          VARCHAR(20)  NOT NULL,
  nombre       VARCHAR(100) NOT NULL,
  telefono     VARCHAR(20)  NULL,
  CONSTRAINT pk_proveedor PRIMARY KEY (id_proveedor),
  CONSTRAINT uq_proveedor_nit UNIQUE (nit)
) ENGINE = InnoDB;

-- -------------------------------------------------------------
-- Tabla: producto
-- -------------------------------------------------------------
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

-- -------------------------------------------------------------
-- Tabla: usuario
-- -------------------------------------------------------------
CREATE TABLE usuario (
  id_usuario INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre     VARCHAR(100) NOT NULL,
  correo     VARCHAR(120) NOT NULL,
  contrasena VARCHAR(255) NOT NULL,
  rol        ENUM('administrador','vendedor') NOT NULL DEFAULT 'vendedor',
  CONSTRAINT pk_usuario PRIMARY KEY (id_usuario),
  CONSTRAINT uq_usuario_correo UNIQUE (correo)
) ENGINE = InnoDB;

-- -------------------------------------------------------------
-- Tabla: cliente
-- -------------------------------------------------------------
CREATE TABLE cliente (
  id_cliente INT UNSIGNED NOT NULL AUTO_INCREMENT,
  documento  VARCHAR(20)  NOT NULL,
  nombre     VARCHAR(100) NOT NULL,
  telefono   VARCHAR(20)  NULL,
  CONSTRAINT pk_cliente PRIMARY KEY (id_cliente),
  CONSTRAINT uq_cliente_documento UNIQUE (documento)
) ENGINE = InnoDB;

-- -------------------------------------------------------------
-- Tabla: venta
-- -------------------------------------------------------------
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

-- -------------------------------------------------------------
-- Tabla: detalle_venta
-- -------------------------------------------------------------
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
