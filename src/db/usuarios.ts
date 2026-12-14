import AsyncStorage from '@react-native-async-storage/async-storage';

import { compararSeguro, generarSal, generarToken, hashContrasena } from '@/seguridad/cifrado';
import { normalizarCorreo, validarRegistro, type DatosRegistro } from '@/seguridad/validacion';

export type Usuario = { id: number; nombre: string; correo: string; barrio: string };

// Mismo mensaje para "no existe" y "contraseña mala": no revelamos qué correos están registrados
export const ERROR_CREDENCIALES = 'Correo o contraseña incorrectos.';

const CLAVE_USUARIOS  = '@ecoreporte/usuarios';
const DIAS_SESION     = 7;

type UsuarioInterno = Usuario & { hash: string; sal: string };
type Sesion         = { token: string; usuarioId: number; expiraEn: string };

// ── helpers AsyncStorage ────────────────────────────────────────────────────

async function leerUsuarios(): Promise<UsuarioInterno[]> {
  const txt = await AsyncStorage.getItem(CLAVE_USUARIOS);
  if (!txt) return [];
  try { return JSON.parse(txt); } catch { return []; }
}

async function escribirUsuarios(lista: UsuarioInterno[]): Promise<void> {
  await AsyncStorage.setItem(CLAVE_USUARIOS, JSON.stringify(lista));
}

async function leerSesiones(): Promise<Sesion[]> {
  const txt = await AsyncStorage.getItem('@ecoreporte/sesiones');
  if (!txt) return [];
  try { return JSON.parse(txt); } catch { return []; }
}

async function escribirSesiones(lista: Sesion[]): Promise<void> {
  await AsyncStorage.setItem('@ecoreporte/sesiones', JSON.stringify(lista));
}

// ── API pública ─────────────────────────────────────────────────────────────

/** Crea la cuenta. Guarda hash + sal, nunca la contraseña. */
export async function registrarUsuario(datos: DatosRegistro): Promise<Usuario> {
  const error = validarRegistro(datos);
  if (error) throw new Error(error);

  const correo = normalizarCorreo(datos.correo);
  const lista  = await leerUsuarios();

  if (lista.find(u => u.correo === correo))
    throw new Error('Ese correo ya está registrado.');

  const sal  = generarSal();
  const hash = await hashContrasena(datos.contrasena, sal);
  const id   = lista.length > 0 ? Math.max(...lista.map(u => u.id)) + 1 : 1;

  const nuevo: UsuarioInterno = {
    id,
    nombre: datos.nombre.trim(),
    correo,
    barrio: datos.barrio.trim(),
    hash,
    sal,
  };

  await escribirUsuarios([...lista, nuevo]);
  return { id: nuevo.id, nombre: nuevo.nombre, correo: nuevo.correo, barrio: nuevo.barrio };
}

/** Verifica credenciales. Lanza ERROR_CREDENCIALES si algo falla. */
export async function verificarCredenciales(correo: string, contrasena: string): Promise<Usuario> {
  const c     = normalizarCorreo(correo);
  const lista = await leerUsuarios();
  const u     = lista.find(usr => usr.correo === c);

  if (!u) throw new Error(ERROR_CREDENCIALES);

  const ok = await compararSeguro(contrasena, u.sal, u.hash);
  if (!ok) throw new Error(ERROR_CREDENCIALES);

  return { id: u.id, nombre: u.nombre, correo: u.correo, barrio: u.barrio };
}

/** Crea un token de sesión válido por DIAS_SESION días. */
export async function crearSesion(usuarioId: number): Promise<string> {
  const token    = generarToken();
  const expiraEn = new Date(Date.now() + DIAS_SESION * 86_400_000).toISOString();
  const sesiones = await leerSesiones();
  await escribirSesiones([...sesiones, { token, usuarioId, expiraEn }]);
  return token;
}

/** Devuelve el usuario del token, o null si expiró/no existe. */
export async function usuarioDeSesion(token: string): Promise<Usuario | null> {
  const sesiones = await leerSesiones();
  const sesion   = sesiones.find(s => s.token === token);
  if (!sesion) return null;
  if (new Date(sesion.expiraEn) < new Date()) return null;

  const lista = await leerUsuarios();
  const u     = lista.find(usr => usr.id === sesion.usuarioId);
  if (!u) return null;
  return { id: u.id, nombre: u.nombre, correo: u.correo, barrio: u.barrio };
}

/** Elimina el token (cerrar sesión). */
export async function eliminarSesion(token: string): Promise<void> {
  const sesiones = await leerSesiones();
  await escribirSesiones(sesiones.filter(s => s.token !== token));
}
