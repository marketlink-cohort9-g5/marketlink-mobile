/** Validates an email address format. */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/** Validates Nigerian mobile phone numbers in local (080...), 234, or +234 format. */
export function isValidPhone(phone: string): boolean {
  const normalized = phone.replace(/[\s()-]/g, "");
  return /^(?:0|\+?234)[789][01]\d{8}$/.test(normalized);
}

/** Validates that a security PIN consists of exactly 4 numeric digits. */
export function isValidPin(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}

/** Checks whether two entered PIN strings match. */
export function doPinsMatch(pin: string, confirmPin: string): boolean {
  return pin === confirmPin;
}

/** Validates a password has at least 8 characters. */
export function isValidPassword(password: string): boolean {
  return password.length >= 8;
}

/** Validates a positive integer order quantity. */
export function isValidQuantity(quantity: number): boolean {
  return Number.isInteger(quantity) && quantity > 0;
}

/** Validates a positive finite price. */
export function isValidPrice(price: number): boolean {
  return Number.isFinite(price) && price > 0;
}

/** Validates a positive integer minimum order quantity. */
export function isValidMOQ(moq: number): boolean {
  return Number.isInteger(moq) && moq > 0;
}

/** Validates a non-empty text field. */
export function isRequired(value: string): boolean {
  return value.trim().length > 0;
}
