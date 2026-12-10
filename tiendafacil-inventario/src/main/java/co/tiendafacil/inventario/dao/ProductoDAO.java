package co.tiendafacil.inventario.dao;

import co.tiendafacil.inventario.modelo.Producto;
import java.sql.SQLException;
import java.util.List;
import java.util.Optional;

/** Operaciones de acceso a datos (CRUD) para la tabla producto. */
public interface ProductoDAO {

    /** Inserta un producto y devuelve el id generado. */
    int insertar(Producto producto) throws SQLException;

    /** Consulta todos los productos ordenados por nombre. */
    List<Producto> listarTodos() throws SQLException;

    /** Consulta un producto por su código. */
    Optional<Producto> buscarPorCodigo(String codigo) throws SQLException;

    /** Consulta los productos cuyo stock está en el mínimo o por debajo. */
    List<Producto> listarStockBajo() throws SQLException;

    /** Actualiza los datos de un producto; devuelve true si existía. */
    boolean actualizar(Producto producto) throws SQLException;

    /** Elimina un producto por su código; devuelve true si existía. */
    boolean eliminar(String codigo) throws SQLException;
}
