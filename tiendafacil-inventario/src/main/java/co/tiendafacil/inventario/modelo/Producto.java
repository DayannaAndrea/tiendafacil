package co.tiendafacil.inventario.modelo;

import java.math.BigDecimal;

/** Producto que vende la tienda y su inventario (tabla producto). */
public class Producto {

    private int idProducto;
    private String codigo;
    private String nombre;
    private BigDecimal precioVenta;
    private int stock;
    private int stockMinimo;
    private int idCategoria;
    private int idProveedor;
    private String nombreCategoria;

    public Producto() {
    }

    public Producto(String codigo, String nombre, BigDecimal precioVenta, int stock,
                    int stockMinimo, int idCategoria, int idProveedor) {
        this.codigo = codigo;
        this.nombre = nombre;
        this.precioVenta = precioVenta;
        this.stock = stock;
        this.stockMinimo = stockMinimo;
        this.idCategoria = idCategoria;
        this.idProveedor = idProveedor;
    }

    /** Indica si el stock llegó al mínimo definido. */
    public boolean tieneStockBajo() {
        return stock <= stockMinimo;
    }

    public int getIdProducto() {
        return idProducto;
    }

    public void setIdProducto(int idProducto) {
        this.idProducto = idProducto;
    }

    public String getCodigo() {
        return codigo;
    }

    public void setCodigo(String codigo) {
        this.codigo = codigo;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public BigDecimal getPrecioVenta() {
        return precioVenta;
    }

    public void setPrecioVenta(BigDecimal precioVenta) {
        this.precioVenta = precioVenta;
    }

    public int getStock() {
        return stock;
    }

    public void setStock(int stock) {
        this.stock = stock;
    }

    public int getStockMinimo() {
        return stockMinimo;
    }

    public void setStockMinimo(int stockMinimo) {
        this.stockMinimo = stockMinimo;
    }

    public int getIdCategoria() {
        return idCategoria;
    }

    public void setIdCategoria(int idCategoria) {
        this.idCategoria = idCategoria;
    }

    public int getIdProveedor() {
        return idProveedor;
    }

    public void setIdProveedor(int idProveedor) {
        this.idProveedor = idProveedor;
    }

    public String getNombreCategoria() {
        return nombreCategoria;
    }

    public void setNombreCategoria(String nombreCategoria) {
        this.nombreCategoria = nombreCategoria;
    }

    @Override
    public String toString() {
        return String.format("%-4d %-7s %-22s %-10s $%,10.0f  stock: %3d%s",
                idProducto, codigo, nombre, nombreCategoria == null ? "" : nombreCategoria,
                precioVenta, stock, tieneStockBajo() ? "  (STOCK BAJO)" : "");
    }
}
