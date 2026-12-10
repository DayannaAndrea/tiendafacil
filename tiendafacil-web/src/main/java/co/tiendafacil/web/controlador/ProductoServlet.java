package co.tiendafacil.web.controlador;

import co.tiendafacil.web.dao.CategoriaDAO;
import co.tiendafacil.web.dao.ProductoDAOImpl;
import co.tiendafacil.web.modelo.Producto;
import co.tiendafacil.web.servicio.ProductoServicio;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.math.BigDecimal;
import java.sql.SQLException;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Controlador del módulo de productos.
 * GET: listar, buscar y mostrar formularios. POST: guardar y eliminar.
 */
@WebServlet("/productos")
public class ProductoServlet extends HttpServlet {

    private static final String VISTA_LISTA = "/WEB-INF/vistas/productos.jsp";
    private static final String VISTA_FORMULARIO = "/WEB-INF/vistas/producto-form.jsp";
    private static final int ID_PROVEEDOR_POR_DEFECTO = 1;

    private final ProductoServicio productoServicio = new ProductoServicio(new ProductoDAOImpl());
    private final CategoriaDAO categoriaDAO = new CategoriaDAO();

    /** Peticiones GET: consultas y formularios (no modifican datos). */
    @Override
    protected void doGet(HttpServletRequest peticion, HttpServletResponse respuesta)
            throws ServletException, IOException {
        String accion = valorOVacio(peticion.getParameter("accion"));
        try {
            switch (accion) {
                case "nuevo" -> mostrarFormulario(peticion, respuesta, new Producto(), false);
                case "editar" -> mostrarFormularioEdicion(peticion, respuesta);
                default -> listarProductos(peticion, respuesta);
            }
        } catch (SQLException e) {
            throw new ServletException("Error al consultar la base de datos", e);
        }
    }

    /** Peticiones POST: operaciones que modifican datos (guardar y eliminar). */
    @Override
    protected void doPost(HttpServletRequest peticion, HttpServletResponse respuesta)
            throws ServletException, IOException {
        peticion.setCharacterEncoding("UTF-8");
        String accion = valorOVacio(peticion.getParameter("accion"));
        try {
            if ("eliminar".equals(accion)) {
                eliminarProducto(peticion, respuesta);
            } else {
                guardarProducto(peticion, respuesta);
            }
        } catch (SQLException e) {
            throw new ServletException("Error al guardar en la base de datos", e);
        }
    }

    private void listarProductos(HttpServletRequest peticion, HttpServletResponse respuesta)
            throws SQLException, ServletException, IOException {
        String busqueda = valorOVacio(peticion.getParameter("buscar")).toLowerCase();
        boolean soloStockBajo = "on".equals(peticion.getParameter("stockBajo"));
        List<Producto> productos = soloStockBajo
                ? productoServicio.consultarStockBajo()
                : productoServicio.consultarProductos();
        if (!busqueda.isEmpty()) {
            productos = productos.stream()
                    .filter(p -> p.getNombre().toLowerCase().contains(busqueda)
                            || p.getCodigo().toLowerCase().contains(busqueda))
                    .collect(Collectors.toList());
        }
        peticion.setAttribute("productos", productos);
        peticion.setAttribute("mensaje", peticion.getSession().getAttribute("mensaje"));
        peticion.getSession().removeAttribute("mensaje");
        peticion.getRequestDispatcher(VISTA_LISTA).forward(peticion, respuesta);
    }

    private void mostrarFormularioEdicion(HttpServletRequest peticion, HttpServletResponse respuesta)
            throws SQLException, ServletException, IOException {
        Optional<Producto> producto = productoServicio.consultarPorCodigo(valorOVacio(peticion.getParameter("codigo")));
        if (producto.isEmpty()) {
            respuesta.sendRedirect(peticion.getContextPath() + "/productos");
            return;
        }
        mostrarFormulario(peticion, respuesta, producto.get(), true);
    }

    private void mostrarFormulario(HttpServletRequest peticion, HttpServletResponse respuesta,
                                   Producto producto, boolean esEdicion)
            throws SQLException, ServletException, IOException {
        peticion.setAttribute("producto", producto);
        peticion.setAttribute("esEdicion", esEdicion);
        peticion.setAttribute("categorias", categoriaDAO.listarTodas());
        peticion.getRequestDispatcher(VISTA_FORMULARIO).forward(peticion, respuesta);
    }

    private void guardarProducto(HttpServletRequest peticion, HttpServletResponse respuesta)
            throws SQLException, ServletException, IOException {
        boolean esEdicion = "true".equals(peticion.getParameter("esEdicion"));
        Producto producto = new Producto();
        producto.setCodigo(valorOVacio(peticion.getParameter("codigo")).toUpperCase());
        producto.setNombre(valorOVacio(peticion.getParameter("nombre")));
        producto.setIdProveedor(ID_PROVEEDOR_POR_DEFECTO);
        try {
            producto.setPrecioVenta(new BigDecimal(peticion.getParameter("precioVenta")));
            producto.setStock(Integer.parseInt(peticion.getParameter("stock")));
            producto.setStockMinimo(Integer.parseInt(peticion.getParameter("stockMinimo")));
            producto.setIdCategoria(Integer.parseInt(peticion.getParameter("idCategoria")));
            if (esEdicion) {
                productoServicio.actualizarProducto(producto);
            } else {
                productoServicio.registrarProducto(producto);
            }
        } catch (NumberFormatException e) {
            peticion.setAttribute("error", "Revisa los valores numéricos: precio, stock y categoría.");
            mostrarFormulario(peticion, respuesta, producto, esEdicion);
            return;
        } catch (IllegalArgumentException e) {
            peticion.setAttribute("error", e.getMessage());
            mostrarFormulario(peticion, respuesta, producto, esEdicion);
            return;
        }
        peticion.getSession().setAttribute("mensaje",
                esEdicion ? "Producto actualizado correctamente." : "Producto registrado correctamente.");
        // Patrón POST-Redirect-GET: evita que se reenvíe el formulario al recargar
        respuesta.sendRedirect(peticion.getContextPath() + "/productos");
    }

    private void eliminarProducto(HttpServletRequest peticion, HttpServletResponse respuesta)
            throws SQLException, IOException {
        String codigo = valorOVacio(peticion.getParameter("codigo"));
        String mensaje;
        try {
            mensaje = productoServicio.eliminarProducto(codigo)
                    ? "Producto " + codigo + " eliminado."
                    : "No existe un producto con ese código.";
        } catch (IllegalArgumentException e) {
            mensaje = e.getMessage();
        }
        peticion.getSession().setAttribute("mensaje", mensaje);
        respuesta.sendRedirect(peticion.getContextPath() + "/productos");
    }

    private static String valorOVacio(String valor) {
        return valor == null ? "" : valor.trim();
    }
}
