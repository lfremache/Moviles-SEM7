import { Redirect, Stack } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { Colores } from '@/constants/colores';
import { SesionProvider, useSesion } from '@/context/SesionContext';
import { configurarNotificaciones } from '@/nativo/notificaciones';

function NavegacionRaiz() {
  const { usuario, cargando } = useSesion();

  useEffect(() => {
    configurarNotificaciones();
  }, []);

  if (cargando) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colores.fondo }}>
        <ActivityIndicator size="large" color={Colores.acento} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: Colores.primario }, headerTintColor: '#FFF' }}>
      <Stack.Screen name="(tabs)"   options={{ headerShown: false }} />
      <Stack.Screen name="login"    options={{ title: 'Iniciar sesión', headerShown: false }} />
      <Stack.Screen name="registro" options={{ title: 'Crear cuenta',   headerShown: false }} />
      <Stack.Screen name="reporte/[id]" options={{ title: 'Detalle' }} />

      {/* Guard: redirige según estado de sesión */}
      {!usuario && <Redirect href={'/login' as any} />}
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SesionProvider>
      <NavegacionRaiz />
    </SesionProvider>
  );
}
