export type PinFields = {
  pin1: string;
  pin2: string;
  pin3: string;
  pin4: string;
};

/** GOTCHA: solo revisa que no estén vacíos; no valida que sean dígitos ni su longitud. */
export function isPinComplete(pin: PinFields) {
  return !(
    pin.pin1 === '' ||
    pin.pin2 === '' ||
    pin.pin3 === '' ||
    pin.pin4 === ''
  );
}

export function joinPin(pin: PinFields) {
  return pin.pin1 + pin.pin2 + pin.pin3 + pin.pin4;
}

export function validatePinForm(pin: PinFields, password: string) {
  if (!isPinComplete(pin)) {
    return 'Ingresa los 4 digitos del NIP';
  }
  if (!password) {
    return 'Ingresa tu contraseña';
  }
  return null;
}

/** GOTCHA: un apellido compuesto ('De la Cruz Pérez') se parte mal. */
export function splitLastname(lastname: string) {
  const parts = lastname.split(' ');
  return { paterno: parts[0], materno: parts[1] };
}
