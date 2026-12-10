<%@ page contentType="text/html;charset=UTF-8" pageEncoding="UTF-8" %>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>TiendaFácil · Productos</title>
    <link rel="stylesheet" href="${pageContext.request.contextPath}/css/estilos.css">
</head>
<body>
<header class="barra">
    <a class="marca" href="${pageContext.request.contextPath}/productos">TiendaFácil</a>
    <nav>
        <a href="${pageContext.request.contextPath}/productos">Productos</a>
        <a href="${pageContext.request.contextPath}/productos?accion=nuevo">Nuevo producto</a>
        <a href="${pageContext.request.contextPath}/productos?stockBajo=on">Stock bajo</a>
    </nav>
</header>
<main class="contenido">
