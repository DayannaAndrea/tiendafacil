package co.tiendafacil.inventario.servicio;

import co.tiendafacil.inventario.dao.ProductoDAO;
import co.tiendafacil.inventario.modelo.Producto;
import java.math.BigDecimal;
import java.sql.SQLException;
import java.sql.SQLIntegrityConstraintViolationException;
import java.util.List;
import java.util.Optional;

/**
 * Reglas del negocio del módulo de inventario.
 * Valida los datos antes de enviarlos a la base de datos.
 */
public class ProductoServicio {

    private final ProductoDAO productoDAO;

    public ProductoServicio(ProductoDAO productoDAO) {
        this.productoDAO = productoDAO;
    }

    public int registrarProducto(Producto producto) throws SQLException {
        validarProducto(producto);
        if (productoDAO.buscarPorCodigo(producto.getCodigo()).isPresent()) {
            throw new IllegalArgumentException("Ya existe un producto con el código " + producto.getCodigo());
        }
        return productoDAO.insertar(producto);
    }

    public List<Producto> consultarProductos() throws SQLException {
        return productoDAO.listarTodos();
    }

    public Optional<Producto> consultarPorCodigo(String codigo) throws SQLException {
        return productoDAO.buscarPorCodigo(codigo.trim().toUpperCase());
    }

    public List<Producto> consultarStockBajo() throws SQLException {
        return productoDAO.listarStockBajo();
    }

    public boolean actualizarProducto(Producto producto) throws SQLException {
        validarProducto(producto);
        return productoDAO.actualizar(producto);
    }

    public boolean eliminarProducto(String codigo) throws SQLException {
        try {
            return productoDAO.eliminar(codigo.trim().toUpperCase());
        } catch (SQLIntegrityConstraintViolationException e) {
            throw new IllegalArgumentException("No se puede eliminar: el producto ya tiene ventas registradas.");
        }
    }

    private void validarProducto(Producto producto) {
        if (producto.getCodigo() == null || !producto.getCodigo().matches("[A-Z0-9]{1,30}")) {
            throw new IllegalArgumentException("El código solo puede tener letras y números (máximo 30).");
        }
        if (producto.getNombre() == null || producto.getNombre().isBlank()) {
            throw new IllegalArgumentException("El nombre es obligatorio.");
        }
        if (producto.getPrecioVenta() == null || producto.getPrecioVenta().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("El precio debe ser mayor que cero.");
        }
        if (producto.getStock() < 0 || producto.getStockMinimo() < 0) {
            throw new IllegalArgumentException("El stock no puede ser negativo.");
        }
    }
}
