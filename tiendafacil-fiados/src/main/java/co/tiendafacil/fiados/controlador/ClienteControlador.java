package co.tiendafacil.fiados.controlador;

import co.tiendafacil.fiados.excepcion.ReglaNegocioException;
import co.tiendafacil.fiados.modelo.Cliente;
import co.tiendafacil.fiados.modelo.Movimiento;
import co.tiendafacil.fiados.modelo.TipoMovimiento;
import co.tiendafacil.fiados.servicio.ClienteServicio;
import co.tiendafacil.fiados.servicio.MovimientoServicio;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

/** Controlador web del módulo de clientes y fiados (patrón MVC). */
@Controller
@RequestMapping("/clientes")
public class ClienteControlador {

    private static final String VISTA_LISTA = "clientes/lista";
    private static final String VISTA_FORMULARIO = "clientes/formulario";
    private static final String VISTA_DETALLE = "clientes/detalle";
    private static final String REDIRECCION_LISTA = "redirect:/clientes";

    private final ClienteServicio clienteServicio;
    private final MovimientoServicio movimientoServicio;

    public ClienteControlador(ClienteServicio clienteServicio, MovimientoServicio movimientoServicio) {
        this.clienteServicio = clienteServicio;
        this.movimientoServicio = movimientoServicio;
    }

    /** Lista de clientes con búsqueda y filtro de deudores. */
    @GetMapping
    public String listar(@RequestParam(required = false) String buscar,
                         @RequestParam(defaultValue = "false") boolean deudores, Model modelo) {
        List<Cliente> clientes = deudores ? clienteServicio.listarDeudores() : clienteServicio.buscar(buscar);
        BigDecimal totalPorCobrar = clienteServicio.listarDeudores().stream()
                .map(Cliente::getSaldo).reduce(BigDecimal.ZERO, BigDecimal::add);
        modelo.addAttribute("clientes", clientes);
        modelo.addAttribute("buscar", buscar);
        modelo.addAttribute("deudores", deudores);
        modelo.addAttribute("totalPorCobrar", totalPorCobrar);
        return VISTA_LISTA;
    }

    @GetMapping("/nuevo")
    public String nuevo(Model modelo) {
        modelo.addAttribute("cliente", new Cliente());
        modelo.addAttribute("esEdicion", false);
        return VISTA_FORMULARIO;
    }

    /** Guarda un cliente nuevo. Si hay errores de validación vuelve al formulario. */
    @PostMapping
    public String registrar(@Valid @ModelAttribute("cliente") Cliente cliente, BindingResult errores,
                            Model modelo, RedirectAttributes redireccion) {
        if (errores.hasErrors()) {
            modelo.addAttribute("esEdicion", false);
            return VISTA_FORMULARIO;
        }
        try {
            clienteServicio.registrar(cliente);
        } catch (ReglaNegocioException e) {
            errores.rejectValue("documento", "duplicado", e.getMessage());
            modelo.addAttribute("esEdicion", false);
            return VISTA_FORMULARIO;
        }
        redireccion.addFlashAttribute("exito", "Cliente " + cliente.getNombre() + " registrado correctamente.");
        return REDIRECCION_LISTA;
    }

    @GetMapping("/{id}/editar")
    public String editar(@PathVariable Long id, Model modelo) {
        modelo.addAttribute("cliente", clienteServicio.obtener(id));
        modelo.addAttribute("esEdicion", true);
        return VISTA_FORMULARIO;
    }

    @PostMapping("/{id}")
    public String actualizar(@PathVariable Long id, @Valid @ModelAttribute("cliente") Cliente cliente,
                             BindingResult errores, Model modelo, RedirectAttributes redireccion) {
        cliente.setIdCliente(id);
        if (errores.hasErrors()) {
            modelo.addAttribute("esEdicion", true);
            return VISTA_FORMULARIO;
        }
        try {
            clienteServicio.actualizar(id, cliente);
        } catch (ReglaNegocioException e) {
            errores.rejectValue("cupoCredito", "cupo", e.getMessage());
            modelo.addAttribute("esEdicion", true);
            return VISTA_FORMULARIO;
        }
        redireccion.addFlashAttribute("exito", "Datos del cliente actualizados.");
        return REDIRECCION_LISTA;
    }

    @PostMapping("/{id}/eliminar")
    public String eliminar(@PathVariable Long id, RedirectAttributes redireccion) {
        try {
            clienteServicio.eliminar(id);
            redireccion.addFlashAttribute("exito", "Cliente eliminado.");
        } catch (ReglaNegocioException e) {
            redireccion.addFlashAttribute("error", e.getMessage());
        }
        return REDIRECCION_LISTA;
    }

    /** Cuenta del cliente: datos, saldo, historial y formulario de movimientos. */
    @GetMapping("/{id}")
    public String detalle(@PathVariable Long id, Model modelo) {
        if (!modelo.containsAttribute("movimiento")) {
            modelo.addAttribute("movimiento", new Movimiento());
        }
        cargarDetalle(id, modelo);
        return VISTA_DETALLE;
    }

    /** Registra una venta fiada o un abono para el cliente. */
    @PostMapping("/{id}/movimientos")
    public String registrarMovimiento(@PathVariable Long id, @Valid @ModelAttribute("movimiento") Movimiento movimiento,
                                      BindingResult errores, Model modelo, RedirectAttributes redireccion) {
        if (errores.hasErrors()) {
            cargarDetalle(id, modelo);
            return VISTA_DETALLE;
        }
        try {
            movimientoServicio.registrar(id, movimiento);
        } catch (ReglaNegocioException e) {
            errores.rejectValue("valor", "regla", e.getMessage());
            cargarDetalle(id, modelo);
            return VISTA_DETALLE;
        }
        redireccion.addFlashAttribute("exito", movimiento.getTipo().getDescripcion() + " registrado correctamente.");
        return "redirect:/clientes/" + id;
    }

    private void cargarDetalle(Long id, Model modelo) {
        modelo.addAttribute("cliente", clienteServicio.obtener(id));
        modelo.addAttribute("movimientos", movimientoServicio.listarPorCliente(id));
        modelo.addAttribute("tipos", TipoMovimiento.values());
    }

    /** Si se pide un cliente que no existe, vuelve a la lista con un mensaje. */
    @org.springframework.web.bind.annotation.ExceptionHandler(ReglaNegocioException.class)
    public String manejarNoEncontrado(ReglaNegocioException e, RedirectAttributes redireccion) {
        redireccion.addFlashAttribute("error", e.getMessage());
        return REDIRECCION_LISTA;
    }
}
