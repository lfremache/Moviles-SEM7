import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { Colores } from '@/constants/colores';
import {
  CATEGORIAS,
  type Categoria,
  type Reporte,
  crearReporte,
  eliminarReporte,
  marcarResuelto,
  obtenerReportes,
  validarReporte,
} from '@/db/reportes';
import { obtenerPerfil } from '@/storage/perfil';
import ReporteItem from '@/components/ReporteItem';

export default function ReportesScreen() {
  const db = useSQLiteContext();

  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState<Categoria | ''>('');
  const [barrio, setBarrio] = useState('');
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    const lista = await obtenerReportes(db);
    setReportes(lista);
  }, [db]);

  // Cargar barrio del perfil al montar la pantalla
  useEffect(() => {
    (async () => {
      const p = await obtenerPerfil();
      if (p.barrio) setBarrio(p.barrio);
      await cargar();
    })();
  }, [cargar]);

  async function guardar() {
    const err = validarReporte({ titulo, categoria, barrio });
    if (err) { setError(err); return; }
    setError(null);
    await crearReporte(db, { titulo, categoria: categoria as Categoria, barrio });
    setTitulo('');         // 1. limpiar formulario
    await cargar();        // 2. refrescar el estado
  }

  async function handleToggle(id: number, resuelto: boolean) {
    await marcarResuelto(db, id, resuelto);
    await cargar();
  }

  async function handleEliminar(id: number) {
    await eliminarReporte(db, id);
    await cargar();
  }

  const pendientes = reportes.filter((r) => !r.resuelto).length;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.fondo}>
        {/* Formulario */}
        <ScrollView
          style={styles.formularioScroll}
          contentContainerStyle={styles.formulario}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.subtitulo}>Nuevo reporte</Text>

          <TextInput
            style={styles.input}
            value={titulo}
            onChangeText={setTitulo}
            placeholder="Título del reporte (mín. 5 caracteres)"
            placeholderTextColor={Colores.textoSuave}
          />

          {/* Chips de categoría */}
          <View style={styles.chips}>
            {CATEGORIAS.map((cat) => (
              <TouchableOpacity
                key={cat.valor}
                style={[
                  styles.chip,
                  categoria === cat.valor && styles.chipActivo,
                ]}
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

          {error && <Text style={styles.error}>{error}</Text>}

          <TouchableOpacity style={styles.boton} onPress={guardar}>
            <Text style={styles.botonTexto}>Agregar reporte</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Lista */}
        <View style={styles.listaContenedor}>
          <Text style={styles.subtitulo}>
            {reportes.length} reportes · {pendientes} pendientes
          </Text>

          <FlatList
            data={reportes}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <ReporteItem
                reporte={item}
                onToggle={handleToggle}
                onEliminar={handleEliminar}
              />
            )}
            ListEmptyComponent={
              <Text style={styles.vacio}>No hay reportes aún. ¡Agrega el primero!</Text>
            }
            contentContainerStyle={styles.lista}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  fondo: { flex: 1, backgroundColor: Colores.fondo },
  formularioScroll: { flexGrow: 0 },
  formulario: {
    padding: 16,
    gap: 10,
    backgroundColor: Colores.tarjeta,
    borderBottomWidth: 1,
    borderBottomColor: Colores.borde,
  },
  subtitulo: {
    fontSize: 16,
    fontWeight: '700',
    color: Colores.primario,
    marginBottom: 4,
  },
  input: {
    backgroundColor: Colores.fondo,
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: Colores.texto,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colores.borde,
    backgroundColor: Colores.fondo,
  },
  chipActivo: {
    backgroundColor: Colores.primario,
    borderColor: Colores.primario,
  },
  chipTexto: {
    fontSize: 13,
    color: Colores.textoSuave,
  },
  chipTextoActivo: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  error: {
    color: Colores.error,
    fontSize: 13,
  },
  boton: {
    backgroundColor: Colores.acento,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  botonTexto: {
    color: Colores.primario,
    fontWeight: '700',
    fontSize: 15,
  },
  listaContenedor: {
    flex: 1,
    padding: 16,
  },
  lista: {
    paddingBottom: 20,
  },
  vacio: {
    textAlign: 'center',
    color: Colores.textoSuave,
    marginTop: 40,
    fontSize: 15,
  },
});
