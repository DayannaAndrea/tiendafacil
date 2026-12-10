<%-- Vista: listado de productos con búsqueda (GET) y eliminación (POST) --%>
<%@ page contentType="text/html;charset=UTF-8" pageEncoding="UTF-8" %>
<%@ page import="java.util.List, co.tiendafacil.web.modelo.Producto" %>
<%@ include file="encabezado.jsp" %>
<%
    List<Producto> productos = (List<Producto>) request.getAttribute("productos");
    String busqueda = request.getParameter("buscar") == null ? "" : request.getParameter("buscar");
    boolean soloStockBajo = "on".equals(request.getParameter("stockBajo"));
%>
<div class="titulo">
    <h1>Productos</h1>
    <a class="boton" href="productos?accion=nuevo">+ Nuevo producto</a>
</div>

<% if (request.getAttribute("mensaje") != null) { %>
    <p class="alerta">${mensaje}</p>
<% } %>

<%-- Formulario de búsqueda: método GET, los filtros quedan en la URL --%>
<form class="filtros" method="get" action="productos">
    <input type="search" name="buscar" placeholder="Buscar por nombre o código..." value="<%= busqueda %>">
    <label><input type="checkbox" name="stockBajo" <%= soloStockBajo ? "checked" : "" %>> Solo stock bajo</label>
    <button type="submit" class="boton secundario">Buscar</button>
</form>

<table>
    <thead>
    <tr><th>Código</th><th>Producto</th><th>Categoría</th><th class="der">Precio</th><th>Stock</th><th>Acciones</th></tr>
    </thead>
    <tbody>
    <% if (productos.isEmpty()) { %>
        <tr><td colspan="6" class="vacio">No se encontraron productos.</td></tr>
    <% } %>
    <% for (Producto p : productos) { %>
        <tr>
            <td><%= p.getCodigo() %></td>
            <td><%= p.getNombre() %></td>
            <td><%= p.getNombreCategoria() %></td>
            <td class="der">$ <%= String.format("%,.0f", p.getPrecioVenta()) %></td>
            <td><span class="etiqueta <%= p.tieneStockBajo() ? "bajo" : "ok" %>"><%= p.getStock() %><%= p.tieneStockBajo() ? " · Bajo" : "" %></span></td>
            <td class="acciones">
                <a class="boton secundario" href="productos?accion=editar&codigo=<%= p.getCodigo() %>">Editar</a>
                <%-- Eliminar usa POST porque modifica datos --%>
                <form method="post" action="productos" onsubmit="return confirm('¿Eliminar <%= p.getNombre() %>?');">
                    <input type="hidden" name="accion" value="eliminar">
                    <input type="hidden" name="codigo" value="<%= p.getCodigo() %>">
                    <button type="submit" class="boton peligro">Eliminar</button>
                </form>
            </td>
        </tr>
    <% } %>
    </tbody>
</table>
<p class="total">Total: <%= productos.size() %> productos</p>
<%@ include file="pie.jsp" %>
