import * as Crypto from 'expo-crypto';

// Cuántas veces se repite el hash. Más vueltas = más lento para un atacante.
export const ITERACIONES = 1000;

const aHex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

/** Sal: 16 bytes aleatorios, distinta para cada usuario. */
export function generarSal(): string {
  return aHex(Crypto.getRandomBytes(16));
}

/** Token de sesión: 32 bytes aleatorios (imposible de adivinar). */
export function generarToken(): string {
  return aHex(Crypto.getRandomBytes(32));
}

/**
 * Hash de la contraseña con sal y estiramiento (SHA-256 repetido).
 * NUNCA guardamos la contraseña en texto plano.
 */
export async function hashContrasena(contrasena: string, sal: string): Promise<string> {
  let resultado = sal + contrasena;
  for (let i = 0; i < ITERACIONES; i++) {
    resultado = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      resultado
    );
  }
  return resultado;
}

/**
 * Comparación segura: rehashea con la sal guardada y compara.
 */
export async function compararSeguro(
  contrasena: string,
  sal: string,
  hashGuardado: string
): Promise<boolean> {
  const hashIntento = await hashContrasena(contrasena, sal);
  return hashIntento === hashGuardado;
}
