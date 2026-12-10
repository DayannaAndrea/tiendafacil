package co.tiendafacil.inventario.dao;

import co.tiendafacil.inventario.conexion.ConexionBD;
import co.tiendafacil.inventario.modelo.Producto;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Implementación JDBC del CRUD de productos.
 * Usa PreparedStatement para evitar la inyección SQL y try-with-resources
 * para cerrar siempre las conexiones.
 */
public class ProductoDAOImpl implements ProductoDAO {

    private static final String SQL_INSERTAR =
            "INSERT INTO producto (codigo, nombre, precio_venta, stock, stock_minimo, id_categoria, id_proveedor) "
            + "VALUES (?, ?, ?, ?, ?, ?, ?)";
    private static final String SQL_SELECT_BASE =
            "SELECT p.id_producto, p.codigo, p.nombre, p.precio_venta, p.stock, p.stock_minimo, "
            + "p.id_categoria, p.id_proveedor, c.nombre AS categoria "
            + "FROM producto p JOIN categoria c ON c.id_categoria = p.id_categoria ";
    private static final String SQL_LISTAR = SQL_SELECT_BASE + "ORDER BY p.nombre";
    private static final String SQL_BUSCAR_CODIGO = SQL_SELECT_BASE + "WHERE p.codigo = ?";
    private static final String SQL_STOCK_BAJO = SQL_SELECT_BASE + "WHERE p.stock <= p.stock_minimo ORDER BY p.stock";
    private static final String SQL_ACTUALIZAR =
            "UPDATE producto SET nombre = ?, precio_venta = ?, stock = ?, stock_minimo = ?, "
            + "id_categoria = ?, id_proveedor = ? WHERE codigo = ?";
    private static final String SQL_ELIMINAR = "DELETE FROM producto WHERE codigo = ?";

    @Override
    public int insertar(Producto producto) throws SQLException {
        try (Connection conexion = ConexionBD.obtenerConexion();
             PreparedStatement sentencia = conexion.prepareStatement(SQL_INSERTAR, Statement.RETURN_GENERATED_KEYS)) {
            sentencia.setString(1, producto.getCodigo());
            sentencia.setString(2, producto.getNombre());
            sentencia.setBigDecimal(3, producto.getPrecioVenta());
            sentencia.setInt(4, producto.getStock());
            sentencia.setInt(5, producto.getStockMinimo());
            sentencia.setInt(6, producto.getIdCategoria());
            sentencia.setInt(7, producto.getIdProveedor());
            sentencia.executeUpdate();
            try (ResultSet llaves = sentencia.getGeneratedKeys()) {
                if (llaves.next()) {
                    producto.setIdProducto(llaves.getInt(1));
                }
            }
            return producto.getIdProducto();
        }
    }

    @Override
    public List<Producto> listarTodos() throws SQLException {
        return consultarLista(SQL_LISTAR);
    }

    @Override
    public Optional<Producto> buscarPorCodigo(String codigo) throws SQLException {
        try (Connection conexion = ConexionBD.obtenerConexion();
             PreparedStatement sentencia = conexion.prepareStatement(SQL_BUSCAR_CODIGO)) {
            sentencia.setString(1, codigo);
            try (ResultSet resultado = sentencia.executeQuery()) {
                return resultado.next() ? Optional.of(convertirFila(resultado)) : Optional.empty();
            }
        }
    }

    @Override
    public List<Producto> listarStockBajo() throws SQLException {
        return consultarLista(SQL_STOCK_BAJO);
    }

    @Override
    public boolean actualizar(Producto producto) throws SQLException {
        try (Connection conexion = ConexionBD.obtenerConexion();
             PreparedStatement sentencia = conexion.prepareStatement(SQL_ACTUALIZAR)) {
            sentencia.setString(1, producto.getNombre());
            sentencia.setBigDecimal(2, producto.getPrecioVenta());
            sentencia.setInt(3, producto.getStock());
            sentencia.setInt(4, producto.getStockMinimo());
            sentencia.setInt(5, producto.getIdCategoria());
            sentencia.setInt(6, producto.getIdProveedor());
            sentencia.setString(7, producto.getCodigo());
            return sentencia.executeUpdate() > 0;
        }
    }

    @Override
    public boolean eliminar(String codigo) throws SQLException {
        try (Connection conexion = ConexionBD.obtenerConexion();
             PreparedStatement sentencia = conexion.prepareStatement(SQL_ELIMINAR)) {
            sentencia.setString(1, codigo);
            return sentencia.executeUpdate() > 0;
        }
    }

    private List<Producto> consultarLista(String sql) throws SQLException {
        List<Producto> productos = new ArrayList<>();
        try (Connection conexion = ConexionBD.obtenerConexion();
             PreparedStatement sentencia = conexion.prepareStatement(sql);
             ResultSet resultado = sentencia.executeQuery()) {
            while (resultado.next()) {
                productos.add(convertirFila(resultado));
            }
        }
        return productos;
    }

    private Producto convertirFila(ResultSet fila) throws SQLException {
        Producto producto = new Producto();
        producto.setIdProducto(fila.getInt("id_producto"));
        producto.setCodigo(fila.getString("codigo"));
        producto.setNombre(fila.getString("nombre"));
        producto.setPrecioVenta(fila.getBigDecimal("precio_venta"));
        producto.setStock(fila.getInt("stock"));
        producto.setStockMinimo(fila.getInt("stock_minimo"));
        producto.setIdCategoria(fila.getInt("id_categoria"));
        producto.setIdProveedor(fila.getInt("id_proveedor"));
        producto.setNombreCategoria(fila.getString("categoria"));
        return producto;
    }
}
