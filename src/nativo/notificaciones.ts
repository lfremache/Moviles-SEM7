import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/**
 * Configura el manejador de notificaciones y pide permiso.
 * Llámalo UNA vez al arrancar la app (en _layout.tsx).
 */
export async function configurarNotificaciones(): Promise<void> {
  // Cómo se muestra la notificación mientras la app está abierta
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge:  true,
      shouldShowBanner: true,
      shouldShowList:   true,
    }),
  });

  if (Platform.OS === 'web') return;

  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return;

  // Canal requerido en Android 8+
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('ecoreporte', {
      name:       'EcoReporte',
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250, 250, 250],
    });
  }
}

/** Muestra una notificación local al guardar un reporte. */
export async function notificarReporteGuardado(titulo: string, pendientes: number): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '✅ Reporte guardado',
      body:  `"${titulo}" registrado. Tienes ${pendientes} reporte${pendientes !== 1 ? 's' : ''} pendiente${pendientes !== 1 ? 's' : ''}.`,
      sound: true,
    },
    trigger: null, // inmediata
  });
}

/** Cuenta los reportes pendientes del usuario para incluir en la notificación. */
export async function contarPendientes(usuarioId?: number): Promise<number> {
  // Importamos dinámicamente para no crear dependencia circular
  const { obtenerReportes } = await import('@/db/reportes');
  const lista = await obtenerReportes(usuarioId);
  return lista.filter(r => !r.resuelto).length;
}
