/**
 * Acceso a los datos de los usuarios.
 * Los usuarios se guardan en el archivo datos/usuarios.json para que el
 * servicio funcione sin necesidad de instalar una base de datos.
 */
import { readFile, writeFile } from 'node:fs/promises';

const RUTA_ARCHIVO = new URL('../datos/usuarios.json', import.meta.url);

/** Lee la lista de usuarios; si el archivo no existe devuelve una lista vacía */
async function leerUsuarios() {
  try {
    return JSON.parse(await readFile(RUTA_ARCHIVO, 'utf-8'));
  } catch {
    return [];
  }
}

/** Busca un usuario por su nombre (sin distinguir mayúsculas y minúsculas) */
export async function buscarUsuario(usuario) {
  const usuarios = await leerUsuarios();
  return usuarios.find((u) => u.usuario.toLowerCase() === usuario.toLowerCase());
}

/** Agrega un usuario nuevo y guarda el archivo */
export async function guardarUsuario(nuevoUsuario) {
  const usuarios = await leerUsuarios();
  usuarios.push(nuevoUsuario);
  await writeFile(RUTA_ARCHIVO, JSON.stringify(usuarios, null, 2));
}
