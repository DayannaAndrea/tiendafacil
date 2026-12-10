package co.tiendafacil.fiados;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Punto de entrada del módulo de clientes y fiados de TiendaFácil.
 * Al ejecutarla se inicia el servidor en http://localhost:8080
 */
@SpringBootApplication
public class TiendaFacilFiadosApplication {

    public static void main(String[] args) {
        SpringApplication.run(TiendaFacilFiadosApplication.class, args);
    }
}
