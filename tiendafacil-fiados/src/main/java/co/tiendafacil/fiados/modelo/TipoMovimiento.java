package co.tiendafacil.fiados.modelo;

/** Tipos de movimiento en la cuenta de un cliente. */
public enum TipoMovimiento {

    /** Venta fiada: aumenta lo que debe el cliente. */
    FIADO("Venta fiada"),

    /** Pago parcial o total: disminuye lo que debe el cliente. */
    ABONO("Abono");

    private final String descripcion;

    TipoMovimiento(String descripcion) {
        this.descripcion = descripcion;
    }

    public String getDescripcion() {
        return descripcion;
    }
}
