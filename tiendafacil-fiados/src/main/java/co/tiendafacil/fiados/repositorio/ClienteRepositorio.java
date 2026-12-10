package co.tiendafacil.fiados.repositorio;

import co.tiendafacil.fiados.modelo.Cliente;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

/** Acceso a datos de clientes. Spring Data genera las consultas a partir del nombre del método. */
public interface ClienteRepositorio extends JpaRepository<Cliente, Long> {

    boolean existsByDocumento(String documento);

    List<Cliente> findByNombreContainingIgnoreCaseOrDocumentoContainingOrderByNombreAsc(String nombre, String documento);

    List<Cliente> findAllByOrderByNombreAsc();

    List<Cliente> findBySaldoGreaterThanOrderBySaldoDesc(BigDecimal saldo);
}
