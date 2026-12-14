import AsyncStorage from '@react-native-async-storage/async-storage';

// En producción usaríamos expo-secure-store (llavero del sistema).
// Para Expo Go usamos AsyncStorage como respaldo equivalente.
const CLAVE_TOKEN = 'ecoreporte_token';

export async function guardarToken(token: string): Promise<void> {
  await AsyncStorage.setItem(CLAVE_TOKEN, token);
}

export async function leerToken(): Promise<string | null> {
  return AsyncStorage.getItem(CLAVE_TOKEN);
}

export async function borrarToken(): Promise<void> {
  await AsyncStorage.removeItem(CLAVE_TOKEN);
}
