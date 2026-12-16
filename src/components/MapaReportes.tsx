import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

import { Colores } from '@/constants/colores';
import type { Reporte } from '@/db/reportes';
import type { ReportePublico } from '@/servicios/reportesNube';

// Centro de Cuenca: región inicial del mapa
export const REGION_CUENCA = {
  latitude:       -2.9001,
  longitude:      -79.0059,
  latitudeDelta:  0.06,
  longitudeDelta: 0.06,
};

type Props = { reportes: Reporte[]; comunidad: ReportePublico[] };

/**
 * Versión para el celular (Android e iOS).
 * En el navegador se usa MapaReportes.web.tsx: Expo elige el archivo según la plataforma.
 */
export function MapaReportes({ reportes, comunidad }: Props) {
  return (
    <MapView style={styles.mapa} initialRegion={REGION_CUENCA}>
      {/* Pines rojos: mis reportes pendientes */}
      {reportes
        .filter(r => !r.resuelto && r.latitud != null && r.longitud != null)
        .map(r => (
          <Marker
            key={`mio-${r.id}`}
            coordinate={{ latitude: r.latitud!, longitude: r.longitud! }}
            title={r.titulo}
            description={r.barrio}
            pinColor="red"
          />
        ))}

      {/* Pines verdes: mis reportes resueltos */}
      {reportes
        .filter(r => r.resuelto && r.latitud != null && r.longitud != null)
        .map(r => (
          <Marker
            key={`mio-res-${r.id}`}
            coordinate={{ latitude: r.latitud!, longitude: r.longitud! }}
            title={r.titulo}
            description={r.barrio}
            pinColor="green"
          />
        ))}

      {/* Pines azules: reportes de la comunidad */}
      {comunidad.map(r => (
        <Marker
          key={`com-${r.id}`}
          coordinate={{ latitude: r.latitud, longitude: r.longitud }}
          title={r.titulo}
          description={`${r.barrio} · ${r.categoria}`}
          pinColor="blue"
        />
      ))}
    </MapView>
  );
}

const styles = StyleSheet.create({
  mapa: { flex: 1 },
});
