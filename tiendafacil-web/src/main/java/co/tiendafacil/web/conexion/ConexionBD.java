package co.tiendafacil.web.conexion;

import java.io.IOException;
import java.io.InputStream;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.Properties;

/**
 * Crea las conexiones JDBC con la base de datos tiendafacil.
 * Los datos de conexión se leen del archivo db.properties.
 */
public final class ConexionBD {

    private static final String ARCHIVO_CONFIGURACION = "/db.properties";
    private static final Properties CONFIGURACION = cargarConfiguracion();

    static {
        // En un servidor web el controlador JDBC se registra explícitamente
        try {
            Class.forName(CONFIGURACION.getProperty("db.driver", "com.mysql.cj.jdbc.Driver"));
        } catch (ClassNotFoundException e) {
            throw new IllegalStateException("No se encontró el controlador JDBC de MySQL", e);
        }
    }

    private ConexionBD() {
        // Clase de utilidad: no se crean objetos
    }

    /**
     * Abre una nueva conexión con la base de datos.
     *
     * @return conexión abierta; quien la usa debe cerrarla
     * @throws SQLException si no se puede conectar
     */
    public static Connection obtenerConexion() throws SQLException {
        return DriverManager.getConnection(
                CONFIGURACION.getProperty("db.url"),
                CONFIGURACION.getProperty("db.usuario"),
                CONFIGURACION.getProperty("db.contrasena"));
    }

    private static Properties cargarConfiguracion() {
        Properties propiedades = new Properties();
        try (InputStream entrada = ConexionBD.class.getResourceAsStream(ARCHIVO_CONFIGURACION)) {
            if (entrada == null) {
                throw new IllegalStateException("No se encontró el archivo db.properties");
            }
            propiedades.load(entrada);
        } catch (IOException e) {
            throw new IllegalStateException("No se pudo leer db.properties", e);
        }
        return propiedades;
    }
}
