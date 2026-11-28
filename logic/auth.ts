import { UserSession } from '../types';

/** Respuesta de POST api/token/ (sin access/refresh). */
export type TokenUserData = {
  id: string;
  username: string;
  name: string;
  last_name: string;
  second_lastname?: string | null;
  coins: number;
  xp: number;
  pass_changed: boolean;
  location: string;
  location_id: string;
  location_name: string;
  fecha_nacimiento_empleado: string;
  icon: string;
};

/**
 * Convierte la respuesta del login en la sesión que se guarda en AsyncStorage.
 * GOTCHA: sin segundo apellido, `lastname` termina con un espacio. Hay pantallas
 * que hacen `lastname.split(' ')`, así que no cambies el formato sin revisarlas.
 */
export function mapTokenResponseToUser(
  userData: TokenUserData,
  accessToken: string
): UserSession {
  return {
    id: userData.id,
    username: userData.username,
    name: userData.name,
    lastname: `${userData.last_name} ${userData.second_lastname ?? ''}`,
    points: userData.coins,
    xp: userData.xp,
    passChanged: userData.pass_changed,
    location: userData.location,
    location_id: userData.location_id,
    locationName: userData.location_name,
    apellido_paterno_empleado: userData.last_name,
    apellido_materno_empleado: userData.second_lastname as string,
    fecha_nacimiento_empleado: userData.fecha_nacimiento_empleado,
    icon: userData.icon,
    accessToken,
  };
}

export type LoginState = { isLoading: boolean; user: UserSession | null };
export type LoginAction =
  | { type: 'RETRIEVE'; user: UserSession | null }
  | { type: 'LOGIN'; user: UserSession }
  | { type: 'LOGOUT' };

export const initialLoginState: LoginState = { isLoading: true, user: null };

/** GOTCHA: con una acción desconocida devuelve undefined. */
export function loginReducer(prevState: any, action: any) {
  switch (action.type) {
    case 'RETRIEVE':
      return { ...prevState, user: action.user, isLoading: false };
    case 'LOGIN':
      return { ...prevState, isLoading: false, user: action.user };
    case 'LOGOUT':
      return { ...prevState, isLoading: false, user: null };
  }
}

/**
 * Campo de nómina (Altateca) que hay que sincronizar en comunidad-api, o null
 * si no hay registro o ya coincide con el de la sesión.
 */
export function getCampoToSync(
  nominaRows: { campo: string }[],
  user: Pick<UserSession, 'locationName'>
) {
  if (nominaRows.length === 0) {
    return null;
  }
  const campo = nominaRows[0].campo;
  return campo !== user.locationName ? campo : null;
}

/** Aplica la respuesta de PUT api/campo_usuario/; si viene incompleta, deja la sesión igual. */
export function applyLocationUpdate(
  user: UserSession,
  res: { location_name?: string; location_id?: string }
): UserSession {
  const { location_name, location_id } = res;
  if (location_name && location_id) {
    return { ...user, location_id, locationName: location_name };
  }
  return user;
}

/** Hora (local del dispositivo) a partir de la cual se ofrece la encuesta del menú. */
export const MENU_SURVEY_HOUR = 13;

/**
 * Nuevo valor de la bandera de la encuesta del menú al abrir la app, o null si no cambia.
 * Antes de las 13:00 se reinicia; desde las 13:00, si está vacía, se activa ('true').
 * Tab.Menu la muestra cuando vale 'true' y la marca como 'done'.
 */
export function nextMenuSurveyFlag(
  hour: number,
  storedFlag: string | undefined
) {
  if (hour < MENU_SURVEY_HOUR) {
    return '';
  }
  return storedFlag === '' ? 'true' : null;
}

export function validateLoginForm(form: {
  user: string;
  password: string;
  isPrivacyTermsSigned: boolean;
  isChecked: boolean;
}) {
  if (!form.user) {
    return 'Ingrese un usuario';
  }
  if (!form.password) {
    return 'Ingrese una contraseña';
  }
  if (!form.isPrivacyTermsSigned && !form.isChecked) {
    return 'Necesitas aceptar términos y condiciones';
  }
  return null;
}

/** Validaciones locales del cambio de contraseña, en el orden en que se muestran. */
export function validatePasswordChange(
  password: { new: string; confirm: string; previous: string },
  source: string | undefined,
  defaultPass: string
) {
  if (!password.new) {
    return 'Ingresa tu nueva contraseña';
  }
  if (password.new === defaultPass) {
    return 'La contraseña no puede ser igual a la inicial';
  }
  if (password.new.length < 8) {
    return 'La contraseña debe tener al menos 8 caracteres';
  }
  if (password.new !== password.confirm) {
    return 'Las contraseñas no coinciden';
  }
  if (source === 'profile' && !password.previous) {
    return 'Ingresa tu contraseña actual';
  }
  return null;
}

/**
 * Mensaje para el usuario cuando falla el login.
 * Sin `response` es un error de red (o uno lanzado después del login, al guardar la sesión).
 */
export function getSignInErrorMessage(error: {
  response?: { status?: number };
  isAxiosError?: boolean;
}) {
  if (error?.response?.status === 401) {
    return 'Usuario o contraseña incorrectos';
  }
  if (error?.isAxiosError && !error.response) {
    return 'No hay conexión. Revisa tu internet e intenta de nuevo.';
  }
  return 'No se pudo iniciar sesión. Intenta más tarde.';
}
