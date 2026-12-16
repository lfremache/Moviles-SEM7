import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Colores } from '@/constants/colores';
import type { Reporte } from '@/db/reportes';
import { formatoCoordenadas } from '@/nativo/ubicacion';
import type { ReportePublico } from '@/servicios/reportesNube';

type Props = { reportes: Reporte[]; comunidad: ReportePublico[] };

// Un punto para la lista: puede venir de AsyncStorage (mío) o de Supabase (comunidad)
type Punto = { clave: string; titulo: string; latitud: number; longitud: number; icono: string };

/**
 * Versión para el navegador: react-native-maps no funciona en la web.
 * Mostramos la lista de puntos con un enlace a OpenStreetMap.
 */
export function MapaReportes({ reportes, comunidad }: Props) {
  const puntos: Punto[] = [
    ...reportes
      .filter(r => r.latitud != null && r.longitud != null)
      .map(r => ({
        clave:    `mio-${r.id}`,
        titulo:   r.titulo,
        latitud:  r.latitud!,
        longitud: r.longitud!,
        icono:    r.resuelto ? '✅' : '📍',
      })),
    ...comunidad.map(r => ({
      clave:    `com-${r.id}`,
      titulo:   r.titulo,
      latitud:  r.latitud,
      longitud: r.longitud,
      icono:    '🔵',
    })),
  ];

  if (puntos.length === 0) {
    return (
      <View style={styles.vacio}>
        <Text style={styles.vaciTexto}>No hay reportes con ubicación GPS aún.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.lista}>
      <Text style={styles.aviso}>
        🗺️ El mapa interactivo solo está disponible en el celular.
        Aquí puedes ver los puntos y abrirlos en OpenStreetMap.
      </Text>
      {puntos.map(p => (
        <Pressable
          key={p.clave}
          style={styles.fila}
          onPress={() => Linking.openURL(
            `https://www.openstreetmap.org/?mlat=${p.latitud}&mlon=${p.longitud}#map=17/${p.latitud}/${p.longitud}`
          )}
        >
          <Text style={styles.icono}>{p.icono}</Text>
          <View style={styles.info}>
            <Text style={styles.titulo}>{p.titulo}</Text>
            <Text style={styles.coords}>{formatoCoordenadas(p.latitud, p.longitud)}</Text>
          </View>
          <Text style={styles.enlace}>Ver →</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  vacio:      { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  vaciTexto:  { color: Colores.textoSuave, fontSize: 15, textAlign: 'center' },
  lista:      { padding: 16, gap: 10 },
  aviso:      { color: Colores.textoSuave, fontSize: 13, marginBottom: 8, textAlign: 'center' },
  fila: {
    flexDirection:   'row',
    alignItems:      'center',
    backgroundColor: Colores.tarjeta,
    borderRadius:    10,
    padding:         12,
    borderWidth:     1,
    borderColor:     Colores.borde,
    gap:             10,
  },
  icono:  { fontSize: 22 },
  info:   { flex: 1 },
  titulo: { fontSize: 14, fontWeight: '600', color: Colores.texto },
  coords: { fontSize: 12, color: Colores.textoSuave },
  enlace: { fontSize: 13, color: Colores.acento },
});
