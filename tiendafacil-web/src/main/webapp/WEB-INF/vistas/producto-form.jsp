<%-- Vista: formulario para registrar o editar un producto (envía por POST) --%>
<%@ page contentType="text/html;charset=UTF-8" pageEncoding="UTF-8" %>
<%@ page import="java.util.List, co.tiendafacil.web.modelo.Producto, co.tiendafacil.web.modelo.Categoria" %>
<%@ include file="encabezado.jsp" %>
<%
    Producto producto = (Producto) request.getAttribute("producto");
    boolean esEdicion = (Boolean) request.getAttribute("esEdicion");
    List<Categoria> categorias = (List<Categoria>) request.getAttribute("categorias");
%>
<h1><%= esEdicion ? "Editar producto" : "Nuevo producto" %></h1>

<% if (request.getAttribute("error") != null) { %>
    <p class="alerta error">${error}</p>
<% } %>

<form class="formulario" method="post" action="productos">
    <input type="hidden" name="esEdicion" value="<%= esEdicion %>">

    <label for="codigo">Código *</label>
    <input id="codigo" name="codigo" required maxlength="30" pattern="[A-Za-z0-9]+"
           value="<%= producto.getCodigo() == null ? "" : producto.getCodigo() %>" <%= esEdicion ? "readonly" : "" %>>

    <label for="nombre">Nombre *</label>
    <input id="nombre" name="nombre" required maxlength="100"
           value="<%= producto.getNombre() == null ? "" : producto.getNombre() %>">

    <label for="idCategoria">Categoría *</label>
    <select id="idCategoria" name="idCategoria" required>
        <option value="">Seleccione...</option>
        <% for (Categoria c : categorias) { %>
            <option value="<%= c.getIdCategoria() %>" <%= c.getIdCategoria() == producto.getIdCategoria() ? "selected" : "" %>><%= c.getNombre() %></option>
        <% } %>
    </select>

    <div class="fila">
        <div><label for="precioVenta">Precio de venta *</label>
            <input id="precioVenta" name="precioVenta" type="number" min="1" step="any" required
                   value="<%= producto.getPrecioVenta() == null ? "" : producto.getPrecioVenta().toPlainString() %>"></div>
        <div><label for="stock">Stock</label>
            <input id="stock" name="stock" type="number" min="0" value="<%= producto.getStock() %>"></div>
        <div><label for="stockMinimo">Stock mínimo</label>
            <input id="stockMinimo" name="stockMinimo" type="number" min="0" value="<%= esEdicion ? producto.getStockMinimo() : 5 %>"></div>
    </div>

    <div class="botones">
        <button type="submit" class="boton">Guardar</button>
        <a class="boton secundario" href="productos">Cancelar</a>
    </div>
</form>
<%@ include file="pie.jsp" %>
