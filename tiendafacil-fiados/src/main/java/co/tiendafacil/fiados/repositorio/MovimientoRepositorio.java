package co.tiendafacil.fiados.repositorio;

import co.tiendafacil.fiados.modelo.Movimiento;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

/** Acceso a datos de los movimientos (ventas fiadas y abonos). */
public interface MovimientoRepositorio extends JpaRepository<Movimiento, Long> {

    List<Movimiento> findByClienteIdClienteOrderByFechaDescIdMovimientoDesc(Long idCliente);

    boolean existsByClienteIdCliente(Long idCliente);
}
