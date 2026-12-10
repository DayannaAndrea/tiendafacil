# TiendaFácil – Módulo de clientes y fiados (Spring Boot)

Módulo web del proyecto formativo **TiendaFácil** para controlar las **ventas fiadas** de la tienda:
registro de clientes con cupo de crédito, ventas fiadas, abonos y saldo pendiente.

**Aprendiz:** Dayanna Andrea García Giraldo · Análisis y Desarrollo de Software · SENA
**Evidencia:** GA7-220501096-AA3-EV01 – Codificación de módulos del software stand-alone, web y móvil

## Tecnologías (framework Java)
- **Spring Boot 3.3** (Spring MVC + Tomcat embebido)
- **Spring Data JPA / Hibernate** para la persistencia
- **Bean Validation** (`@NotBlank`, `@Pattern`, `@Size`, `@Email`, `@Positive`, `@PastOrPresent`…)
- **Thymeleaf** para las vistas HTML
- **MySQL 8**

## Historias de usuario que cubre
| HU | Como… quiero… para… | Pantalla |
|---|---|---|
| HU01 | Como tendero quiero registrar clientes con su cupo de crédito para controlar a quién le fío | Nuevo cliente |
| HU02 | Como tendero quiero buscar clientes por nombre o documento para encontrarlos rápido | Lista de clientes |
| HU03 | Como tendero quiero editar los datos y el cupo de un cliente para mantenerlos actualizados | Editar cliente |
| HU04 | Como tendero quiero registrar una venta fiada sin superar el cupo para no perder dinero | Cuenta del cliente |
| HU05 | Como tendero quiero registrar abonos para que el saldo del cliente se descuente | Cuenta del cliente |
| HU06 | Como tendero quiero ver los clientes que me deben y el total por cobrar | Deudores |
| HU07 | Como tendero quiero eliminar clientes sin deuda ni movimientos | Lista de clientes |

## Estructura (arquitectura por capas)
```
src/main/java/co/tiendafacil/fiados/
├── TiendaFacilFiadosApplication.java   → Clase principal
├── modelo/          Cliente, Movimiento, TipoMovimiento (entidades JPA con validaciones)
├── repositorio/     ClienteRepositorio, MovimientoRepositorio (Spring Data JPA)
├── servicio/        ClienteServicio, MovimientoServicio (reglas del negocio)
├── controlador/     ClienteControlador, InicioControlador (Spring MVC)
├── excepcion/       ReglaNegocioException
└── config/          DatosIniciales (clientes de ejemplo)
src/main/resources/
├── application.properties              → Conexión a MySQL
├── messages.properties                 → Mensajes de error de conversión
├── templates/clientes/                 → lista, formulario, detalle (Thymeleaf)
├── templates/fragmentos/plantilla.html → Encabezado, mensajes y pie reutilizables
└── static/css/estilos.css
```

## Estándares de codificación
Paquetes en minúsculas, clases en PascalCase, métodos en camelCase iniciando con verbo, constantes en
MAYÚSCULAS, Javadoc en clases y métodos públicos, inyección de dependencias por constructor.

## Cómo ejecutarlo
1. Tener MySQL en ejecución (la base de datos `tiendafacil_fiados` y sus tablas se crean solas).
2. Ajustar usuario y contraseña de MySQL en `src/main/resources/application.properties`.
3. Abrir la carpeta en **IntelliJ IDEA** (o VS Code con *Extension Pack for Java* y *Spring Boot Extension Pack*),
   esperar a que Maven descargue las dependencias y ejecutar `TiendaFacilFiadosApplication`.
4. Abrir `http://localhost:8080`
