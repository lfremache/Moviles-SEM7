import * as Location from 'expo-location';
import { Platform } from 'react-native';

export type Ubicacion         = { latitud: number; longitud: number; barrio: string | null };
export type ResultadoUbicacion = { ubicacion: Ubicacion } | { error: string };

/** Pide permiso y lee la posición actual con el GPS. */
export async function obtenerUbicacion(): Promise<ResultadoUbicacion> {
  if (Platform.OS === 'web')
    return { error: 'El GPS no está disponible en la web. Prueba en el celular.' };

  const permiso = await Location.requestForegroundPermissionsAsync();
  if (permiso.status !== 'granted')
    return { error: 'Sin permiso de ubicación. Actívalo en Ajustes > Aplicaciones > Expo Go > Permisos.' };

  try {
    const posicion = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    const { latitude: latitud, longitude: longitud } = posicion.coords;
    return { ubicacion: { latitud, longitud, barrio: await barrioAproximado(latitud, longitud) } };
  } catch {
    return { error: 'No se pudo leer el GPS. ¿Está activada la ubicación del teléfono?' };
  }
}

/** Convierte coordenadas a nombre de barrio con geocodificación inversa. */
async function barrioAproximado(lat: number, lon: number): Promise<string | null> {
  if (Platform.OS === 'web') return null;
  try {
    const [lugar] = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
    return lugar?.district ?? lugar?.subregion ?? lugar?.city ?? null;
  } catch {
    return null;
  }
}

/** Formatea coordenadas con 5 decimales para mostrar en la tarjeta. */
export function formatoCoordenadas(lat: number, lon: number): string {
  return `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
}
