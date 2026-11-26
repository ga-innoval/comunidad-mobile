import {
  isPinComplete,
  joinPin,
  splitLastname,
  validatePinForm,
} from '../wallet';

const pin = { pin1: '1', pin2: '2', pin3: '3', pin4: '4' };

describe('PIN', () => {
  it('une los 4 campos en orden', () => {
    expect(joinPin(pin)).toBe('1234');
  });

  it('está completo solo si ningún campo está vacío', () => {
    expect(isPinComplete(pin)).toBe(true);
    expect(isPinComplete({ ...pin, pin3: '' })).toBe(false);
  });

  it('GOTCHA: no valida dígitos ni longitud de cada campo', () => {
    const raro = { pin1: '12', pin2: 'a', pin3: ' ', pin4: '4' };
    expect(isPinComplete(raro)).toBe(true);
    expect(joinPin(raro)).toBe('12a 4');
  });

  it('validatePinForm revisa primero el PIN y luego la contraseña', () => {
    expect(validatePinForm({ ...pin, pin1: '' }, '')).toBe(
      'Ingresa los 4 digitos del NIP'
    );
    expect(validatePinForm(pin, '')).toBe('Ingresa tu contraseña');
    expect(validatePinForm(pin, 'secreta')).toBeNull();
  });
});

describe('splitLastname', () => {
  it('separa apellido paterno y materno', () => {
    expect(splitLastname('López Ruiz')).toEqual({
      paterno: 'López',
      materno: 'Ruiz',
    });
  });

  it('sin materno (sesión con espacio final) da materno vacío', () => {
    expect(splitLastname('López ')).toEqual({ paterno: 'López', materno: '' });
  });

  it('GOTCHA: los apellidos compuestos se parten mal', () => {
    expect(splitLastname('De la Cruz')).toEqual({
      paterno: 'De',
      materno: 'la',
    });
  });
});
