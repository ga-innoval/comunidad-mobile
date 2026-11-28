import {
  applyLocationUpdate,
  getCampoToSync,
  getSignInErrorMessage,
  initialLoginState,
  loginReducer,
  mapTokenResponseToUser,
  nextMenuSurveyFlag,
  validateLoginForm,
  validatePasswordChange,
} from '../auth';

const tokenData = {
  id: '7',
  username: '000123',
  name: 'Ana',
  last_name: 'López',
  second_lastname: 'Ruiz',
  coins: 40,
  xp: 150,
  pass_changed: true,
  location: '3',
  location_id: '3',
  location_name: 'RANCHO NORTE',
  fecha_nacimiento_empleado: '1990-05-01',
  icon: 'happy',
};

describe('mapTokenResponseToUser', () => {
  it('mapea la respuesta de api/token/ a la sesión', () => {
    expect(mapTokenResponseToUser(tokenData, 'acc')).toEqual({
      id: '7',
      username: '000123',
      name: 'Ana',
      lastname: 'López Ruiz',
      points: 40,
      xp: 150,
      passChanged: true,
      location: '3',
      location_id: '3',
      locationName: 'RANCHO NORTE',
      apellido_paterno_empleado: 'López',
      apellido_materno_empleado: 'Ruiz',
      fecha_nacimiento_empleado: '1990-05-01',
      icon: 'happy',
      accessToken: 'acc',
    });
  });

  it('GOTCHA: sin segundo apellido, lastname termina con espacio', () => {
    const user = mapTokenResponseToUser(
      { ...tokenData, second_lastname: null },
      'acc'
    );
    expect(user.lastname).toBe('López ');
    expect(user.apellido_materno_empleado).toBeNull();
  });

  // Las pantallas deben leer user.accessToken y user.location_id.
  it('la sesión no tiene token.access ni locationId', () => {
    const user: any = mapTokenResponseToUser(tokenData, 'acc');
    expect(user.token).toBeUndefined();
    expect(user.locationId).toBeUndefined();
  });
});

describe('loginReducer', () => {
  const user: any = { id: '1' };

  it('arranca cargando y sin usuario', () => {
    expect(initialLoginState).toEqual({ isLoading: true, user: null });
  });

  it('RETRIEVE y LOGIN guardan el usuario y terminan la carga', () => {
    expect(loginReducer(initialLoginState, { type: 'RETRIEVE', user })).toEqual(
      {
        isLoading: false,
        user,
      }
    );
    expect(loginReducer(initialLoginState, { type: 'LOGIN', user })).toEqual({
      isLoading: false,
      user,
    });
  });

  it('RETRIEVE sin sesión guardada deja user en null', () => {
    expect(
      loginReducer(initialLoginState, { type: 'RETRIEVE', user: null })
    ).toEqual({ isLoading: false, user: null });
  });

  it('LOGOUT limpia el usuario', () => {
    expect(
      loginReducer({ isLoading: false, user }, { type: 'LOGOUT' })
    ).toEqual({ isLoading: false, user: null });
  });

  it('GOTCHA: una acción desconocida devuelve undefined', () => {
    expect(loginReducer(initialLoginState, { type: 'OTRA' })).toBeUndefined();
  });
});

describe('sincronización del campo con nómina', () => {
  const user: any = { locationName: 'RANCHO NORTE', location_id: '3' };

  it('no sincroniza sin registro de nómina', () => {
    expect(getCampoToSync([], user)).toBeNull();
  });

  it('no sincroniza si el campo coincide', () => {
    expect(getCampoToSync([{ campo: 'RANCHO NORTE' }], user)).toBeNull();
  });

  it('usa el primer registro cuando el campo cambió', () => {
    expect(
      getCampoToSync([{ campo: 'RANCHO SUR' }, { campo: 'OTRO' }], user)
    ).toBe('RANCHO SUR');
  });

  it('la comparación distingue mayúsculas', () => {
    expect(getCampoToSync([{ campo: 'Rancho Norte' }], user)).toBe(
      'Rancho Norte'
    );
  });

  it('aplica location_id y location_name de la respuesta', () => {
    expect(
      applyLocationUpdate(user, {
        location_id: '9',
        location_name: 'RANCHO SUR',
      })
    ).toEqual({ locationName: 'RANCHO SUR', location_id: '9' });
  });

  it('con respuesta incompleta deja la sesión igual', () => {
    expect(applyLocationUpdate(user, { location_name: 'X' })).toBe(user);
    expect(applyLocationUpdate(user, {})).toBe(user);
  });
});

describe('nextMenuSurveyFlag', () => {
  it('antes de las 13:00 reinicia la bandera', () => {
    expect(nextMenuSurveyFlag(0, 'done')).toBe('');
    expect(nextMenuSurveyFlag(12, 'true')).toBe('');
  });

  it('desde las 13:00 activa la encuesta si la bandera está vacía', () => {
    expect(nextMenuSurveyFlag(13, '')).toBe('true');
    expect(nextMenuSurveyFlag(23, '')).toBe('true');
  });

  it('desde las 13:00 no toca la bandera si ya está activa o contestada', () => {
    expect(nextMenuSurveyFlag(13, 'true')).toBeNull();
    expect(nextMenuSurveyFlag(18, 'done')).toBeNull();
  });

  it('si falló la lectura (undefined) no escribe nada', () => {
    expect(nextMenuSurveyFlag(15, undefined)).toBeNull();
  });
});

describe('validateLoginForm', () => {
  const ok = {
    user: '000123',
    password: 'secreta',
    isPrivacyTermsSigned: false,
    isChecked: true,
  };

  it('acepta un formulario completo', () => {
    expect(validateLoginForm(ok)).toBeNull();
    expect(
      validateLoginForm({ ...ok, isChecked: false, isPrivacyTermsSigned: true })
    ).toBeNull();
  });

  it('valida en orden: usuario, contraseña, términos', () => {
    expect(validateLoginForm({ ...ok, user: '', password: '' })).toBe(
      'Ingrese un usuario'
    );
    expect(validateLoginForm({ ...ok, password: '' })).toBe(
      'Ingrese una contraseña'
    );
    expect(validateLoginForm({ ...ok, isChecked: false })).toBe(
      'Necesitas aceptar términos y condiciones'
    );
  });
});

describe('validatePasswordChange', () => {
  const DEFAULT = 'inicial123';
  const valid = { new: 'nuevaClave1', confirm: 'nuevaClave1', previous: '' };

  it('acepta una contraseña válida', () => {
    expect(validatePasswordChange(valid, undefined, DEFAULT)).toBeNull();
  });

  it('exige la nueva contraseña', () => {
    expect(
      validatePasswordChange({ ...valid, new: '' }, undefined, DEFAULT)
    ).toBe('Ingresa tu nueva contraseña');
  });

  it('no permite repetir la contraseña inicial', () => {
    expect(
      validatePasswordChange(
        { ...valid, new: DEFAULT, confirm: DEFAULT },
        undefined,
        DEFAULT
      )
    ).toBe('La contraseña no puede ser igual a la inicial');
  });

  it('exige al menos 8 caracteres', () => {
    expect(
      validatePasswordChange(
        { ...valid, new: 'corta1', confirm: 'corta1' },
        undefined,
        DEFAULT
      )
    ).toBe('La contraseña debe tener al menos 8 caracteres');
    expect(
      validatePasswordChange(
        { ...valid, new: '12345678', confirm: '12345678' },
        undefined,
        DEFAULT
      )
    ).toBeNull();
  });

  it('exige que coincida la confirmación', () => {
    expect(
      validatePasswordChange({ ...valid, confirm: 'otra' }, undefined, DEFAULT)
    ).toBe('Las contraseñas no coinciden');
  });

  it('desde el perfil exige la contraseña actual', () => {
    expect(validatePasswordChange(valid, 'profile', DEFAULT)).toBe(
      'Ingresa tu contraseña actual'
    );
    expect(
      validatePasswordChange(
        { ...valid, previous: 'actual' },
        'profile',
        DEFAULT
      )
    ).toBeNull();
  });
});

describe('getSignInErrorMessage', () => {
  it('401: credenciales incorrectas', () => {
    expect(
      getSignInErrorMessage({ isAxiosError: true, response: { status: 401 } })
    ).toBe('Usuario o contraseña incorrectos');
  });

  it('error de red (sin response)', () => {
    expect(getSignInErrorMessage({ isAxiosError: true })).toBe(
      'No hay conexión. Revisa tu internet e intenta de nuevo.'
    );
  });

  it('cualquier otro error da un mensaje genérico', () => {
    expect(
      getSignInErrorMessage({ isAxiosError: true, response: { status: 500 } })
    ).toBe('No se pudo iniciar sesión. Intenta más tarde.');
    expect(getSignInErrorMessage(new Error('x') as any)).toBe(
      'No se pudo iniciar sesión. Intenta más tarde.'
    );
  });
});
