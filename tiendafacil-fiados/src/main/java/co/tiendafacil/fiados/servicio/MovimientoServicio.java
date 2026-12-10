package co.tiendafacil.fiados.servicio;

import co.tiendafacil.fiados.excepcion.ReglaNegocioException;
import co.tiendafacil.fiados.modelo.Cliente;
import co.tiendafacil.fiados.modelo.Movimiento;
import co.tiendafacil.fiados.modelo.TipoMovimiento;
import co.tiendafacil.fiados.repositorio.ClienteRepositorio;
import co.tiendafacil.fiados.repositorio.MovimientoRepositorio;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Registra ventas fiadas y abonos, y mantiene actualizado el saldo del cliente. */
@Service
public class MovimientoServicio {

    private final MovimientoRepositorio movimientoRepositorio;
    private final ClienteRepositorio clienteRepositorio;
    private final ClienteServicio clienteServicio;

    public MovimientoServicio(MovimientoRepositorio movimientoRepositorio, ClienteRepositorio clienteRepositorio,
                              ClienteServicio clienteServicio) {
        this.movimientoRepositorio = movimientoRepositorio;
        this.clienteRepositorio = clienteRepositorio;
        this.clienteServicio = clienteServicio;
    }

    @Transactional(readOnly = true)
    public List<Movimiento> listarPorCliente(Long idCliente) {
        return movimientoRepositorio.findByClienteIdClienteOrderByFechaDescIdMovimientoDesc(idCliente);
    }

    /**
     * Registra un movimiento y actualiza el saldo en la misma transacción.
     * Un fiado no puede superar el cupo disponible y un abono no puede superar lo que se debe.
     */
    @Transactional
    public Movimiento registrar(Long idCliente, Movimiento movimiento) {
        Cliente cliente = clienteServicio.obtener(idCliente);
        BigDecimal valor = movimiento.getValor();

        if (movimiento.getTipo() == TipoMovimiento.FIADO) {
            if (valor.compareTo(cliente.getCupoDisponible()) > 0) {
                throw new ReglaNegocioException("El fiado supera el cupo disponible del cliente ($"
                        + String.format("%,.0f", cliente.getCupoDisponible()) + ").");
            }
            cliente.setSaldo(cliente.getSaldo().add(valor));
        } else {
            if (valor.compareTo(cliente.getSaldo()) > 0) {
                throw new ReglaNegocioException("El abono no puede ser mayor que el saldo pendiente ($"
                        + String.format("%,.0f", cliente.getSaldo()) + ").");
            }
            cliente.setSaldo(cliente.getSaldo().subtract(valor));
        }

        movimiento.setCliente(cliente);
        if (movimiento.getDescripcion() != null && movimiento.getDescripcion().isBlank()) {
            movimiento.setDescripcion(null);
        }
        clienteRepositorio.save(cliente);
        return movimientoRepositorio.save(movimiento);
    }
}
