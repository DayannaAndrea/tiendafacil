package co.tiendafacil.fiados.servicio;

import co.tiendafacil.fiados.excepcion.ReglaNegocioException;
import co.tiendafacil.fiados.modelo.Cliente;
import co.tiendafacil.fiados.repositorio.ClienteRepositorio;
import co.tiendafacil.fiados.repositorio.MovimientoRepositorio;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Reglas del negocio para registrar, consultar, actualizar y eliminar clientes. */
@Service
public class ClienteServicio {

    private final ClienteRepositorio clienteRepositorio;
    private final MovimientoRepositorio movimientoRepositorio;

    public ClienteServicio(ClienteRepositorio clienteRepositorio, MovimientoRepositorio movimientoRepositorio) {
        this.clienteRepositorio = clienteRepositorio;
        this.movimientoRepositorio = movimientoRepositorio;
    }

    /** Lista los clientes; si hay texto de búsqueda filtra por nombre o documento. */
    @Transactional(readOnly = true)
    public List<Cliente> buscar(String texto) {
        if (texto == null || texto.isBlank()) {
            return clienteRepositorio.findAllByOrderByNombreAsc();
        }
        String limpio = texto.trim();
        return clienteRepositorio.findByNombreContainingIgnoreCaseOrDocumentoContainingOrderByNombreAsc(limpio, limpio);
    }

    @Transactional(readOnly = true)
    public List<Cliente> listarDeudores() {
        return clienteRepositorio.findBySaldoGreaterThanOrderBySaldoDesc(BigDecimal.ZERO);
    }

    @Transactional(readOnly = true)
    public Cliente obtener(Long idCliente) {
        return clienteRepositorio.findById(idCliente)
                .orElseThrow(() -> new ReglaNegocioException("El cliente no existe."));
    }

    /** Registra un cliente nuevo; el documento no se puede repetir. */
    @Transactional
    public Cliente registrar(Cliente cliente) {
        normalizar(cliente);
        if (clienteRepositorio.existsByDocumento(cliente.getDocumento())) {
            throw new ReglaNegocioException("Ya existe un cliente con el documento " + cliente.getDocumento() + ".");
        }
        cliente.setSaldo(BigDecimal.ZERO);
        return clienteRepositorio.save(cliente);
    }

    /** Actualiza los datos de contacto y el cupo; el documento y el saldo no se modifican aquí. */
    @Transactional
    public Cliente actualizar(Long idCliente, Cliente datos) {
        normalizar(datos);
        Cliente cliente = obtener(idCliente);
        if (datos.getCupoCredito().compareTo(cliente.getSaldo()) < 0) {
            throw new ReglaNegocioException("El cupo no puede ser menor que lo que el cliente debe actualmente.");
        }
        cliente.setNombre(datos.getNombre());
        cliente.setTelefono(datos.getTelefono());
        cliente.setCorreo(datos.getCorreo());
        cliente.setCupoCredito(datos.getCupoCredito());
        return clienteRepositorio.save(cliente);
    }

    /** Elimina un cliente solo si no debe nada y no tiene movimientos registrados. */
    @Transactional
    public void eliminar(Long idCliente) {
        Cliente cliente = obtener(idCliente);
        if (cliente.tieneDeuda()) {
            throw new ReglaNegocioException("No se puede eliminar: el cliente tiene un saldo pendiente.");
        }
        if (movimientoRepositorio.existsByClienteIdCliente(idCliente)) {
            throw new ReglaNegocioException("No se puede eliminar: el cliente tiene historial de movimientos.");
        }
        clienteRepositorio.delete(cliente);
    }

    /** Quita espacios sobrantes y deja vacíos como null en los campos opcionales. */
    private void normalizar(Cliente cliente) {
        cliente.setNombre(cliente.getNombre().trim().replaceAll("\\s+", " "));
        cliente.setTelefono(vacioANull(cliente.getTelefono()));
        cliente.setCorreo(vacioANull(cliente.getCorreo()));
    }

    private static String vacioANull(String valor) {
        return valor == null || valor.isBlank() ? null : valor.trim();
    }
}
