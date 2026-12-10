package co.tiendafacil.inventario;

import co.tiendafacil.inventario.dao.CategoriaDAO;
import co.tiendafacil.inventario.dao.ProductoDAOImpl;
import co.tiendafacil.inventario.modelo.Categoria;
import co.tiendafacil.inventario.modelo.Producto;
import co.tiendafacil.inventario.servicio.ProductoServicio;
import java.math.BigDecimal;
import java.sql.SQLException;
import java.util.List;
import java.util.Optional;
import java.util.Scanner;

/**
 * Módulo de inventario de TiendaFácil.
 * Menú de consola para registrar, consultar, actualizar y eliminar productos.
 */
public class App {

    private static final Scanner ENTRADA = new Scanner(System.in);
    private static final ProductoServicio PRODUCTO_SERVICIO = new ProductoServicio(new ProductoDAOImpl());
    private static final CategoriaDAO CATEGORIA_DAO = new CategoriaDAO();
    private static final int ID_PROVEEDOR_POR_DEFECTO = 1;

    public static void main(String[] args) {
        int opcion;
        do {
            mostrarMenu();
            opcion = leerEntero("Elige una opción: ");
            try {
                ejecutarOpcion(opcion);
            } catch (IllegalArgumentException e) {
                System.out.println("  [AVISO] " + e.getMessage());
            } catch (SQLException e) {
                System.out.println("  [ERROR] Error de base de datos: " + e.getMessage());
            }
        } while (opcion != 0);
        System.out.println("Hasta pronto.");
    }

    private static void mostrarMenu() {
        System.out.println();
        System.out.println("===== TIENDAFÁCIL · MÓDULO DE INVENTARIO =====");
        System.out.println("1. Registrar producto");
        System.out.println("2. Consultar todos los productos");
        System.out.println("3. Buscar producto por código");
        System.out.println("4. Consultar productos con stock bajo");
        System.out.println("5. Actualizar producto");
        System.out.println("6. Eliminar producto");
        System.out.println("0. Salir");
    }

    private static void ejecutarOpcion(int opcion) throws SQLException {
        switch (opcion) {
            case 1 -> registrarProducto();
            case 2 -> imprimirLista(PRODUCTO_SERVICIO.consultarProductos());
            case 3 -> buscarProducto();
            case 4 -> imprimirLista(PRODUCTO_SERVICIO.consultarStockBajo());
            case 5 -> actualizarProducto();
            case 6 -> eliminarProducto();
            case 0 -> { }
            default -> System.out.println("  Opción no válida.");
        }
    }

    private static void registrarProducto() throws SQLException {
        System.out.println("-- Registrar producto --");
        String codigo = leerTexto("Código: ").toUpperCase();
        Producto producto = leerDatosProducto(codigo);
        int idGenerado = PRODUCTO_SERVICIO.registrarProducto(producto);
        System.out.println("  [OK] Producto registrado con id " + idGenerado);
    }

    private static void buscarProducto() throws SQLException {
        String codigo = leerTexto("Código a buscar: ");
        Optional<Producto> producto = PRODUCTO_SERVICIO.consultarPorCodigo(codigo);
        System.out.println(producto.map(Producto::toString).orElse("  No existe un producto con ese código."));
    }

    private static void actualizarProducto() throws SQLException {
        String codigo = leerTexto("Código del producto a actualizar: ").toUpperCase();
        Optional<Producto> existente = PRODUCTO_SERVICIO.consultarPorCodigo(codigo);
        if (existente.isEmpty()) {
            System.out.println("  No existe un producto con ese código.");
            return;
        }
        System.out.println("  Actual: " + existente.get());
        Producto producto = leerDatosProducto(codigo);
        if (PRODUCTO_SERVICIO.actualizarProducto(producto)) {
            System.out.println("  [OK] Producto actualizado.");
        }
    }

    private static void eliminarProducto() throws SQLException {
        String codigo = leerTexto("Código del producto a eliminar: ");
        String confirmacion = leerTexto("¿Seguro que deseas eliminarlo? (s/n): ");
        if (!confirmacion.equalsIgnoreCase("s")) {
            System.out.println("  Operación cancelada.");
            return;
        }
        boolean eliminado = PRODUCTO_SERVICIO.eliminarProducto(codigo);
        System.out.println(eliminado ? "  [OK] Producto eliminado." : "  No existe un producto con ese código.");
    }

    private static Producto leerDatosProducto(String codigo) throws SQLException {
        String nombre = leerTexto("Nombre: ");
        BigDecimal precio = leerDecimal("Precio de venta: ");
        int stock = leerEntero("Stock: ");
        int stockMinimo = leerEntero("Stock mínimo: ");
        List<Categoria> categorias = CATEGORIA_DAO.listarTodas();
        categorias.forEach(categoria -> System.out.println("   " + categoria));
        int idCategoria = leerEntero("Id de la categoría: ");
        return new Producto(codigo, nombre, precio, stock, stockMinimo, idCategoria, ID_PROVEEDOR_POR_DEFECTO);
    }

    private static void imprimirLista(List<Producto> productos) {
        if (productos.isEmpty()) {
            System.out.println("  No hay productos para mostrar.");
            return;
        }
        System.out.printf("%-4s %-7s %-22s %-10s %11s%n", "ID", "CÓDIGO", "NOMBRE", "CATEGORÍA", "PRECIO");
        productos.forEach(System.out::println);
    }

    private static String leerTexto(String mensaje) {
        System.out.print(mensaje);
        return ENTRADA.nextLine().trim();
    }

    private static BigDecimal leerDecimal(String mensaje) {
        while (true) {
            try {
                return new BigDecimal(leerTexto(mensaje));
            } catch (NumberFormatException e) {
                System.out.println("  Escribe un valor numérico, por ejemplo 2500.");
            }
        }
    }

    private static int leerEntero(String mensaje) {
        while (true) {
            try {
                return Integer.parseInt(leerTexto(mensaje));
            } catch (NumberFormatException e) {
                System.out.println("  Escribe un número válido.");
            }
        }
    }
}
