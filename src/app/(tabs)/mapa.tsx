import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { MapaReportes } from '@/components/MapaReportes';
import { Colores } from '@/constants/colores';
import { useSesion } from '@/context/SesionContext';
import { obtenerReportes, type Reporte } from '@/db/reportes';
import { listarReportesPublicos, type ReportePublico } from '@/servicios/reportesNube';
import { supabaseConfigurado } from '@/servicios/supabase';

type EstadoNube = { tipo: 'cargando' } | { tipo: 'listo' } | { tipo: 'error'; mensaje: string };

export default function MapaScreen() {
  const { usuario } = useSesion();
  const [misReportes, setMisReportes]   = useState<Reporte[]>([]);
  const [comunidad,   setComunidad]     = useState<ReportePublico[]>([]);
  const [estadoNube,  setEstadoNube]    = useState<EstadoNube>({ tipo: 'cargando' });

  const cargar = useCallback(async () => {
    // 1. Siempre carga los reportes locales
    const locales = await obtenerReportes(usuario?.id);
    setMisReportes(locales);

    // 2. Intenta cargar los de la comunidad desde Supabase
    if (!supabaseConfigurado()) {
      setEstadoNube({ tipo: 'error', mensaje: 'Falta configurar Supabase (.env)' });
      return;
    }

    setEstadoNube({ tipo: 'cargando' });
    try {
      const publicos = await listarReportesPublicos();
      setComunidad(publicos);
      setEstadoNube({ tipo: 'listo' });
    } catch (e: any) {
      setEstadoNube({ tipo: 'error', mensaje: e.message ?? 'Sin conexión a Supabase' });
    }
  }, [usuario?.id]);

  useFocusEffect(useCallback(() => {
    cargar();
  }, [cargar]));

  return (
    <View style={styles.contenedor}>
      {/* Barra de estado de la nube */}
      <View style={styles.barra}>
        {estadoNube.tipo === 'cargando' && (
          <View style={styles.filaEstado}>
            <ActivityIndicator size="small" color={Colores.acento} />
            <Text style={styles.estadoTexto}>Cargando reportes de la comunidad…</Text>
          </View>
        )}
        {estadoNube.tipo === 'listo' && (
          <Text style={styles.estadoTexto}>
            📍 {misReportes.filter(r => r.latitud != null).length} míos
            · 🔵 {comunidad.length} de la comunidad
          </Text>
        )}
        {estadoNube.tipo === 'error' && (
          <View style={styles.filaEstado}>
            <Text style={[styles.estadoTexto, { color: Colores.error }]}>
              ⚠️ {estadoNube.mensaje}
            </Text>
            <Pressable onPress={cargar} style={styles.reintentar}>
              <Text style={styles.reintentarTexto}>Reintentar</Text>
            </Pressable>
          </View>
        )}
      </View>

      <MapaReportes reportes={misReportes} comunidad={comunidad} />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1 },
  barra: {
    backgroundColor: Colores.tarjeta,
    paddingHorizontal: 16,
    paddingVertical:   8,
    borderBottomWidth: 1,
    borderBottomColor: Colores.borde,
  },
  filaEstado:      { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  estadoTexto:     { fontSize: 13, color: Colores.textoSuave },
  reintentar:      { paddingHorizontal: 10, paddingVertical: 4, backgroundColor: Colores.primario, borderRadius: 8 },
  reintentarTexto: { color: '#FFF', fontSize: 12, fontWeight: '600' },
});
