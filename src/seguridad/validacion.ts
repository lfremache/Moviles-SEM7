export type DatosRegistro = {
  nombre: string;
  correo: string;
  contrasena: string;
  confirmacion: string;
  barrio: string;
};

export function normalizarCorreo(correo: string): string {
  return correo.trim().toLowerCase();
}

export type RequisitosContrasena = {
  longitud: boolean;   // >= 8 caracteres
  mayuscula: boolean;  // al menos una mayúscula
  numero: boolean;     // al menos un número
};

export function verificarRequisitos(contrasena: string): RequisitosContrasena {
  return {
    longitud:  contrasena.length >= 8,
    mayuscula: /[A-Z]/.test(contrasena),
    numero:    /[0-9]/.test(contrasena),
  };
}

export function validarRegistro(datos: DatosRegistro): string | null {
  if (datos.nombre.trim().length < 3)
    return 'El nombre debe tener al menos 3 caracteres.';

  const correo = normalizarCorreo(datos.correo);
  if (!(/^[^\s@]+@[^\s@]+\.[^\s@]+$/).test(correo))
    return 'El correo no tiene un formato válido.';

  const req = verificarRequisitos(datos.contrasena);
  if (!req.longitud)   return 'La contraseña debe tener al menos 8 caracteres.';
  if (!req.mayuscula)  return 'La contraseña debe tener al menos una mayúscula.';
  if (!req.numero)     return 'La contraseña debe tener al menos un número.';

  if (datos.contrasena !== datos.confirmacion)
    return 'Las contraseñas no coinciden.';

  if (datos.barrio.trim().length === 0)
    return 'El barrio es obligatorio.';

  return null;
}
