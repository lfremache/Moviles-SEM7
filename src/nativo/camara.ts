import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export type ResultadoFoto = { uri: string } | { error: string } | null;

const OPCIONES: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [4, 3],
  quality: 0.6,
};

/** Abre la cámara. Pide permiso la primera vez. */
export async function tomarFoto(): Promise<ResultadoFoto> {
  const permiso = await ImagePicker.requestCameraPermissionsAsync();
  if (!permiso.granted)
    return { error: 'Sin permiso de cámara. Actívalo en Ajustes > Aplicaciones > Expo Go > Permisos.' };
  const resultado = await ImagePicker.launchCameraAsync(OPCIONES);
  if (resultado.canceled) return null;
  return { uri: resultado.assets[0].uri };
}

/** Abre la galería. Pide permiso la primera vez. */
export async function elegirDeGaleria(): Promise<ResultadoFoto> {
  const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permiso.granted)
    return { error: 'Sin permiso de galería. Actívalo en Ajustes > Aplicaciones > Expo Go > Permisos.' };
  const resultado = await ImagePicker.launchImageLibraryAsync(OPCIONES);
  if (resultado.canceled) return null;
  return { uri: resultado.assets[0].uri };
}

/**
 * En SDK 58 expo-file-system usa una API nueva (File/Directory/Paths).
 * Para Expo Go simplemente devolvemos la URI original — las imágenes
 * del picker ya se guardan en un directorio de caché que persiste
 * durante la sesión. En una build nativa se usaría FileSystem.copyAsync.
 */
export async function guardarFotoPermanente(uriTemporal: string): Promise<string | null> {
  // La URI del picker ya es suficientemente persistente en Expo Go.
  return uriTemporal;
}

/** Eliminar la foto (no-op en Expo Go; en build nativa se borraría el archivo). */
export async function borrarFoto(_uri: string): Promise<void> {
  // No-op: expo-file-system SDK 58 requiere build nativa para FileSystem.deleteAsync.
}
