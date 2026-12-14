import { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View, type TextInputProps } from 'react-native';

import { Colores } from '@/constants/colores';

type Props = TextInputProps & {
  etiqueta: string;
  esContrasena?: boolean;
  error?: string | null;
};

export default function Campo({ etiqueta, esContrasena, error, ...props }: Props) {
  const [oculto, setOculto] = useState(esContrasena ?? false);

  return (
    <View style={styles.contenedor}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <View style={styles.fila}>
        <TextInput
          style={[styles.input, error ? styles.inputError : null, esContrasena ? { flex: 1 } : null]}
          secureTextEntry={oculto}
          placeholderTextColor={Colores.textoSuave}
          autoCapitalize="none"
          {...props}
        />
        {esContrasena && (
          <TouchableOpacity style={styles.ojo} onPress={() => setOculto(v => !v)}>
            <Text style={styles.ojoTexto}>{oculto ? '👁️' : '🙈'}</Text>
          </TouchableOpacity>
        )}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: 4 },
  etiqueta: {
    fontSize: 13,
    fontWeight: '600',
    color: Colores.textoSuave,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  fila: { flexDirection: 'row', alignItems: 'center' },
  input: {
    flex: 1,
    backgroundColor: Colores.tarjeta,
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: Colores.texto,
  },
  inputError: { borderColor: Colores.error },
  ojo: {
    position: 'absolute',
    right: 12,
    padding: 4,
  },
  ojoTexto: { fontSize: 18 },
  error: { color: Colores.error, fontSize: 12 },
});
