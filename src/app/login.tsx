import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import Campo from '@/components/Campo';
import { estilosAuth } from '@/constants/estilosAuth';
import { useSesion } from '@/context/SesionContext';

export default function LoginScreen() {
  const { iniciarSesion, bloqueadoHasta } = useSesion();
  const [correo,     setCorreo]     = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error,      setError]      = useState<string | null>(null);
  const [cargando,   setCargando]   = useState(false);
  const [segundos,   setSegundos]   = useState(0);

  // Cuenta regresiva del bloqueo
  useEffect(() => {
    if (!bloqueadoHasta) { setSegundos(0); return; }
    const actualizar = () => {
      const restante = Math.ceil((bloqueadoHasta - Date.now()) / 1000);
      setSegundos(restante > 0 ? restante : 0);
    };
    actualizar();
    const id = setInterval(actualizar, 1000);
    return () => clearInterval(id);
  }, [bloqueadoHasta]);

  async function handleLogin() {
    if (segundos > 0) return;
    setError(null);
    setCargando(true);
    try {
      await iniciarSesion(correo, contrasena);
      // SesionContext actualizará usuario → NavegacionRaiz redirige a (tabs)
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={estilosAuth.fondo} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={estilosAuth.contenedor} keyboardShouldPersistTaps="handled">
        <Text style={estilosAuth.titulo}>🌿 EcoReporte</Text>
        <Text style={estilosAuth.subtitulo}>Inicia sesión para continuar</Text>

        <Campo
          etiqueta="Correo"
          value={correo}
          onChangeText={setCorreo}
          placeholder="correo@ejemplo.com"
          keyboardType="email-address"
        />
        <Campo
          etiqueta="Contraseña"
          value={contrasena}
          onChangeText={setContrasena}
          placeholder="Tu contraseña"
          esContrasena
        />

        {error   ? <Text style={estilosAuth.error}>{error}</Text> : null}
        {segundos > 0
          ? <Text style={estilosAuth.error}>⏳ Bloqueado. Espera {segundos} s…</Text>
          : null
        }

        <TouchableOpacity
          style={[estilosAuth.boton, (cargando || segundos > 0) && { opacity: 0.6 }]}
          onPress={handleLogin}
          disabled={cargando || segundos > 0}
        >
          <Text style={estilosAuth.botonTexto}>
            {cargando ? 'Entrando…' : 'Iniciar sesión'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={estilosAuth.enlace} onPress={() => router.push('/registro' as any)}>
          <Text style={estilosAuth.enlaceTexto}>¿No tienes cuenta? Regístrate</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
