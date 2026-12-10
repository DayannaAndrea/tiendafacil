package co.tiendafacil.web.dao;

import co.tiendafacil.web.conexion.ConexionBD;
import co.tiendafacil.web.modelo.Categoria;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

/** Consulta de categorías, usada para elegir la categoría de un producto. */
public class CategoriaDAO {

    private static final String SQL_LISTAR = "SELECT id_categoria, nombre FROM categoria ORDER BY nombre";

    public List<Categoria> listarTodas() throws SQLException {
        List<Categoria> categorias = new ArrayList<>();
        try (Connection conexion = ConexionBD.obtenerConexion();
             PreparedStatement sentencia = conexion.prepareStatement(SQL_LISTAR);
             ResultSet resultado = sentencia.executeQuery()) {
            while (resultado.next()) {
                categorias.add(new Categoria(resultado.getInt("id_categoria"), resultado.getString("nombre")));
            }
        }
        return categorias;
    }
}
