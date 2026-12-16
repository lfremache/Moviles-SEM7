import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { FotoYUbicacion } from '@/components/FotoYUbicacion';
import ReporteItem from '@/components/ReporteItem';
import { Colores } from '@/constants/colores';
import { useSesion } from '@/context/SesionContext';
import {
  CATEGORIAS,
  type Categoria,
  type Reporte,
  crearReporte,
  eliminarReporte,
  marcarPublicado,
  marcarResuelto,
  obtenerReportes,
  validarReporte,
} from '@/db/reportes';
import { guardarFotoPermanente } from '@/nativo/camara';
import { contarPendientes, notificarReporteGuardado } from '@/nativo/notificaciones';
import type { Ubicacion } from '@/nativo/ubicacion';
import { publicarReporte } from '@/servicios/reportesNube';
import { supabaseConfigurado } from '@/servicios/supabase';
import { obtenerPerfil } from '@/storage/perfil';

export default function ReportesScreen() {
  const { usuario } = useSesion();

  const [titulo,    setTitulo]    = useState('');
  const [categoria, setCategoria] = useState<Categoria | ''>('');
  const [barrio,    setBarrio]    = useState('');
  const [fotoUri,   setFotoUri]   = useState<string | null>(null);
  const [ubicacion, setUbicacion] = useState<Ubicacion | null>(null);
  const [reportes,  setReportes]  = useState<Reporte[]>([]);
  const [error,     setError]     = useState<string | null>(null);
  const [filtro,    setFiltro]    = useState<Categoria | ''>('');
  const [publicandoId, setPublicandoId] = useState<number | null>(null);

  const cargar = useCallback(async () => {
    const lista = await obtenerReportes(usuario?.id);
    setReportes(lista);
  }, [usuario?.id]);

  useEffect(() => {
    (async () => {
      const p = await obtenerPerfil();
      if (p.barrio) setBarrio(p.barrio);
      await cargar();
    })();
  }, [cargar]);

  // Si el GPS devuelve un barrio, lo precarga en el campo
  useEffect(() => {
    if (ubicacion?.barrio) setBarrio(ubicacion.barrio);
  }, [ubicacion]);

  async function guardar() {
    const err = validarReporte({ titulo, categoria, barrio });
    if (err) { setError(err); return; }
    setError(null);

    // 1. Copiar foto a almacenamiento permanente
    const fotoGuardada = fotoUri ? await guardarFotoPermanente(fotoUri) : null;

    // 2. Guardar en AsyncStorage
    const tituloGuardado = titulo.trim();
    await crearReporte({
      titulo:    tituloGuardado,
      categoria: categoria as Categoria,
      barrio,
      usuarioId: usuario?.id,
      foto_uri:  fotoGuardada,
      latitud:   ubicacion?.latitud  ?? null,
      longitud:  ubicacion?.longitud ?? null,
    });

    // 3. Limpiar formulario
    setTitulo('');
    setFotoUri(null);
    setUbicacion(null);

    // 4. Refresca lista
    await cargar();

    // 5. Notificación local
    const pendientes = await contarPendientes(usuario?.id);
    await notificarReporteGuardado(tituloGuardado, pendientes);
  }

  async function handleToggle(id: number, resuelto: boolean) {
    await marcarResuelto(id, resuelto);
    await cargar();
  }

  async function handleEliminar(id: number) {
    await eliminarReporte(id, usuario?.id);
    await cargar();
  }

  async function handlePublicar(reporte: Reporte) {
    if (!supabaseConfigurado()) {
      setError('Falta configurar Supabase: revisa el archivo .env');
      return;
    }
    setPublicandoId(reporte.id);
    try {
      const remotoId = await publicarReporte(reporte);
      await marcarPublicado(reporte.id, remotoId);
      await cargar();
    } catch (e: any) {
      setError(e.message ?? 'No se pudo publicar. ¿Tienes conexión?');
    } finally {
      setPublicandoId(null);
    }
  }

  const reportesFiltrados = filtro ? reportes.filter(r => r.categoria === filtro) : reportes;
  const pendientes        = reportesFiltrados.filter(r => !r.resuelto).length;

  // Formulario como cabecera del FlatList
  const Cabecera = (
    <View style={styles.formulario}>
      <Text style={styles.subtitulo}>Nuevo reporte</Text>

      <TextInput
        style={styles.input}
        value={titulo}
        onChangeText={setTitulo}
        placeholder="Título (mín. 5 caracteres)"
        placeholderTextColor={Colores.textoSuave}
      />

      {/* Chips categoría */}
      <View style={styles.chips}>
        {CATEGORIAS.map(cat => (
          <TouchableOpacity
            key={cat.valor}
            style={[styles.chip, categoria === cat.valor && styles.chipActivo]}
            onPress={() => setCategoria(cat.valor)}
          >
            <Text style={[styles.chipTexto, categoria === cat.valor && styles.chipTextoActivo]}>
              {cat.icono} {cat.etiqueta}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput
        style={styles.input}
        value={barrio}
        onChangeText={setBarrio}
        placeholder="Barrio"
        placeholderTextColor={Colores.textoSuave}
      />

      {/* Foto y GPS */}
      <FotoYUbicacion
        fotoUri={fotoUri}
        onFoto={setFotoUri}
        ubicacion={ubicacion}
        onUbicacion={setUbicacion}
        onError={msg => { if (msg) setError(msg); }}
      />

      {error && <Text style={styles.error}>{error}</Text>}

      <TouchableOpacity style={styles.boton} onPress={guardar}>
        <Text style={styles.botonTexto}>Agregar reporte</Text>
      </TouchableOpacity>

      {/* Filtro por categoría */}
      <View style={styles.filtroFila}>
        <TouchableOpacity
          style={[styles.chip, filtro === '' && styles.chipActivo]}
          onPress={() => setFiltro('')}
        >
          <Text style={[styles.chipTexto, filtro === '' && styles.chipTextoActivo]}>🔍 Todos</Text>
        </TouchableOpacity>
        {CATEGORIAS.map(cat => (
          <TouchableOpacity
            key={cat.valor}
            style={[styles.chip, filtro === cat.valor && styles.chipActivo]}
            onPress={() => setFiltro(filtro === cat.valor ? '' : cat.valor)}
          >
            <Text style={[styles.chipTexto, filtro === cat.valor && styles.chipTextoActivo]}>
              {cat.icono} {cat.etiqueta}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.contador}>
        {reportesFiltrados.length} reportes · {pendientes} pendientes
      </Text>
    </View>
  );

  return (
    <FlatList
      style={styles.fondo}
      data={reportesFiltrados}
      keyExtractor={item => String(item.id)}
      ListHeaderComponent={Cabecera}
      renderItem={({ item }) => (
        <ReporteItem
          reporte={item}
          onToggle={handleToggle}
          onEliminar={handleEliminar}
          onPublicar={handlePublicar}
          publicando={publicandoId === item.id}
          onPress={() => router.push(`/reporte/${item.id}` as any)}
        />
      )}
      ListEmptyComponent={
        <Text style={styles.vacio}>
          {filtro ? 'No hay reportes en esta categoría.' : 'No hay reportes aún.'}
        </Text>
      }
      contentContainerStyle={styles.lista}
      keyboardShouldPersistTaps="handled"
    />
  );
}

const styles = StyleSheet.create({
  fondo:    { flex: 1, backgroundColor: Colores.fondo },
  formulario: {
    padding:           16,
    gap:               10,
    backgroundColor:   Colores.tarjeta,
    borderBottomWidth: 1,
    borderBottomColor: Colores.borde,
    marginBottom:      8,
  },
  subtitulo: { fontSize: 16, fontWeight: '700', color: Colores.primario },
  contador:  { fontSize: 14, fontWeight: '600', color: Colores.primario, marginTop: 4 },
  input: {
    backgroundColor: Colores.fondo,
    borderWidth:     1,
    borderColor:     Colores.borde,
    borderRadius:    10,
    paddingHorizontal: 14,
    paddingVertical:   10,
    fontSize:        15,
    color:           Colores.texto,
  },
  chips:     { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filtroFila:{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical:   6,
    borderRadius:      20,
    borderWidth:       1,
    borderColor:       Colores.borde,
    backgroundColor:   Colores.fondo,
  },
  chipActivo:      { backgroundColor: Colores.primario, borderColor: Colores.primario },
  chipTexto:       { fontSize: 13, color: Colores.textoSuave },
  chipTextoActivo: { color: '#FFF', fontWeight: '600' },
  error:  { color: Colores.error, fontSize: 13 },
  boton:  { backgroundColor: Colores.acento, borderRadius: 12, padding: 12, alignItems: 'center' },
  botonTexto: { color: Colores.primario, fontWeight: '700', fontSize: 15 },
  lista:  { paddingBottom: 20 },
  vacio:  { textAlign: 'center', color: Colores.textoSuave, marginTop: 40, fontSize: 15, padding: 16 },
});
