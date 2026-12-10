package co.tiendafacil.inventario.modelo;

/** Categoría que agrupa los productos (Granos, Bebidas, Lácteos...). */
public class Categoria {

    private int idCategoria;
    private String nombre;

    public Categoria(int idCategoria, String nombre) {
        this.idCategoria = idCategoria;
        this.nombre = nombre;
    }

    public int getIdCategoria() {
        return idCategoria;
    }

    public String getNombre() {
        return nombre;
    }

    @Override
    public String toString() {
        return idCategoria + " - " + nombre;
    }
}
