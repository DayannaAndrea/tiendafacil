package co.tiendafacil.fiados.modelo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Cliente de la tienda al que se le puede vender fiado.
 * Las anotaciones de validación definen las reglas de cada campo.
 */
@Entity
@Table(name = "cliente")
public class Cliente {

    /** Cupo máximo que la tienda permite fiar a un cliente. */
    public static final String CUPO_LIMITE = "2000000";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_cliente")
    private Long idCliente;

    @NotBlank(message = "El documento es obligatorio.")
    @Pattern(regexp = "\\d{6,12}", message = "El documento debe tener solo números, entre 6 y 12 dígitos.")
    @Column(nullable = false, unique = true, length = 12)
    private String documento;

    @NotBlank(message = "El nombre es obligatorio.")
    @Size(min = 3, max = 80, message = "El nombre debe tener entre 3 y 80 caracteres.")
    @Pattern(regexp = "[A-Za-zÁÉÍÓÚáéíóúÑñÜü ]+", message = "El nombre solo puede tener letras y espacios.")
    @Column(nullable = false, length = 80)
    private String nombre;

    @Pattern(regexp = "^$|\\d{7,10}", message = "El teléfono debe tener solo números, entre 7 y 10 dígitos.")
    @Column(length = 10)
    private String telefono;

    @Email(message = "Escribe un correo válido, por ejemplo cliente@correo.com.")
    @Size(max = 100, message = "El correo no puede tener más de 100 caracteres.")
    @Column(length = 100)
    private String correo;

    @NotNull(message = "El cupo de crédito es obligatorio.")
    @DecimalMin(value = "0", message = "El cupo no puede ser negativo.")
    @DecimalMax(value = CUPO_LIMITE, message = "El cupo no puede superar $2.000.000.")
    @Digits(integer = 10, fraction = 0, message = "El cupo debe ser un valor entero en pesos.")
    @Column(name = "cupo_credito", nullable = false, precision = 12, scale = 0)
    private BigDecimal cupoCredito = new BigDecimal("100000");

    /** Lo que el cliente debe actualmente; lo calcula el sistema con cada movimiento. */
    @Column(nullable = false, precision = 12, scale = 0)
    private BigDecimal saldo = BigDecimal.ZERO;

    @Column(name = "fecha_registro", nullable = false, updatable = false)
    private LocalDate fechaRegistro;

    @PrePersist
    void asignarFechaRegistro() {
        if (fechaRegistro == null) {
            fechaRegistro = LocalDate.now();
        }
    }

    /** Valor que todavía se le puede fiar al cliente. */
    public BigDecimal getCupoDisponible() {
        return cupoCredito.subtract(saldo);
    }

    public boolean tieneDeuda() {
        return saldo.compareTo(BigDecimal.ZERO) > 0;
    }

    public Long getIdCliente() {
        return idCliente;
    }

    public void setIdCliente(Long idCliente) {
        this.idCliente = idCliente;
    }

    public String getDocumento() {
        return documento;
    }

    public void setDocumento(String documento) {
        this.documento = documento;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getTelefono() {
        return telefono;
    }

    public void setTelefono(String telefono) {
        this.telefono = telefono;
    }

    public String getCorreo() {
        return correo;
    }

    public void setCorreo(String correo) {
        this.correo = correo;
    }

    public BigDecimal getCupoCredito() {
        return cupoCredito;
    }

    public void setCupoCredito(BigDecimal cupoCredito) {
        this.cupoCredito = cupoCredito;
    }

    public BigDecimal getSaldo() {
        return saldo;
    }

    public void setSaldo(BigDecimal saldo) {
        this.saldo = saldo;
    }

    public LocalDate getFechaRegistro() {
        return fechaRegistro;
    }

    public void setFechaRegistro(LocalDate fechaRegistro) {
        this.fechaRegistro = fechaRegistro;
    }
}
