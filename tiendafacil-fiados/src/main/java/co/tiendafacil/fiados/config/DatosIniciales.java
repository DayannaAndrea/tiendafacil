package co.tiendafacil.fiados.config;

import co.tiendafacil.fiados.modelo.Cliente;
import co.tiendafacil.fiados.repositorio.ClienteRepositorio;
import java.math.BigDecimal;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Carga dos clientes de ejemplo la primera vez que se ejecuta la aplicación. */
@Configuration
public class DatosIniciales {

    @Bean
    CommandLineRunner cargarClientesDeEjemplo(ClienteRepositorio clienteRepositorio) {
        return argumentos -> {
            if (clienteRepositorio.count() > 0) {
                return;
            }
            clienteRepositorio.save(crearCliente("1082000001", "Cliente de prueba uno", "3001112233", "200000"));
            clienteRepositorio.save(crearCliente("1082000002", "Cliente de prueba dos", null, "100000"));
        };
    }

    private static Cliente crearCliente(String documento, String nombre, String telefono, String cupo) {
        Cliente cliente = new Cliente();
        cliente.setDocumento(documento);
        cliente.setNombre(nombre);
        cliente.setTelefono(telefono);
        cliente.setCupoCredito(new BigDecimal(cupo));
        return cliente;
    }
}
