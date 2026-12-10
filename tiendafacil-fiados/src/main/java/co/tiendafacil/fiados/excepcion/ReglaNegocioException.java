package co.tiendafacil.fiados.excepcion;

/** Se lanza cuando una operación no cumple una regla del negocio (por ejemplo, superar el cupo). */
public class ReglaNegocioException extends RuntimeException {

    public ReglaNegocioException(String mensaje) {
        super(mensaje);
    }
}
