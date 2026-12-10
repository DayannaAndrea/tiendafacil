# Servicio web de registro e inicio de sesión

Evidencia **GA7-220501096-AA5-EV01** · Diseño y desarrollo de servicios web – caso
Aprendiz: **Dayanna Andrea García Giraldo** · SENA – Análisis y Desarrollo de Software

Servicio web (API REST) que permite registrar usuarios e iniciar sesión. Si el usuario y la contraseña son correctos responde *Autenticación satisfactoria*; si no, responde *Error en la autenticación*.

## Tecnologías
- Node.js 18 o superior
- Express 4 (servidor y rutas)
- bcryptjs (cifrado de contraseñas)
- Archivo JSON como almacenamiento (`datos/usuarios.json`)

## Diseño del servicio

```
Cliente (Postman / app)  ──JSON──▶  servidor.js  ──▶  rutas.js  ──▶  repositorioUsuarios.js  ──▶  usuarios.json
                         ◀──JSON──                  (validación y bcrypt)
```

| Archivo | Responsabilidad |
|---------|-----------------|
| `src/servidor.js` | Crea el servidor, lee JSON y maneja errores y rutas inexistentes |
| `src/rutas.js` | Endpoints de registro e inicio de sesión, validaciones y cifrado |
| `src/repositorioUsuarios.js` | Lee y guarda los usuarios en el archivo JSON |

## Endpoints

URL base: `http://localhost:3000/api`

### POST /registro
Cuerpo:
```json
{ "usuario": "dayanna", "contrasena": "Clave1234" }
```
| Código | Caso | Respuesta |
|--------|------|-----------|
| 201 | Registro correcto | `{ "ok": true, "mensaje": "Usuario registrado correctamente.", "usuario": "dayanna" }` |
| 400 | Faltan datos o no cumplen las reglas | `{ "ok": false, "mensaje": "..." }` |
| 409 | El usuario ya existe | `{ "ok": false, "mensaje": "El usuario ya está registrado." }` |

Reglas: usuario de 4 a 20 caracteres (letras, números, punto o guion bajo); contraseña de mínimo 8 caracteres.

### POST /login
Cuerpo:
```json
{ "usuario": "dayanna", "contrasena": "Clave1234" }
```
| Código | Caso | Respuesta |
|--------|------|-----------|
| 200 | Datos correctos | `{ "ok": true, "mensaje": "Autenticación satisfactoria.", "usuario": "dayanna" }` |
| 401 | Usuario o contraseña incorrectos | `{ "ok": false, "mensaje": "Error en la autenticación." }` |
| 400 | Faltan datos | `{ "ok": false, "mensaje": "Debe enviar el usuario y la contraseña." }` |

## Cómo ejecutarlo
```bash
npm install
npm start
```
El servicio queda en `http://localhost:3000/api`.
